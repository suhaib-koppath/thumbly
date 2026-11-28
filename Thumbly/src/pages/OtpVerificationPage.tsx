import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import toast from "react-hot-toast";
import { verifyOtp } from "../features/auth/authApis";
import { useAuth } from "../context/authContext";
export default function OtpVerificationPage() {
  const [params] = useSearchParams();
  const email = params.get("email") || "";
  const purpose = params.get("purpose") || "register";
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [verified, setVerified] = useState(false);
  const [resetComplete, setResetComplete] = useState(false);
  const navigate = useNavigate();
  
    const { setUser } = useAuth();
  
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^\d{6}$/.test(otp)) {
      toast.error("Enter the 6-digit verification code.");
      return;
    }
    try {
      const data = await verifyOtp({ email, otp });
console.log(data);

      if (purpose == "purpose") {
        setUser(data.user);
        localStorage.setItem("token",data.token)
      }
      const message = (data as { message?: string })?.message || "Verify";
      toast.success(message);
      navigate(`/`);

    } catch (error) {
      const apiMessage =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ||
        (error instanceof Error ? error.message : "Verification failed.");
      // setErroorr(apiMessage);
      console.log((error as { response?: { data?: {} } })?.response?.data);

      toast.error(apiMessage);
    }
    setVerified(true);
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
        {error && (
          <p role="alert" className="text-sm font-semibold text-red-700">
            {error}
          </p>
        )}
        <button className="w-full rounded-xl bg-primary px-5 py-3.5 text-sm font-extrabold text-white hover:bg-primary-hover">
          Verify code
        </button>
      </form>
      {verified && purpose === "reset" && !resetComplete && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const values = new FormData(event.currentTarget);
            if (values.get("password") !== values.get("confirmPassword")) {
              setError("Your passwords do not match.");
              return;
            }
            setResetComplete(true);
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
          {error && (
            <p role="alert" className="text-sm font-semibold text-red-700">
              {error}
            </p>
          )}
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
      {verified && purpose !== "reset" && (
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
      )}
    </AuthCard>
  );
}
