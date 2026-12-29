"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const isSignup = mode === "signup";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    const supabase = createSupabaseBrowserClient();
    if (!supabase) { setMessage("Authentication is not configured yet. Add the SkillVerse Supabase URL and publishable key first."); setBusy(false); return; }
    const result = isSignup
      ? await supabase.auth.signUp({ email, password, options: { data: { display_name: name }, emailRedirectTo: `${window.location.origin}/auth/callback` } })
      : await supabase.auth.signInWithPassword({ email, password });
    if (result.error) { setMessage(result.error.message); setBusy(false); return; }
    if (isSignup && !result.data.session) { setMessage("Account created. Check your email to confirm it, then sign in."); setBusy(false); return; }
    const next = new URLSearchParams(window.location.search).get("next") || "/dashboard";
    window.location.href = next.startsWith("/") ? next : "/dashboard";
  }

  return <form className="auth-form" onSubmit={submit}>
    {isSignup && <label>Display name<input required value={name} onChange={e => setName(e.target.value)} placeholder="Your name" autoComplete="name" /></label>}
    <label>Email address<input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" /></label>
    <label>Password<input type="password" required minLength={8} value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" autoComplete={isSignup ? "new-password" : "current-password"} /></label>
    <button className="button button-primary button-full" disabled={busy}>{busy ? "Please wait..." : isSignup ? "Create account" : "Sign in"}</button>
    {message && <p className="form-message" role="status">{message}</p>}
    <p className="auth-switch">{isSignup ? "Already have an account?" : "New to SkillVerse?"} <Link href={isSignup ? "/login" : "/signup"}>{isSignup ? "Sign in" : "Create an account"}</Link></p>
  </form>;
}
