import { useState } from "react";
export default function GoogleAuthButton() {
  const [message, setMessage] = useState("");

  const handleGoogleLogin = () => {
    window.location.href = `${import.meta.env.VITE_API_URL}/api/auth/google`;
  };
  return (
    <div>
      <button
        type="button"
        onClick={handleGoogleLogin}
        className="flex w-full items-center justify-center gap-3 rounded-xl border border-border bg-surface px-4 py-3 text-sm font-bold text-heading transition hover:bg-background"
      >
        {/* <span className="grid h-5 w-5 place-items-center rounded-full border border-border text-xs font-extrabold text-primary">
          G
        </span> */}
        {/* Google Logo + Spinner */}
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
        Continue with Google
      </button>
      {message && (
        <p
          role="status"
          className="mt-3 rounded-xl bg-primary-light p-3 text-xs leading-5 text-primary"
        >
          {message}
        </p>
      )}
    </div>
  );
}
