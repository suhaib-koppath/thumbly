import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import { forgotPassword } from "../features/auth/authApis";
import toast from "react-hot-toast";
export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const navigate = useNavigate();
  async function submit(event) {
    event.preventDefault();
    try {
      setSent(true);
      const data = await forgotPassword(email);
      toast.success(data?.message || "Verification code sent to your email.");
      navigate(`/verify-otp?email=${encodeURIComponent(email)}&purpose=reset`);
    } catch (error) {
      console.log(error?.response?.data);

      toast.error(
        error?.response?.data?.message || "Failed to send verification code.",
      );
    } finally {
      setSent(false);
    }
  }
  return (
    <AuthCard
      title="Reset your password"
      description="Enter the email address linked to your account. We’ll send a one-time code to verify it."
      footerText="Remember your password?"
      footerLink="/login"
      footerLabel="Back to sign in"
    >
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-semibold text-heading">
          Email address
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 font-normal outline-none focus:border-primary"
            placeholder="you@example.com"
          />
        </label>
        <button
          disabled={sent}
          className={`w-full rounded-xl ${sent ? "bg-primary/50" : "bg-primary"} px-5 py-3.5 text-sm font-extrabold text-white hover:bg-primary-hover`}
        >
          Send verification code
        </button>
      </form>
      {/* {sent && (
        <div className="mt-4 rounded-xl bg-primary-light p-4 text-sm leading-6 text-primary">
          <p className="font-bold">Request ready for verification</p>
          <p className="mt-1">
            Connect an email/OTP service to deliver your code. Continue to the
            OTP validation screen.
          </p>
          <button
            onClick={() =>
              navigate(
                `/verify-otp?email=${encodeURIComponent(email)}&purpose=reset`,
              )
            }
            className="mt-3 font-extrabold underline"
          >
            Enter verification code
          </button>
        </div>
      )} */}
    </AuthCard>
  );
}
