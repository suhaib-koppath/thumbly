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
        <span className="grid h-5 w-5 place-items-center rounded-full border border-border text-xs font-extrabold text-primary">
          G
        </span>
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
