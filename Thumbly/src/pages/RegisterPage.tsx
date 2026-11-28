import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import GoogleAuthButton from "../components/GoogleAuthButton";
import { registerUser } from "../features/auth/authApis";
import toast from "react-hot-toast";
export default function RegisterPage() {
  const navigate = useNavigate();
  // const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const password = String(data.get("password"));
    const confirm = String(data.get("confirmPassword"));
      const fullName = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    if (password !== confirm) {
      toast.error("Your passwords do not match.");
      return;
    }
    
    setLoading(true);

    try {
      // await registerUser({ fullName, email, password });
      console.log(fullName , email , password);

    if (!fullName || !email || !password) {
       toast.error("Please fill in all required fields.");
      return;
    }
      
      const data = await registerUser({ fullName, email, password});
      console.log(data);
      const message = (data  as { message?: string } )?.message || "" 
      toast.success(message);
      navigate(`/verify-otp?email=${encodeURIComponent(email)}&purpose=register`);
    } catch (err: unknown) {
      const apiMessage =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ||
        (err instanceof Error ? err.message : "Registration failed.");
      // setError(apiMessage);
      console.log((err as { response?: { data?:{} } })?.response?.data);
      
      toast.error(apiMessage)
    } finally {
      setLoading(false);
    }
    // navigate(
    //   `/verify-otp?email=${encodeURIComponent(String(data.get("email")))}&purpose=register`,
    // );
  }
  return (
    <AuthCard
      title="Create your account"
      description="Join Nishin Local to connect with the local services you need."
      footerText="Already have an account?"
      footerLink="/login"
      footerLabel="Sign in"
    >
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-semibold text-heading">
          Full name
          <input
            required
            name="name"
            autoComplete="name"
            className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 font-normal outline-none focus:border-primary"
            placeholder="Your name"
          />
        </label>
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
            autoComplete="new-password"
            className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 font-normal outline-none focus:border-primary"
            placeholder="At least 8 characters"
          />
        </label>
        <label className="block text-sm font-semibold text-heading">
          Confirm password
          <input
            required
            name="confirmPassword"
            type="password"
            minLength={8}
            autoComplete="new-password"
            className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 font-normal outline-none focus:border-primary"
            placeholder="Enter your password again"
          />
        </label>
        {/* {error && (
          <p role="alert" className="text-sm font-semibold text-red-700">
            {error}
          </p>
        )} */}
        <button disabled={loading} className={`w-full rounded-xl ${loading?"bg-primary/40":"bg-primary"} px-5 py-3.5 text-sm font-extrabold text-white hover:bg-primary-hover`}>
          {loading?"Creating..":"Create account"}
        </button>
      </form>
      <div className="my-5 flex items-center gap-3 text-xs text-muted">
        <span className="h-px flex-1 bg-border" />
        or sign up with
        <span className="h-px flex-1 bg-border" />
      </div>
      <GoogleAuthButton />
    </AuthCard>
  );
}
