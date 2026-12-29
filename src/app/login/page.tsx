import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
export const metadata: Metadata = { title: "Sign in" };
export default function LoginPage() { return <section className="auth-page page-wrap"><div className="auth-card"><span className="eyebrow">Welcome back</span><h1>Sign in to<br/><span>your workspace.</span></h1><p>Save your favorite Skills and manage your connections.</p><AuthForm mode="login"/><div className="auth-footnote">Your account is secured by Supabase Auth.</div></div></section>; }
