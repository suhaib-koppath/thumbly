import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  ChartNoAxesCombined,
  ChevronDown,
  CircleUserRound,
  MapPin,
  Menu,
  Users,
  X,
  LogOut,
  Package2,
} from "lucide-react";
import { useAuth } from "../context/authContext";
import LoadingPage from "../pages/LoadingPage";

const navigation = [
  { to: "/admin/dashboard", label: "Dashboard", icon: ChartNoAxesCombined },
  { to: "/admin/services", label: "Services", icon: BriefcaseBusiness },
  { to: "/admin/users", label: "Users", icon: Users },
  {
    to: "/admin/service-providers",
    label: "Service providers",
    icon: CircleUserRound,
  },
  {
    to:"/admin/contactinfo",
    label:"Contact Info",
    icon: Package2
  },
  { to: "/admin/locations", label: "Locations", icon: MapPin },
];

export default function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { user:admin,
      signOutUser,
      userloading, } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const current = navigation.find(
    (item) =>
      item.to === location.pathname ||
      (item.to !== "/admin/dashboard" && location.pathname.startsWith(item.to)),
  );
  function signOut() {
    signOutUser();
    // navigate("/admin/login", { replace: true });
  }
  if(userloading) return <LoadingPage />
  const sidebar = (
    <aside className=" fixed flex min-h-screen flex-col bg-slate-950 text-slate-300">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <span className="font-display text-lg font-extrabold text-white">
          Thumbly<span className="text-accent">.</span> Admin
        </span>
        <button
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-2 text-slate-300 lg:hidden"
          aria-label="Close menu"
        >
          <X size={19} />
        </button>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {navigation.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${isActive ? "bg-white/10 text-white" : "text-slate-400 hover:bg-white/5 hover:text-white"}`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className=" border border-white/10 bg-white/5 p-4">
        <p className="text-xs font-bold text-white">Demo workspace</p>
        <p className="mt-1 text-xs leading-5 text-slate-400">
          Changes are saved in this browser only.
        </p>
        <button
          onClick={() => {
            if (
              window.confirm(
                "Reset all demo records to their original sample data?",
              )
            )
              reset();
          }}
          className="mt-3 text-xs font-bold text-accent hover:underline"
        >
          Reset sample data
        </button>
      </div>
    </aside>
  );
  return (
    <div className=" min-h-screen bg-slate-50 lg:flex">
      <div className="hidden w-64 shrink-0 lg:block sticky left-0 top-0">{sidebar}</div>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            className="absolute inset-0 bg-slate-950/50"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative h-full w-72 max-w-[85vw]">{sidebar}</div>
        </div>
      )}
      <div className="min-w-0 flex-1 ">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-7">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Admin / {current?.label || "Dashboard"}
              </p>
              <h1 className="text-sm font-extrabold text-slate-900">
                {current?.label || "Dashboard"}
              </h1>
            </div>
          </div>
          <div className="relative">
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-3 rounded-xl p-1.5 text-left hover:bg-slate-50"
              aria-label="Open admin profile and logout menu"
              aria-expanded={profileOpen}
            >
              <img
                src={admin?.imageUrl || "/defaultProfile.jpg"}
                alt="Admin profile"
                className="h-9 w-9 rounded-full object-cover"
              />
              <span className="hidden sm:block">
                <span className="block text-sm font-bold text-slate-800">
                  {admin?.fullName || "Admin"}
                </span>
                <span className="block text-xs text-slate-500">
                  Administrator
                </span>
              </span>
              <ChevronDown size={17} className="text-slate-500" />
            </button>
            {profileOpen && (
              <div className="absolute right-0 top-12 z-50 w-48 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                <button
                  onClick={signOut}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <LogOut size={16} />
                  Log out
                </button>
              </div>
            )}
          </div>
        </header>
        <main className="overflow-y-auto p-4 sm:p-7 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
