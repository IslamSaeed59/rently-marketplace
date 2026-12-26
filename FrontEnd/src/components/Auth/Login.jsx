import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { loginUser } from "../../server/Api";
import { homePathFor, saveSession } from "../../server/session";
import AuthLayout, { Field, SubmitButton } from "./AuthLayout";
import DemoLogin from "./DemoLogin";
import GoogleButton from "./GoogleButton";

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ identifier: "", Password: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = ({ target }) => setFormData({ ...formData, [target.name]: target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await loginUser(formData.identifier, formData.Password);
      saveSession(response);
      navigate(homePathFor(response.user));
    } catch (error) {
      toast.error(typeof error === "string" ? error : error.message || "Invalid credentials");
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Log in to Rently">
      <DemoLogin />

      <div className="my-8 flex items-center gap-4 text-sm text-slate-300">
        <span className="h-px flex-1 bg-white/20" />
        or use your account
        <span className="h-px flex-1 bg-white/20" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <Field
          label="Email or phone number"
          required
          name="identifier"
          autoComplete="username"
          value={formData.identifier}
          onChange={handleChange}
        />
        <Field
          label="Password"
          required
          type="password"
          name="Password"
          autoComplete="current-password"
          value={formData.Password}
          onChange={handleChange}
        />
        <SubmitButton disabled={loading}>{loading ? "Logging in..." : "Log in"}</SubmitButton>
        <GoogleButton label="Log in with Google" disabled={loading} />
        <div className="flex flex-wrap justify-between gap-3 text-sm">
          <Link to="/signup" className="py-2 underline underline-offset-4 hover:text-violet">
            Create an account
          </Link>
          <Link to="/forgot-password" className="py-2 underline underline-offset-4 hover:text-violet">
            Forgot your password?
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
};

export default Login;
