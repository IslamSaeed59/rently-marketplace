import { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { forgotPassword, registerUser, verifyOtp } from "../../server/Api";
import { saveSession } from "../../server/session";
import { toast } from "react-toastify";
import AuthLayout, { SubmitButton } from "./AuthLayout";

const OTP = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [otp, setOtp] = useState(new Array(6).fill(""));
  const [loading, setLoading] = useState(false);
  const inputRefs = useRef([]);

  const email = location.state?.email || "your email";
  const userData = location.state?.userData;
  // Only set when the server runs without email (demo mode)
  const [demoOtp, setDemoOtp] = useState(location.state?.demoOtp);

  useEffect(() => {
    if (!location.state) {
      toast.warning("Please sign up first");
      setTimeout(() => navigate("/signup"), 2000);
    }
  }, [location.state, navigate]);

  const handleChange = (element, index) => {
    if (isNaN(element.value)) return false;

    const newOtp = [...otp];
    newOtp[index] = element.value;
    setOtp(newOtp);

    // Focus next input
    if (element.value !== "" && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && index > 0 && otp[index] === "") {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (event) => {
    const digits = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6).split("");
    if (digits.length === 0) return;
    event.preventDefault();
    setOtp(otp.map((_, index) => digits[index] || ""));
    inputRefs.current[Math.min(digits.length, 5)].focus();
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    const otpCode = otp.join("");
    if (otpCode.length < 6) {
      toast.error("Please enter the full 6-digit code");
      return;
    }

    setLoading(true);
    try {
      const response = await verifyOtp(email, otpCode, userData);
      toast.success(response.message || "Code verified successfully!");

      // If it's a password reset, go to ResetPassword page
      if (location.state?.isReset) {
        setTimeout(
          () => navigate("/reset-password", { state: { email, otp: otpCode } }),
          1500,
        );
      } else if (response.token) {
        saveSession(response);
        setTimeout(() => navigate("/verify-identity"), 1500);
      } else {
        setTimeout(() => navigate("/login"), 1500);
      }
    } catch (error) {
      toast.error(error.message || "Invalid OTP or registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setLoading(true);
    try {
      const response = userData ? await registerUser(userData) : await forgotPassword(email);
      setDemoOtp(response.demo_otp);
      setOtp(new Array(6).fill(""));
      toast.success("A new code was created");
    } catch (error) {
      toast.error(error.message || "Could not create a new code");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Enter the code"
      text={
        <>
          {demoOtp ? "The code is for" : "We sent a code to"} <span className="font-medium text-white">{email}</span>
        </>
      }
    >
      {demoOtp && (
        <div className="mb-6 rounded-lg border border-white/20 bg-white/5 p-4 text-sm">
          <p className="text-slate-300">This demo does not send emails. Your code is</p>
          <p className="mt-1 text-2xl font-bold">{demoOtp}</p>
        </div>
      )}
      <form onSubmit={handleVerify} className="space-y-6">
        <div className="flex gap-2 sm:gap-3" onPaste={handlePaste}>
          {otp.map((digit, index) => (
            <input
              key={index}
              type="text"
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              aria-label={`Digit ${index + 1}`}
              maxLength="1"
              value={digit}
              ref={(element) => {
                inputRefs.current[index] = element;
              }}
              onChange={(event) => handleChange(event.target, index)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className="h-14 w-full min-w-0 border border-white/30 bg-white/5 text-center text-2xl font-bold"
            />
          ))}
        </div>
        <SubmitButton disabled={loading}>{loading ? "Checking..." : "Verify"}</SubmitButton>
        <button
          type="button"
          onClick={handleResend}
          disabled={loading || !location.state}
          className="mx-auto block min-h-11 px-3 text-sm underline underline-offset-4 hover:text-violet"
        >
          Get a new code
        </button>
      </form>
    </AuthLayout>
  );
};

export default OTP;
