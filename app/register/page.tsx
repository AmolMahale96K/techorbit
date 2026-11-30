import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Create your account" };

export default function RegisterPage() {
  return <div className="auth-page"><div className="auth-decoration"><div className="auth-orbit"><span>TO</span></div><div className="eyebrow">YOUR NEXT STEP STARTS HERE</div><h2>Come curious.<br />Leave more confident.</h2><p>Create a free account to collect your learning and come back whenever you’re ready.</p></div><div className="auth-panel"><AuthForm mode="register" /></div></div>;
}
