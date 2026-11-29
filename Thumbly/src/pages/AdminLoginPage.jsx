import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { LockKeyhole } from "lucide-react";
import { ADMIN_CREDENTIALS } from "../data/adminData";
import { useAdminAuth } from "../components/AdminAuthProvider";
import toast from "react-hot-toast";
import { adminLogin } from "../features/auth/authApis";
import { useAuth } from "../context/authContext";

const ADMIN_ROLES = ["Admin", "Super Admin"];

 const isAdminOrSuperAdmin = (admin) => {
  if (!admin?.role) return false;
  return ADMIN_ROLES.includes(admin.role);
};

export default function AdminLoginPage() {
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  async function submit(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const email = values.get("email");
    const password = values.get("password");
    try {
      const admin = await adminLogin({ email, password });
      console.log(admin);
      
      setUser(admin.user);
      localStorage.setItem("token", admin.token);
      toast.success(admin?.message)
      navigate("/admin")
    } catch (error) {
      toast.error(
        error?.response?.data?.message || error.message || "admin login failed",
      );
    }
    navigate(location.state?.from || "/admin/dashboard", { replace: true });
  }
  return (
    <main className="grid min-h-screen place-items-center bg-background px-5 py-12">
      <section className="w-full max-w-md rounded-3xl border border-border bg-surface p-7 shadow-xl sm:p-9">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-display text-lg font-extrabold text-primary"
        >
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-white">
            <LockKeyhole size={20} />
          </span>
          Thumbly Admin
        </Link>
        <p className="mt-8 text-xs font-extrabold uppercase tracking-[.18em] text-accent">
          Admin portal
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-heading">
          Sign in
        </h1>
        <p className="mt-2 text-sm leading-6 text-body">
          Use the demo admin account to manage the local service directory.
        </p>
        <form onSubmit={submit} className="mt-7 space-y-4">
          <label className="block text-sm font-semibold text-heading">
            Email
            <input
              required
              name="email"
              type="email"
              autoComplete="username"
              className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 font-normal outline-none focus:border-primary"
              placeholder="admin@example.com"
            />
          </label>
          <label className="block text-sm font-semibold text-heading">
            Password
            <input
              required
              name="password"
              type="password"
              autoComplete="current-password"
              className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 font-normal outline-none focus:border-primary"
              placeholder="Enter password"
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-body">
            <input type="checkbox" className="accent-primary" />
            Remember me on this device
          </label>
          {/* {error && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </p>
          )} */}
          <button className="w-full rounded-xl bg-primary px-5 py-3.5 text-sm font-extrabold text-white hover:bg-primary-hover">
            Sign in to admin
          </button>
        </form>
        {/* <div className="mt-5 rounded-xl bg-primary-light p-4 text-xs leading-5 text-primary">
          <p className="font-extrabold">Demo credentials</p>
          <p>Email: {ADMIN_CREDENTIALS.email}</p>
          <p>Password: {ADMIN_CREDENTIALS.password}</p>
        </div> */}
      </section>
    </main>
  );
}
