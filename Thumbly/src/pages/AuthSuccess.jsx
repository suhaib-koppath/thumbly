// AuthSuccess.jsx
import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

export default function AuthSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const token = searchParams.get("token");

    if (token) {
      // Save auth token and redirect to dashboard
      localStorage.setItem("token", token);
      navigate("/", { replace: true });
    } 
  }, [searchParams, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-sm">
        {/* Google Logo + Spinner */}
        <div className="relative mx-auto mb-5 flex h-14 w-14 items-center justify-center">
          <div className="absolute inset-0 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
          <svg className="h-6 w-6" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.49 12.275c0-.85-.075-1.675-.215-2.475H12v4.685h6.445c-.28 1.49-1.125 2.755-2.395 3.605v2.995h3.875c2.265-2.085 3.565-5.155 3.565-8.81z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.955-1.075 7.94-2.915l-3.875-2.995c-1.075.72-2.45 1.15-4.065 1.15-3.125 0-5.77-2.11-6.715-4.945H1.28v3.09C3.255 21.31 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.285 14.295A7.19 7.19 0 0 1 4.91 12c0-.795.135-1.57.375-2.295v-3.09H1.28A11.99 11.99 0 0 0 0 12c0 1.935.465 3.765 1.28 5.385l4.005-3.09z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.76 0 3.34.605 4.585 1.795l3.435-3.435C17.95 1.185 15.235 0 12 0 7.31 0 3.255 2.69 1.28 6.615l4.005 3.09C6.23 6.86 8.875 4.75 12 4.75z"
            />
          </svg>
        </div>

        {/* Status Text */}
        <h2 className="text-base font-semibold text-slate-900">
          Completing Google sign-in
        </h2>
        <p className="mt-1.5 text-sm text-slate-500">
          Verifying your account and redirecting you safely...
        </p>

        {/* Subtle Progress Bar */}
        <div className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div className="h-full w-2/3 animate-pulse rounded-full bg-blue-600" />
        </div>
      </div>
    </div>
  
  );
}