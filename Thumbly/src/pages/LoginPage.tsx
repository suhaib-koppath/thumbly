import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import GoogleAuthButton from "../components/GoogleAuthButton";
import { DEMO_CREDENTIALS } from "../data/demoAuth";
import { loginUser } from "../features/auth/authApis";
import { useAuth } from "../context/authContext";
import toast from "react-hot-toast";
export default function LoginPage() {
  const navigate = useNavigate();
  const {setUser} = useAuth()
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "");
    const password = String(form.get("password") || "");
   
    try {
      const data = await loginUser({email,password})
      setUser(data?.user)
      localStorage.setItem("token",data?.token)
      toast.success(data?.message)
    navigate("/");
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message || "login failed")
    }
  }
  return (
    <AuthCard
      title="Welcome back"
      description="Sign in to manage your account and service listings."
      footerText="New to Nishin Local?"
      footerLink="/register"
      footerLabel="Create an account"
    >
      <form onSubmit={submit} className="space-y-2">
        <label className="block text-sm font-semibold text-heading">
          Email address
          <input
            required
            name="email"
            type="email"
            autoComplete="email"
            className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 font-normal outline-none focus:border-primary"
            placeholder="you@example.com"
          />
        </label>
        <label className="block text-sm font-semibold text-heading">
          Password
          <input
            required
            name="password"
            type="password"
            minLength={8}
            autoComplete="current-password"
            className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 font-normal outline-none focus:border-primary"
            placeholder="At least 8 characters"
          />
        </label>
        <div className="-mt-1 text-right">
          <Link
            to="/forgot-password"
            className="text-sm font-bold text-primary hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <button className="w-full rounded-xl bg-primary px-5 py-3.5 text-sm font-extrabold text-white hover:bg-primary-hover">
          Sign in
        </button>
      </form>
      {/* {error && (
        <p
          role="alert"
          className="mt-4 rounded-xl bg-red-50 p-3 text-sm leading-5 text-red-700"
        >
          {error}
        </p>
      )} */}
      <div className="mt-4 rounded-xl bg-primary-light p-3 text-xs leading-5 text-primary"><p className="font-extrabold">Demo sign-in</p><p>Email: {DEMO_CREDENTIALS.email}</p><p>Password: {DEMO_CREDENTIALS.password}</p></div>
      <div className="my-5 flex items-center gap-3 text-xs text-muted">
        <span className="h-px flex-1 bg-border" />
        or continue with
        <span className="h-px flex-1 bg-border" />
      </div>
      <GoogleAuthButton />
    </AuthCard>
  );
}
