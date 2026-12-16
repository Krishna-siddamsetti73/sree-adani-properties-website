import { redirect } from "next/navigation";
import { AdminSetupForm } from "@/components/admin/admin-setup-form";
import { hasAdminAccount } from "@/lib/admin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Initial admin setup | Sree Avani Properties", robots: { index: false, follow: false } };

export default async function AdminSetupPage() {
  if (await hasAdminAccount()) redirect("/admin/login");
  const email = process.env.ADMIN_EMAIL ?? "";
  return <main className="admin-auth-page"><section className="admin-auth-panel"><p className="admin-kicker font-mono">Sree Avani Properties</p><h1 className="font-serif text-4xl text-foreground">Secure admin setup</h1><p className="mt-3 text-sm leading-relaxed text-muted-foreground">Create the first administrator account. This one-time setup requires the private token configured for the project.</p><div className="mt-8"><AdminSetupForm email={email} /></div></section></main>;
}
