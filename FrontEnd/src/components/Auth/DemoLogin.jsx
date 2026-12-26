import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight, LayoutDashboard, PackageOpen, ShoppingBag } from "lucide-react";
import { toast } from "react-toastify";
import { demoLogin } from "../../server/Api";
import { homePathFor, saveSession } from "../../server/session";

const ACCOUNTS = [
  { id: "renter", label: "Renter", text: "Book an item and pay", icon: ShoppingBag },
  { id: "owner", label: "Owner", text: "Accept requests and earn", icon: PackageOpen },
  { id: "admin", label: "Admin", text: "Look around the dashboard, view only", icon: LayoutDashboard },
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
    <section aria-label="Demo accounts">
      <h2 className="mb-3 font-semibold">Try it without signing up</h2>
      <div className="space-y-2">
        {ACCOUNTS.map(({ id, label, text, icon: Icon }) => (
          <button
            key={id}
            type="button"
            disabled={loading !== null}
            onClick={() => handleLogin(id)}
            className="flex w-full items-center gap-4 border border-white/20 bg-white/5 px-4 py-3 text-left transition-colors hover:border-violet disabled:opacity-50"
          >
            <Icon size={20} className="shrink-0 text-violet" aria-hidden="true" />
            <span className="flex-1">
              <span className="block font-semibold">{loading === id ? "Opening..." : label}</span>
              <span className="block text-sm text-slate-300">{text}</span>
            </span>
            <ChevronRight size={18} className="shrink-0 text-slate-300" aria-hidden="true" />
          </button>
        ))}
      </div>
    </section>
  );
};

export default DemoLogin;
