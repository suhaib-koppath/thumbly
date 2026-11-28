import { useState } from "react";
export default function GoogleAuthButton() {
  const [message, setMessage] = useState("");
  async function beginGoogleAuth() {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) {
      setMessage(
        "Google sign-in needs a Google OAuth client ID and a server callback. Add VITE_GOOGLE_CLIENT_ID to your environment to enable it.",
      );
      return;
    }
    try {
      const random = (length) =>
        Array.from(crypto.getRandomValues(new Uint8Array(length)), (byte) =>
          byte.toString(16).padStart(2, "0"),
        ).join("");
      const verifier = random(32);
      const challengeBytes = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(verifier),
      );
      const challenge = btoa(
        String.fromCharCode(...new Uint8Array(challengeBytes)),
      )
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");
      const state = random(24);
      sessionStorage.setItem("google_oauth_verifier", verifier);
      sessionStorage.setItem("google_oauth_state", state);
      const redirectUri = `${window.location.origin}/auth/google/callback`;
      const query = new URLSearchParams({
        client_id: clientId,
        redirect_uri: redirectUri,
        response_type: "code",
        scope: "openid email profile",
        state,
        code_challenge: challenge,
        code_challenge_method: "S256",
        prompt: "select_account",
      });
      window.location.assign(
        `https://accounts.google.com/o/oauth2/v2/auth?${query.toString()}`,
      );
    } catch {
      setMessage(
        "Google sign-in could not start in this browser. Try again or sign in with email.",
      );
    }
  }
  return (
    <div>
      <button
        type="button"
        onClick={beginGoogleAuth}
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
