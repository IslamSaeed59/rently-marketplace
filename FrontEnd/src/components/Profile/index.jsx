import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Calendar, ChevronRight, Heart, Key, LogOut, Package, User, Wallet } from "lucide-react";
import { getProfile } from "../../server/Api";
import { getStoredUser } from "../../server/session";
import Avatar from "../Products/Avatar";

const LINKS = [
  { icon: Key, title: "My rentals", text: "Items you asked for or rented", to: "/profile/my-rentals" },
  { icon: Calendar, title: "Booking requests", text: "Accept or decline requests for your items", to: "/profile/booking-requests" },
  { icon: Package, title: "My listings", text: "Items you rent out", to: "/profile/listings" },
  { icon: Wallet, title: "Wallet", text: "Balance, payments and withdrawals", to: "/profile/wallet" },
  { icon: Heart, title: "Favorites", text: "Items you saved for later", to: "/profile/favorites" },
  { icon: User, title: "Edit profile", text: "Your details, photo and password", to: "/profile/edit" },
];

const ProfileIndex = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(getStoredUser() || {});

  useEffect(() => {
    getProfile()
      .then(setProfile)
      .catch((error) => console.error("Failed to fetch profile", error));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("authChange"));
    navigate("/login");
  };

  const name = `${profile.Firstname || ""} ${profile.LastName || ""}`.trim();

  return (
    <div className="min-h-screen bg-surface">
      <div className="page py-10">
        <div className="mb-8 flex flex-wrap items-center gap-5">
          <Avatar name={name} image={profile.profile_image} className="h-20 w-20 text-2xl" />
          <div className="min-w-0 flex-1">
            <h1 className="text-3xl font-bold">
              <bdi>{name}</bdi>
            </h1>
            <p className="break-all text-muted">{profile.Email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex h-11 items-center gap-2 border border-line bg-white px-4 text-sm font-semibold hover:border-red-600 hover:text-red-700"
          >
            <LogOut size={18} aria-hidden="true" />
            Log out
          </button>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LINKS.map(({ icon: Icon, title, text, to }) => (
            <li key={to}>
              <Link
                to={to}
                className="flex h-full items-center gap-4 rounded-2xl border border-line bg-white p-5 transition-colors hover:border-violet"
              >
                <Icon size={22} className="shrink-0 text-violet-deep" aria-hidden="true" />
                <span className="flex-1">
                  <span className="block font-semibold">{title}</span>
                  <span className="block text-sm text-muted">{text}</span>
                </span>
                <ChevronRight size={18} className="shrink-0 text-muted" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default ProfileIndex;
