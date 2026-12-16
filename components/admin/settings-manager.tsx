"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import type { SiteSettings } from "@/lib/models";

export function SettingsManager({ initialSettings }: { initialSettings: SiteSettings }) {
  const [settings, setSettings] = useState(initialSettings);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  function setValue<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
    setSettings((previous) => ({ ...previous, [key]: value }));
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(settings),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not save website settings.");
      setSettings(result.settings);
      setMessage("Website settings saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save website settings.");
    } finally {
      setPending(false);
    }
  }

  return <section><div className="admin-section-heading"><div><p className="admin-kicker font-mono">Public website</p><h2>Website settings</h2></div></div><form className="settings-form" onSubmit={save}><p className="admin-help">Update the contact details and social links displayed in the public header, contact page and footer.</p><div className="admin-form-grid"><label className="admin-field"><span>Company name</span><input value={settings.brandName} onChange={(event) => setValue("brandName", event.target.value)} maxLength={100} required /></label><label className="admin-field"><span>Tagline</span><input value={settings.tagline} onChange={(event) => setValue("tagline", event.target.value)} maxLength={180} /></label><label className="admin-field"><span>Contact phone</span><input type="tel" value={settings.contactPhone} onChange={(event) => setValue("contactPhone", event.target.value)} maxLength={40} /></label><label className="admin-field"><span>Contact email</span><input type="email" value={settings.contactEmail} onChange={(event) => setValue("contactEmail", event.target.value)} maxLength={254} /></label><label className="admin-field"><span>WhatsApp number</span><input type="tel" value={settings.whatsapp} onChange={(event) => setValue("whatsapp", event.target.value)} maxLength={40} /><small>Include country code; spaces and punctuation are accepted.</small></label><label className="admin-field"><span>Office address</span><textarea value={settings.officeAddress.join("\n")} onChange={(event) => setValue("officeAddress", event.target.value.split("\n").map((line) => line.trim()).filter(Boolean))} maxLength={1600} rows={5} /><small>One address line per row.</small></label><label className="admin-field"><span>Office map URL</span><input type="url" value={settings.officeMapUrl} onChange={(event) => setValue("officeMapUrl", event.target.value)} maxLength={1200} placeholder="https://maps.google.com/…" /></label><label className="admin-field"><span>Instagram URL</span><input type="url" value={settings.instagramUrl} onChange={(event) => setValue("instagramUrl", event.target.value)} maxLength={500} placeholder="https://instagram.com/…" /></label><label className="admin-field"><span>Facebook URL</span><input type="url" value={settings.facebookUrl} onChange={(event) => setValue("facebookUrl", event.target.value)} maxLength={500} placeholder="https://facebook.com/…" /></label><label className="admin-field"><span>LinkedIn URL</span><input type="url" value={settings.linkedinUrl} onChange={(event) => setValue("linkedinUrl", event.target.value)} maxLength={500} placeholder="https://linkedin.com/…" /></label></div><div className="project-editor-footer"><p aria-live="polite" role="status" className="admin-form-message">{message}</p><button className="admin-button admin-button-primary" disabled={pending}><Save aria-hidden="true" />{pending ? "Saving…" : "Save settings"}</button></div></form></section>;
}
