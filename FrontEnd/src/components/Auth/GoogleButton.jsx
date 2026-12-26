import { useNavigate } from "react-router-dom";
import { GoogleOAuthProvider, useGoogleLogin } from "@react-oauth/google";
import { toast } from "react-toastify";
import { GOOGLE_CLIENT_ID } from "../../config";
import { googleLogin } from "../../server/Api";
import { homePathFor, saveSession } from "../../server/session";

const Button = ({ label, disabled }) => {
  const navigate = useNavigate();
  const showError = () => toast.error("Google Login Failed");

  const openGoogle = useGoogleLogin({
    onSuccess: async ({ access_token }) => {
      try {
        const session = await googleLogin(access_token);
        saveSession(session);
        navigate(homePathFor(session.user));
      } catch {
        showError();
      }
    },
    onError: showError,
  });

  return (
    <button
      onClick={() => openGoogle()}
      disabled={disabled}
      type="button"
      className="w-full bg-transparent border border-gray-600 flex items-center justify-center gap-3 py-3 rounded-lg hover:bg-white/5 transition-colors"
    >
      <img
        src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
        alt=""
        className="w-5 h-5"
      />
      <span>{label}</span>
    </button>
  );
};

const GoogleButton = (props) =>
  GOOGLE_CLIENT_ID ? (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <Button {...props} />
    </GoogleOAuthProvider>
  ) : null;

export default GoogleButton;
