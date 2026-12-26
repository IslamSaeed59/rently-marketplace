import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { demoLogin } from "../../server/Api";
import { homePathFor, saveSession } from "../../server/session";

const ACCOUNTS = [
  { id: "renter", label: "Renter" },
  { id: "owner", label: "Owner" },
  { id: "admin", label: "Admin (view only)" },
];

const DemoLogin = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(null);

  const handleLogin = async (account) => {
    setLoading(account);
    try {
      const session = await demoLogin(account);
      saveSession(session);
      navigate(homePathFor(session.user));
    } catch (error) {
      toast.error(error.message || "Could not open the demo account");
      setLoading(null);
    }
  };

  return (
    <div className="border border-white/15 bg-white/5 rounded-xl p-4 mb-10">
      <p className="text-sm font-semibold">Try the demo without signing up</p>
      <div className="flex flex-wrap gap-2 mt-3">
        {ACCOUNTS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            disabled={loading !== null}
            onClick={() => handleLogin(id)}
            className="border border-[#B1A1FF] text-[#B1A1FF] text-sm font-semibold py-2 px-4 rounded hover:bg-[#B1A1FF] hover:text-black transition-colors disabled:opacity-50"
          >
            {loading === id ? "Opening..." : label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default DemoLogin;
