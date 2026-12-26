import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Menu } from "lucide-react";
import AdminSidbar from "../Pages/Admin/AdminSidbar";

const AdminLayout = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-surface">
      {isOpen && (
        <button
          type="button"
          aria-label="Close the menu"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-navy/60 lg:hidden"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 transition-transform lg:sticky lg:top-0 lg:visible lg:h-screen lg:translate-x-0 ${
          isOpen ? "" : "invisible -translate-x-full"
        }`}
      >
        <AdminSidbar onNavigate={() => setIsOpen(false)} />
      </aside>
      <div className="min-w-0 flex-1">
        <div className="on-navy flex h-16 items-center gap-2 bg-navy px-3 text-white lg:hidden">
          <button
            type="button"
            aria-label="Open the menu"
            onClick={() => setIsOpen(true)}
            className="flex h-11 w-11 items-center justify-center"
          >
            <Menu size={22} aria-hidden="true" />
          </button>
          <p className="font-bold">Rently admin</p>
        </div>
        <main className="mx-auto max-w-[1400px] p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
