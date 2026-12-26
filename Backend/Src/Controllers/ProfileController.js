const Profile = require("../Models/Auth/Profile");
const bcrypt = require("bcrypt");
const { uploadFiles } = require("../../Config/cloudinary");
const { isStrongPassword, WEAK_PASSWORD } = require("./authController");

// Get user profile
const getProfile = async (req, res) => {
  try {
    // Assumes an auth middleware that populates `req.user` with the authenticated user's data
    const userId = req.user.userId || req.user.id;

    let profile = await Profile.getProfileByUserId(userId);

    // Auto-create missing profile for backward compatibility with older users
    if (!profile) {
      await Profile.createProfile(userId);
      profile = await Profile.getProfileByUserId(userId);
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }
    }

    res.status(200).json(profile);
  } catch (error) {
    console.error("Error fetching profile:", error);
    res.status(500).json({ message: "Server error while fetching profile" });
  }
};

// Update user profile
const updateProfile = async (req, res) => {
  try {
    const userId = req.user.userId || req.user.id;
    const {
      Firstname,
      LastName,
      PhoneNumber,
      DateofBrith,
      Gender,
      bio,
      governorate,
      city,
    } = req.body;

    await Profile.updateProfile(userId, {
      Firstname,
      LastName,
      PhoneNumber,
      DateofBrith,
      Gender,
      bio,
      governorate,
      city,
    });

    res.status(200).json({ message: "Profile updated successfully" });
  } catch (error) {
    console.error("Error updating profile:", error);
    if (error.code === "ER_DUP_ENTRY") {
      const sqlMessage = error.sqlMessage || "";
      if (sqlMessage.includes("PhoneNumber")) {
        return res
          .status(400)
          .json({ message: "رقم الهاتف هذا مسجل بالفعل لحساب آخر." });
      }
      if (sqlMessage.includes("Email")) {
        return res
          .status(400)
          .json({ message: "البريد الإلكتروني هذا مسجل بالفعل لحساب آخر." });
      }
      return res.status(400).json({ message: "هذه البيانات مسجلة بالفعل لمستخدم آخر." });
    }
    res
      .status(500)
      .json({ message: "حدث خطأ في الخادم أثناء تحديث الملف الشخصي" });
  }
};

// Password
const changePassword = async (req, res) => {
  try {
    const userId = req.user.userId || req.user.id;
    const { password, confirmPassword } = req.body;
    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match" });
    }
    if (!isStrongPassword(password)) {
      return res.status(400).json({ message: WEAK_PASSWORD });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await Profile.changePassword(userId, hashedPassword);

    res.status(200).json({ message: "Password changed successfully" });
  } catch (error) {
    console.error("Error changing password:", error);
    res.status(500).json({ message: "Server error while changing password" });
  }
};

// Upload image
const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const userId = req.user.userId || req.user.id;
    const [imageUrl] = await uploadFiles([req.file], "profiles");

    // Optionally update the database immediately
    await Profile.updateProfile(userId, { profile_image: imageUrl });

    res.status(200).json({ 
      message: "Image uploaded successfully", 
      profile_image: imageUrl 
    });
  } catch (error) {
    if (error.status) throw error;
    console.error("Error uploading image:", error);
    res.status(500).json({ message: "Server error while uploading image" });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
  uploadImage,
};
