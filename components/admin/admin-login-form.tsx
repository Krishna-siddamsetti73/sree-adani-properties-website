"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AdminLoginForm() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    const data = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: String(data.get("username") ?? "").trim(),
          password: String(data.get("password") ?? ""),
        }),
      });
      if (!response.ok) throw new Error("Sign in failed.");
      router.replace("/admin");
      router.refresh();
    } catch {
      setMessage("The username or password could not be verified.");
    } finally {
      setPending(false);
    }
  }

  return <form className="admin-auth-form" onSubmit={submit}>
    <label className="admin-field"><span>Username</span><input name="username" autoComplete="username" maxLength={254} required /></label>
    <label className="admin-field"><span>Password</span><input name="password" type="password" autoComplete="current-password" maxLength={256} required /></label>
    <button className="admin-button admin-button-primary" disabled={pending}>{pending ? "Signing in…" : "Sign in securely"}</button>
    <p role="status" aria-live="polite" className="admin-form-message">{message}</p>
  </form>;
}
