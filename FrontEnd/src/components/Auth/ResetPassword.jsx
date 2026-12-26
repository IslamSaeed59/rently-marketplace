import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { resetPassword } from "../../server/Api";
import { isStrongPassword } from "../../utils/password";
import AuthLayout, { Field, SubmitButton } from "./AuthLayout";
import PasswordRules from "./PasswordRules";

const ResetPassword = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [passwords, setPasswords] = useState({ newPassword: "", confirmPassword: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = ({ target }) => setPasswords({ ...passwords, [target.name]: target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!isStrongPassword(passwords.newPassword)) {
      toast.error("The password is missing something from the list");
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      await resetPassword(state?.email, state?.otp, passwords.newPassword);
      toast.success("Password changed. You can log in now.");
      navigate("/login");
    } catch (error) {
      toast.error(error.message || "Something went wrong");
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create a new password">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <Field
            label="New password"
            required
            type="password"
            name="newPassword"
            autoComplete="new-password"
            value={passwords.newPassword}
            onChange={handleChange}
          />
          <PasswordRules value={passwords.newPassword} />
        </div>
        <Field
          label="Confirm the new password"
          required
          type="password"
          name="confirmPassword"
          autoComplete="new-password"
          value={passwords.confirmPassword}
          onChange={handleChange}
        />
        <SubmitButton disabled={loading}>{loading ? "Saving..." : "Save password"}</SubmitButton>
      </form>
    </AuthLayout>
  );
};

export default ResetPassword;
