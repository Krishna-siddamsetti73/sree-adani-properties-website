"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AdminSetupForm({ email }: { email: string }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const password = String(data.get("password") ?? "");
    if (password !== String(data.get("confirmPassword") ?? "")) {
      setMessage("Passwords do not match.");
      return;
    }
    setPending(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/setup", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: String(data.get("name") ?? ""),
          email: String(data.get("email") ?? ""),
          password,
          token: String(data.get("token") ?? ""),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Initial setup could not be completed.");
      router.replace("/admin/login?setup=complete");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Initial setup could not be completed.");
    } finally {
      setPending(false);
    }
  }

  return <form className="admin-auth-form" onSubmit={submit}>
    <label className="admin-field"><span>Administrator name</span><input name="name" autoComplete="name" minLength={2} maxLength={100} required /></label>
    <label className="admin-field"><span>Administrator email</span><input name="email" type="email" autoComplete="email" defaultValue={email} readOnly required /></label>
    <label className="admin-field"><span>One-time setup token</span><input name="token" type="password" autoComplete="off" minLength={32} maxLength={256} required /><small>Use the secure value you added as ADMIN_SETUP_TOKEN.</small></label>
    <label className="admin-field"><span>Password</span><input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required /><small>Use at least 12 characters.</small></label>
    <label className="admin-field"><span>Confirm password</span><input name="confirmPassword" type="password" autoComplete="new-password" minLength={12} maxLength={128} required /></label>
    <button className="admin-button admin-button-primary" disabled={pending}>{pending ? "Creating account…" : "Create administrator account"}</button>
    <p role="status" aria-live="polite" className="admin-form-message">{message}</p>
  </form>;
}
