import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { getAdminSession, isAdminAuthConfigured } from "@/lib/admin";
import { SectionLabel } from "@/components/site";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin sign in | Sree Avani Properties", robots: { index: false, follow: false } };

export default async function AdminLoginPage() {
  const [configured, session] = await Promise.all([Promise.resolve(isAdminAuthConfigured()), getAdminSession()]);
  if (session) redirect("/admin");
  return <main className="admin-auth-page"><section className="admin-auth-panel"><SectionLabel>Private administration</SectionLabel><h1 className="font-serif text-4xl text-foreground">Welcome back.</h1><p className="mt-3 text-sm leading-relaxed text-muted-foreground">Sign in to manage projects, media, enquiries and website settings.</p>{!configured && <p className="admin-notice mt-5" role="alert">Admin sign in is unavailable. Set ADMIN_USER and ADMIN_PASSWORD in the server environment.</p>}<div className="mt-8"><AdminLoginForm /></div><Link href="/" className="mt-6 inline-block text-sm text-muted-foreground hover:text-primary">Return to website</Link></section></main>;
}
