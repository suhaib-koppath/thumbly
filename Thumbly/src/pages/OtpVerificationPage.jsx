import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import toast from "react-hot-toast";
import { resetPassword, verifyOtp } from "../features/auth/authApis";
import { useAuth } from "../context/authContext";
export default function OtpVerificationPage() {
  const [params] = useSearchParams();
  const email = params.get("email") || "";
  const purpose = params.get("purpose") || "register";
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [verified, setVerified] = useState(false);
  const [resetComplete, setResetComplete] = useState(false);
  const navigate = useNavigate();

  const { setUser } = useAuth();

  async function submit(event) {
    event.preventDefault();
    if (!/^\d{6}$/.test(otp)) {
      toast.error("Enter the 6-digit verification code.");
      return;
    }
    try {
      setVerified(true);
      if (purpose == "register") {
        const data = await verifyOtp({ email, otp });
        const message = data?.message || "Verify";
        toast.success(message);
        setUser(data.user);
        localStorage.setItem("token", data.token);
        navigate(`/`);
      } else {
        const data = await verifyOtp({ email, otp, type: "forgot" });
        const message = data?.message || "Verify";
        toast.success(message);
        setResetToken(data.resetToken);
      }
    } catch (error) {
      const apiMessage =
        error?.response?.data?.message || "Verification failed.";
      console.log(error?.response?.data);

      toast.error(apiMessage);
    }
  }
  return (
    <AuthCard
      title={
        purpose === "reset" && verified
          ? "Choose a new password"
          : "Verify your email"
      }
      description={
        email
          ? `Enter the 6-digit code sent to ${email}.`
          : "Enter the 6-digit code sent to your email address."
      }
      footerText="Need to use another email?"
      footerLink={purpose === "reset" ? "/forgot-password" : "/register"}
      footerLabel="Go back"
    >
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-semibold text-heading">
          One-time password
          <input
            required
            inputMode="numeric"
            autoComplete="one-time-code"
            value={otp}
            onChange={(e) =>
              setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            maxLength={6}
            pattern="[0-9]{6}"
            className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 text-center text-xl font-bold tracking-[.5em] outline-none focus:border-primary"
            placeholder="000000"
          />
        </label>
        <button className="w-full rounded-xl bg-primary px-5 py-3.5 text-sm font-extrabold text-white hover:bg-primary-hover">
          Verify code
        </button>
      </form>
      {verified && purpose === "reset" && !resetComplete && (
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            const values = new FormData(event.currentTarget);
            const password = values.get("password");
            const confirmPassword = values.get("confirmPassword");
            if (!password || password.length < 8) {
              toast.error("Password must be at least 8 characters long.");
              return;
            }
            if (password !== confirmPassword) {
              toast.error("Your passwords do not match.");
              return;
            }
            try {
              // Here you would call your API to reset the password using the resetToken
              const data = await resetPassword({ resetToken, newPassword:password });
              console.log(data);
              
              toast.success(data?.message || "Password reset successful.");
            } catch (error) {
              toast.error(
                error?.response?.data?.message ||
                  error.message ||
                  "Password reset failed",
              );
            }
          }}
          className="mt-5 space-y-4 rounded-xl bg-background p-4"
        >
          <p className="text-sm font-bold text-heading">
            Code format validated
          </p>
          <label className="block text-sm font-semibold text-heading">
            New password
            <input
              required
              name="password"
              type="password"
              minLength={8}
              autoComplete="new-password"
              className="mt-2 w-full rounded-xl border border-border bg-surface px-4 py-3 font-normal outline-none focus:border-primary"
            />
          </label>
          <label className="block text-sm font-semibold text-heading">
            Confirm new password
            <input
              required
              name="confirmPassword"
              type="password"
              minLength={8}
              autoComplete="new-password"
              className="mt-2 w-full rounded-xl border border-border bg-surface px-4 py-3 font-normal outline-none focus:border-primary"
            />
          </label>
          <button className="w-full rounded-xl bg-primary px-5 py-3.5 text-sm font-extrabold text-white hover:bg-primary-hover">
            Save new password
          </button>
          <p className="text-xs leading-5 text-body">
            Connect server-side OTP verification and password reset before using
            this flow for real accounts.
          </p>
        </form>
      )}
      {verified && purpose === "reset" && resetComplete && (
        <div
          role="status"
          className="mt-4 rounded-xl bg-primary-light p-4 text-sm leading-6 text-primary"
        >
          <p className="font-bold">Password form validated</p>
          <p className="mt-1">
            Secure password update needs an authentication API.
          </p>
          <button
            onClick={() => navigate("/login")}
            className="mt-3 font-extrabold underline"
          >
            Return to sign in
          </button>
        </div>
      )}
      {/* {verified && purpose !== "reset" && (
        <div
          role="status"
          className="mt-4 rounded-xl bg-primary-light p-4 text-sm leading-6 text-primary"
        >
          <p className="font-bold">Code format validated</p>
          <p className="mt-1">
            Actual OTP delivery and server-side verification are not connected
            yet.
          </p>
          <Link
            to="/login"
            className="mt-3 inline-block font-extrabold underline"
          >
            Continue to sign in
          </Link>
        </div>
      )} */}
    </AuthCard>
  );
}
