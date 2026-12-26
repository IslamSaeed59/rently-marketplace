const crypto = require("crypto");
const axios = require("axios");
const bcrypt = require("bcrypt");
const nodemailer = require("nodemailer");
const authModel = require("../Models/Auth/Auth");
const { signToken } = require("../middleware/authMiddleware");
const { otpMode, googleClientId } = require("../../Config/env");

const OTP_MINUTES = 10;

const transporter =
  otpMode === "smtp"
    ? nodemailer.createTransport({
        service: "gmail",
        auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
      })
    : null;

const sendMail = (to, subject, text) =>
  transporter.sendMail({ from: process.env.EMAIL_USER, to, subject, text });

const createOtp = async (email) => {
  const otp = crypto.randomInt(100000, 1000000).toString();
  await authModel.saveOtp(email, otp, new Date(Date.now() + OTP_MINUTES * 60 * 1000));
  return otp;
};

const publicUser = (user) => ({
  id: user.id,
  Firstname: user.Firstname,
  LastName: user.LastName,
  Email: user.Email,
  governorate: user.governorate,
  city: user.city,
  profile_image: user.profile_image,
  verification_status: user.verification_status,
  isAdmin: user.role === "admin" || user.role === "demo_admin",
  isDemo: Boolean(user.is_demo),
});

const sendSession = (res, status, message, user) =>
  res.status(status).json({ message, token: signToken(user), user: publicUser(user) });

const isStrongPassword = (password) =>
  typeof password === "string" &&
  password.length >= 6 &&
  password.length <= 72 &&
  /[A-Z]/.test(password) &&
  /[a-z]/.test(password) &&
  /[0-9]/.test(password);

const WEAK_PASSWORD =
  "Password must be 6 to 72 characters with an uppercase letter, a lowercase letter and a number.";

const cleanUserData = (body) => ({
  Firstname: String(body.Firstname || "").trim().slice(0, 60),
  LastName: String(body.LastName || "").trim().slice(0, 60),
  Email: String(body.Email || "").trim().toLowerCase().slice(0, 200),
  PhoneNumber: String(body.PhoneNumber || "").trim(),
  DateofBrith: /^\d{4}-\d{2}-\d{2}$/.test(body.DateofBrith) ? body.DateofBrith : null,
  Gender: ["Male", "Female", "Other"].includes(body.Gender) ? body.Gender : null,
});

// Returns an error message, or null when the details can be registered.
const checkRegistration = async (user, password) => {
  if (!user.Firstname || !user.LastName) return "First and last name are required.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.Email)) return "A valid email is required.";
  if (!/^\d{11}$/.test(user.PhoneNumber)) return "Phone number must be 11 digits.";
  if (!isStrongPassword(password)) return WEAK_PASSWORD;
  if (await authModel.findByEmail(user.Email)) return "Email already registered";
  if (await authModel.findByPhone(user.PhoneNumber)) return "Phone number already registered";
  return null;
};

const authController = {
  // One-click login for the public demo accounts. They have no password.
  demoLogin: async (req, res) => {
    const user = await authModel.findDemoAccount(String(req.body.account || ""));
    if (!user) return res.status(404).json({ message: "Demo account not found" });
    sendSession(res, 200, "Login successful", user);
  },

  googleLogin: async (req, res) => {
    if (!googleClientId) {
      return res.status(503).json({ message: "Google login is not configured." });
    }
    const accessToken = String(req.body.credential || "");
    let profile;
    try {
      // Only accept tokens that Google issued for this app.
      const { data: info } = await axios.get("https://oauth2.googleapis.com/tokeninfo", {
        params: { access_token: accessToken },
      });
      if (info.aud !== googleClientId || String(info.email_verified) !== "true") {
        return res.status(401).json({ message: "Google login failed" });
      }
      const { data } = await axios.get("https://www.googleapis.com/oauth2/v3/userinfo", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      profile = data;
    } catch (error) {
      console.error("Google login failed:", error.response?.status || error.message);
      return res.status(401).json({ message: "Google login failed" });
    }

    const email = profile.email.toLowerCase();
    if (!(await authModel.findByEmail(email))) {
      await authModel.createUser({
        Firstname: profile.given_name || "Google",
        LastName: profile.family_name || "",
        Email: email,
        PhoneNumber: null,
        DateofBrith: null,
        Gender: null,
        // Nobody knows this password, so the account only opens through Google.
        Password: await bcrypt.hash(crypto.randomBytes(32).toString("hex"), 10),
      });
    }
    sendSession(res, 200, "Login successful", await authModel.findByEmailOrPhone(email));
  },

  // Step 1: check the details and create a code.
  register: async (req, res) => {
    const user = cleanUserData(req.body);
    const problem = await checkRegistration(user, req.body.Password);
    if (problem) return res.status(400).json({ message: problem });

    const otp = await createOtp(user.Email);
    if (otpMode === "demo") {
      return res.json({ message: "Demo mode: your code is shown on screen.", demo_otp: otp });
    }

    await sendMail(
      user.Email,
      "Your Verification Code (OTP)",
      `Your OTP is: ${otp}. It will expire in ${OTP_MINUTES} minutes.`,
    );
    res.json({ message: "OTP sent to your email" });
  },

  // Step 2: check the code and create the account.
  verifyOtp: async (req, res) => {
    const { otp, userData } = req.body;
    const email = String(req.body.Email || "").trim().toLowerCase();

    if (!(await authModel.verifyOtp(email, String(otp || "")))) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }
    // Without userData this is the password reset flow.
    if (!userData) return res.json({ message: "OTP verified successfully" });

    const user = cleanUserData({ ...userData, Email: email });
    const problem = await checkRegistration(user, userData.Password);
    if (problem) return res.status(400).json({ message: problem });

    await authModel.createUser({ ...user, Password: await bcrypt.hash(userData.Password, 10) });
    await authModel.deleteOtp(email);
    sendSession(
      res,
      201,
      "Account created successfully",
      await authModel.findByEmailOrPhone(email),
    );
  },

  login: async (req, res) => {
    const identifier = String(req.body.identifier || "").trim();
    const password = String(req.body.Password || "");
    const user = identifier && (await authModel.findByEmailOrPhone(identifier));

    if (!user || !(await bcrypt.compare(password, user.Password))) {
      return res.status(401).json({ message: "Incorrect email, phone or password" });
    }
    sendSession(res, 200, "Login successful", user);
  },

  forgotPassword: async (req, res) => {
    // Showing a reset code on screen would let anyone take over any account.
    if (otpMode === "demo") {
      return res.status(503).json({
        message: "Password reset needs email, which is turned off in this demo.",
      });
    }

    const email = String(req.body.Email || "").trim().toLowerCase();
    if (await authModel.findByEmail(email)) {
      const otp = await createOtp(email);
      await sendMail(
        email,
        "Password Reset Code (OTP)",
        `Your password reset code is: ${otp}. It will expire in ${OTP_MINUTES} minutes.`,
      );
    }
    // Same answer either way, so this cannot be used to find registered emails.
    res.json({ message: "If this email is registered, a reset code was sent." });
  },

  resetPassword: async (req, res) => {
    if (otpMode === "demo") {
      return res.status(503).json({
        message: "Password reset needs email, which is turned off in this demo.",
      });
    }
    const { otp, newPassword } = req.body;
    const email = String(req.body.Email || "").trim().toLowerCase();
    if (!isStrongPassword(newPassword)) return res.status(400).json({ message: WEAK_PASSWORD });
    if (!(await authModel.verifyOtp(email, String(otp || "")))) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    await authModel.updatePassword(email, await bcrypt.hash(newPassword, 10));
    await authModel.deleteOtp(email);
    res.json({ message: "Password updated successfully" });
  },
};

module.exports = authController;
module.exports.isStrongPassword = isStrongPassword;
module.exports.WEAK_PASSWORD = WEAK_PASSWORD;
