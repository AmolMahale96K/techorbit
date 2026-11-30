"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Account = { name: string; email: string; role: string };

export function AccountSettings() {
  const router = useRouter();
  const [account, setAccount] = useState<Account | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!data.user) { router.replace("/login?next=%2Fmy-account"); return; }
        setAccount(data.user);
      })
      .catch(() => setError("Account details could not be loaded."));
  }, [router]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: new FormData(event.currentTarget).get("name") }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Profile could not be updated.");
      setAccount(data.user);
      setMessage("Your profile name was updated.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Profile could not be updated.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="page-shell"><div className="container"><header className="page-intro"><div className="eyebrow">ACCOUNT SETTINGS</div><h1>Your profile.</h1><p>Keep your TechOrbit account details up to date.</p></header>
    {error && <p className="form-error" role="alert">{error}</p>}
    {message && <p className="form-success" role="status">{message}</p>}
    {account ? <form className="account-settings-form" onSubmit={save}><label className="form-label">Name<input name="name" defaultValue={account.name} required minLength={1} maxLength={80} /></label><label className="form-label">Email address<input value={account.email} readOnly aria-describedby="email-hint" /></label><small id="email-hint">Email changes require a verification flow and are not enabled yet.</small><button className="button button-primary" disabled={busy}>{busy ? "Saving…" : "Save profile"}</button></form> : <div className="reader-loading">Loading your account…</div>}
  </div></div>;
}
