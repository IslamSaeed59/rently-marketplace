import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { ShieldCheck } from "lucide-react";
import { KYC_MODE } from "../../config";
import { verifyId } from "../../server/Api";
import { getStoredUser } from "../../server/session";
import IdentityUploadForm from "./IdentityUploadForm";

// This is a public demo, so it never asks for a real ID card or number.
const DemoVerification = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleVerify = async () => {
    setLoading(true);
    try {
      const { status, message } = await verifyId(new FormData());
      localStorage.setItem(
        "user",
        JSON.stringify({ ...getStoredUser(), verification_status: status }),
      );
      toast.success(message);
      navigate("/");
    } catch (error) {
      toast.error(error.message || "Verification failed");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy flex items-center justify-center p-4 sm:p-10 text-white">
      <div className="w-full max-w-xl bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 md:p-12 shadow-2xl text-center">
        <ShieldCheck size={48} className="mx-auto text-violet mb-6" />
        <h1 className="text-3xl font-bold mb-4">Verify your identity</h1>
        <p className="text-gray-300 leading-relaxed mb-8">
          The full version reads a national ID card with OCR before anyone can rent. In this public
          demo the step is simulated: nothing is uploaded and no ID number is needed.
        </p>
        <button
          type="button"
          onClick={handleVerify}
          disabled={loading}
          className="bg-violet text-black font-bold py-4 px-10 rounded-xl hover:bg-violet-pale transition-all active:scale-[0.98] disabled:opacity-50"
        >
          {loading ? "Verifying..." : "Simulate verification"}
        </button>
      </div>
    </div>
  );
};

const IdentityVerification = () =>
  KYC_MODE === "ocr" ? <IdentityUploadForm /> : <DemoVerification />;

export default IdentityVerification;
