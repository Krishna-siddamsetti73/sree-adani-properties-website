"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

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
      const result = await authClient.signIn.email({
        email: String(data.get("email") ?? "").trim(),
        password: String(data.get("password") ?? ""),
        callbackURL: "/admin",
      });
      if (result.error) throw new Error("Sign in failed.");
      router.replace("/admin");
      router.refresh();
    } catch {
      setMessage("The email or password could not be verified.");
    } finally {
      setPending(false);
    }
  }

  return <form className="admin-auth-form" onSubmit={submit}>
    <label className="admin-field"><span>Email</span><input name="email" type="email" autoComplete="username" maxLength={254} required /></label>
    <label className="admin-field"><span>Password</span><input name="password" type="password" autoComplete="current-password" minLength={12} maxLength={128} required /></label>
    <button className="admin-button admin-button-primary" disabled={pending}>{pending ? "Signing in…" : "Sign in securely"}</button>
    <p role="status" aria-live="polite" className="admin-form-message">{message}</p>
  </form>;
}
