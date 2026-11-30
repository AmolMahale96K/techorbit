import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return <div className="auth-page"><div className="auth-decoration"><div className="auth-orbit"><span>TO</span></div><div className="eyebrow">PICK UP WHERE YOU LEFT OFF</div><h2>A little learning,<br />a lot of momentum.</h2><p>Keep your courses, notes and progress together in one place.</p></div><div className="auth-panel"><AuthForm mode="login" /></div></div>;
}
