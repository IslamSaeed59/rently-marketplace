import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { registerUser } from "../../server/Api";
import { isStrongPassword } from "../../utils/password";
import AuthLayout, { Field, SubmitButton } from "./AuthLayout";
import GoogleButton from "./GoogleButton";
import PasswordRules from "./PasswordRules";

const SingUp = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    Firstname: "",
    LastName: "",
    Email: "",
    PhoneNumber: "",
    Password: "",
    DateofBrith: "",
    Gender: "",
  });
  const [left, setLeft] = useState({});
  const [loading, setLoading] = useState(false);

  const errors = {
    Email: formData.Email.toLowerCase().endsWith("@gmail.com") ? "" : "Use a @gmail.com address",
    PhoneNumber: formData.PhoneNumber.length === 11 ? "" : "Use 11 digits, for example 01012345678",
  };
  const errorFor = (name) => (left[name] && formData[name] ? errors[name] : "");

  const handleChange = ({ target: { name, value } }) =>
    setFormData({ ...formData, [name]: name === "PhoneNumber" ? value.replace(/\D/g, "").slice(0, 11) : value });
  const handleBlur = ({ target }) => setLeft({ ...left, [target.name]: true });

  const handleSubmit = async (event) => {
    event.preventDefault();
    const problem =
      errors.Email ||
      errors.PhoneNumber ||
      (!isStrongPassword(formData.Password) && "The password is missing something from the list");
    if (problem) {
      setLeft({ Email: true, PhoneNumber: true });
      toast.error(problem);
      return;
    }
    setLoading(true);
    try {
      const response = await registerUser(formData);
      navigate("/verify-otp", {
        state: { email: formData.Email, userData: formData, demoOtp: response.demo_otp },
      });
    } catch (error) {
      toast.error(error.message || "Registration failed");
      setLoading(false);
    }
  };

  const fieldProps = (name) => ({
    name,
    required: true,
    value: formData[name],
    onChange: handleChange,
    onBlur: handleBlur,
    error: errorFor(name),
  });

  return (
    <AuthLayout title="Create an account">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="First name" autoComplete="given-name" {...fieldProps("Firstname")} />
          <Field label="Last name" autoComplete="family-name" {...fieldProps("LastName")} />
        </div>
        <Field label="Email" type="email" autoComplete="email" {...fieldProps("Email")} />
        <Field label="Phone number" type="tel" autoComplete="tel-national" {...fieldProps("PhoneNumber")} />
        <div>
          <Field label="Password" type="password" autoComplete="new-password" {...fieldProps("Password")} />
          <PasswordRules value={formData.Password} />
        </div>
        <Field
          label="Date of birth"
          type="date"
          min="1930-01-01"
          max={new Date().toISOString().slice(0, 10)}
          autoComplete="bday"
          style={{ colorScheme: "dark" }}
          {...fieldProps("DateofBrith")}
        />
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium">Gender</legend>
          <div className="grid grid-cols-2 gap-3">
            {["Male", "Female"].map((gender) => (
              <label
                key={gender}
                className="flex h-12 cursor-pointer items-center gap-3 rounded-lg border border-white/30 bg-white/5 px-4 has-checked:border-violet"
              >
                <input
                  type="radio"
                  name="Gender"
                  required
                  value={gender}
                  checked={formData.Gender === gender}
                  onChange={handleChange}
                  className="h-4 w-4 accent-violet"
                />
                {gender}
              </label>
            ))}
          </div>
        </fieldset>
        <SubmitButton disabled={loading}>{loading ? "Creating your account..." : "Create account"}</SubmitButton>
        <GoogleButton label="Sign up with Google" disabled={loading} />
        <p className="text-center text-sm text-slate-300">
          Already have an account?{" "}
          <Link to="/login" className="text-white underline underline-offset-4 hover:text-violet">
            Log in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default SingUp;
