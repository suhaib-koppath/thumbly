import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
export default function GoogleCallbackPage() {
  const [params] = useSearchParams(); const [status, setStatus] = useState('Checking Google sign-in…')
  useEffect(() => {
    const code = params.get('code'); const returnedState = params.get('state'); const expectedState = sessionStorage.getItem('google_oauth_state'); const verifier = sessionStorage.getItem('google_oauth_verifier'); const apiBase = import.meta.env.VITE_AUTH_API_URL
    sessionStorage.removeItem('google_oauth_state'); sessionStorage.removeItem('google_oauth_verifier')
    if (!code || !returnedState || returnedState !== expectedState || !verifier) { setStatus('Google sign-in could not be verified. Please try again.'); return }
    if (!apiBase) { setStatus('Google account authorization returned successfully. Add VITE_AUTH_API_URL to exchange the secure sign-in code with your server and create a session.'); return }
    fetch(`${apiBase.replace(/\/$/, '')}/auth/google/callback`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, codeVerifier: verifier, redirectUri: `${window.location.origin}/auth/google/callback` }) })
      .then(async response => { if (!response.ok) throw new Error('Sign-in could not be completed.'); setStatus('Google sign-in complete.') })
      .catch(() => setStatus('Google sign-in could not be completed. Please try again.'))
  }, [params])
  return <main className="grid min-h-[75vh] place-items-center bg-background px-5 py-12"><section className="w-full max-w-md rounded-3xl border border-border bg-surface p-8 text-center shadow-sm"><h1 className="font-display text-2xl font-extrabold text-heading">Google sign-in</h1><p role="status" className="mt-4 text-sm leading-6 text-body">{status}</p><Link to="/login" className="mt-6 inline-flex rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white">Back to sign in</Link></section></main>
}
