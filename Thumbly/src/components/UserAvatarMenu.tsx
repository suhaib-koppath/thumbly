import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
// import { useDemoAuth } from "./DemoAuthProvider";
import { useAuth } from "../context/authContext";

export default function UserAvatarMenu() {
  const { user, signOutUser } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  if (!user) return null;

  function handleLogout() {
    signOutUser();
    setOpen(false);
    navigate("/login");
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Open user menu"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-full outline-none ring-primary focus-visible:ring-2"
      >
        <img
          src={"https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=80"}
          alt={`${user.fullName} profile`}
          className="h-10 w-10 rounded-full border-2 border-primary-light object-cover"
        />
        <span className="hidden text-sm font-bold text-heading lg:block">
          {user.fullName}
        </span>
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-50 w-60 rounded-2xl border border-border bg-surface p-3 shadow-xl">
          <div className="border-b border-border px-3 pb-3">
            <p className="font-bold text-heading">{user.fullName}</p>
            <p className="mt-1 truncate text-xs text-muted">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-2 flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-body hover:bg-primary-light hover:text-primary"
          >
            <LogOut size={16} />
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
