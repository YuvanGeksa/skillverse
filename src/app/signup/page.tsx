import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
export const metadata: Metadata = { title: "Create account" };
export default function SignupPage() { return <section className="auth-page page-wrap"><div className="auth-card"><span className="eyebrow">Get started</span><h1>Make it<br/><span>your SkillVerse.</span></h1><p>Create an account to save items and manage your collection.</p><AuthForm mode="signup"/><div className="auth-footnote">We only ask for the information needed to create your account.</div></div></section>; }
