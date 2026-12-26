import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { forgotPassword } from "../../server/Api";
import AuthLayout, { Field, SubmitButton } from "./AuthLayout";

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await forgotPassword(email);
      navigate("/verify-otp", { state: { email, isReset: true, demoOtp: response.demo_otp } });
    } catch (error) {
      toast.error(error.message || "Something went wrong");
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Forgot your password?" text="Enter your email address and we will create a code to reset it.">
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field
          label="Email"
          required
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <SubmitButton disabled={loading}>{loading ? "Creating a code..." : "Continue"}</SubmitButton>
        <Link to="/login" className="inline-block py-2 text-sm underline underline-offset-4 hover:text-violet">
          Back to login
        </Link>
      </form>
    </AuthLayout>
  );
};

export default ForgotPassword;
