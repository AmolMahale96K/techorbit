"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { ArrowRight, Eye, EyeOff, KeyRound, Mail, UserRound } from "lucide-react";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const registering = mode === "register";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    try {
      const response = await fetch(`/api/auth/${mode === "login" ? "login" : "register"}`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "We couldn't complete your request.");
      const requestedPath = new URLSearchParams(window.location.search).get("next");
      const safePath = requestedPath && requestedPath.startsWith("/") && !requestedPath.startsWith("//") && !requestedPath.includes("\\")
        ? requestedPath
        : "/dashboard";
      router.push(safePath);
      router.refresh();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Something went wrong. Please try again."); }
    finally { setBusy(false); }
  }

  return <div className="auth-card"><div className="auth-card-top"><span className="auth-mini-mark">TO</span><div className="eyebrow">{registering ? "WELCOME TO YOUR LEARNING SPACE" : "NICE TO SEE YOU AGAIN"}</div></div><h1>{registering ? "Create your account" : "Welcome back"}</h1><p className="auth-subtitle">{registering ? "Save your progress and keep the good ideas close." : "Sign in to pick up right where you left off."}</p>
    <form className="auth-form" onSubmit={submit}>{registering && <label className="form-label">Your name<span className="input-wrap"><UserRound size={17} /><input name="name" autoComplete="name" placeholder="How should we call you?" required maxLength={80} /></span></label>}<label className="form-label">Email address<span className="input-wrap"><Mail size={17} /><input name="email" type="email" autoComplete="email" placeholder="you@example.com" required /></span></label><label className="form-label">Password<span className="input-wrap"><KeyRound size={17} /><input name="password" type={showPassword ? "text" : "password"} autoComplete={registering ? "new-password" : "current-password"} placeholder={registering ? "At least 10 characters" : "Enter your password"} minLength={registering ? 10 : undefined} required /><button className="password-toggle" type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((show) => !show)}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></span></label>{error && <div className="form-error" role="alert">{error}</div>}<button className="button button-primary auth-submit" disabled={busy}>{busy ? "One moment…" : registering ? "Create account" : "Sign in"} {!busy && <ArrowRight size={17} />}</button></form>
    <div className="auth-switch">{registering ? <>Already have an account? <Link href="/login">Sign in</Link></> : <>New to TechOrbit? <Link href="/register">Create a free account</Link></>}</div><p className="auth-privacy">By continuing, you agree to TechOrbit’s <Link href="/terms">terms</Link> and <Link href="/privacy">privacy policy</Link>.</p>
  </div>;
}
