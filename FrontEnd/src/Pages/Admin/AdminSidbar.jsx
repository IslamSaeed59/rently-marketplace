import React from "react";
import {
  LayoutDashboard,
  Package,
  Grid,
  Users,
  Settings,
  LogOut,
  ChevronRight,
  TrendingUp,
  Mail,
  Store,
  Wallet,
  ShieldAlert,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import Avatar from "../../components/Products/Avatar";

const NAV_ITEMS = [
  { name: "Dashboard", icon: LayoutDashboard, path: "/admin" },
  { name: "Products", icon: Package, path: "/admin/products" },
  { name: "Categories", icon: Grid, path: "/admin/categories" },
  { name: "Customers", icon: Users, path: "/admin/customers" },
  { name: "Disputes", icon: ShieldAlert, path: "/admin/disputes" },
  { name: "Messages", icon: Mail, path: "/admin/messages" },
  { name: "Withdrawals", icon: Wallet, path: "/admin/withdrawals" },
  { name: "Store", icon: Store, path: "/" },
];

const AdminSidbar = ({ onNavigate }) => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="on-navy flex h-full w-72 flex-col overflow-y-auto bg-navy">
      {/* Brand Section */}
      <div className="p-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-violet rounded-xl flex items-center justify-center shadow-lg">
            <span className="text-navy font-bold text-xl">R</span>
          </div>
          <div>
            <p className="text-white font-bold text-xl tracking-tight">
              Rently
            </p>
            <p className="text-slate-300 text-xs font-bold">
              Admin
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-4 space-y-1">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            end={item.path === "/admin"}
            onClick={onNavigate}
            className={({ isActive }) => `
              flex items-center justify-between px-4 py-3.5 rounded-2xl transition-all duration-300 group
              ${
                isActive
                  ? "bg-violet text-navy"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              }
            `}
          >
            <div className="flex items-center gap-3">
              <item.icon size={20} className="shrink-0" />
              <span className="font-semibold text-sm">{item.name}</span>
            </div>
            <ChevronRight
              size={14}
              className={`transition-transform duration-300 opacity-0 group-hover:opacity-100 group-hover:translate-x-1`}
            />
          </NavLink>
        ))}
      </nav>

      {/* Footer / User Profile */}
      <div className="p-4 mt-auto">
        <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
          <div className="flex items-center gap-3 mb-4">
            <Avatar name={`${user.Firstname || ""} ${user.LastName || ""}`} image={user.profile_image} className="h-10 w-10" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-white truncate">
                {user.Firstname && user.LastName ? `${user.Firstname} ${user.LastName}` : "Admin User"}
              </p>
              <p className="text-xs text-slate-300 truncate">{user.Email || "admin@rently.com"}</p>
            </div>
          </div>

          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 text-slate-300 hover:bg-red-500/10 hover:text-red-500 transition-all duration-300 font-bold text-sm"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminSidbar;
