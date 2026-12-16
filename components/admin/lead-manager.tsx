"use client";

import { useMemo, useState } from "react";
import { Download, ExternalLink, Save } from "lucide-react";

type Lead = {
  id: string;
  name: string;
  phone: string;
  email?: string;
  projectName?: string;
  projectSlug?: string;
  enquiryType: string;
  plotSize?: string;
  preferredVisitDate?: string;
  message?: string;
  status: "new" | "contacted" | "interested" | "site-visit-scheduled" | "converted" | "not-interested";
  followUpNote?: string;
  siteVisitDate?: string;
  createdAt: string;
};

const leadStatuses: Lead["status"][] = ["new", "contacted", "interested", "site-visit-scheduled", "converted", "not-interested"];

function csvCell(value: string) {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function LeadManager({ initialLeads }: { initialLeads: Lead[] }) {
  const [leads, setLeads] = useState(initialLeads);
  const [selectedId, setSelectedId] = useState(initialLeads[0]?.id ?? "");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [projectFilter, setProjectFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const selected = leads.find((lead) => lead.id === selectedId);
  const [status, setStatus] = useState<Lead["status"]>(selected?.status ?? "new");
  const [followUpNote, setFollowUpNote] = useState(selected?.followUpNote ?? "");
  const [siteVisitDate, setSiteVisitDate] = useState(selected?.siteVisitDate ?? "");

  const filtered = useMemo(() => leads.filter((lead) => {
    const term = query.trim().toLowerCase();
    const matchesQuery = !term || [lead.name, lead.phone, lead.email, lead.projectName].some((value) => value?.toLowerCase().includes(term));
    const createdDate = lead.createdAt.slice(0, 10);
    return matchesQuery
      && (statusFilter === "all" || lead.status === statusFilter)
      && (projectFilter === "all" || lead.projectName === projectFilter)
      && (!dateFrom || createdDate >= dateFrom)
      && (!dateTo || createdDate <= dateTo);
  }), [leads, query, statusFilter, projectFilter, dateFrom, dateTo]);

  function selectLead(lead: Lead) {
    setSelectedId(lead.id);
    setStatus(lead.status);
    setFollowUpNote(lead.followUpNote ?? "");
    setSiteVisitDate(lead.siteVisitDate ?? "");
    setMessage("");
  }

  async function saveLead() {
    if (!selected) return;
    setPending(true);
    setMessage("");
    try {
      const response = await fetch(`/api/admin/leads/${selected.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status, followUpNote, siteVisitDate }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not save enquiry.");
      setLeads((current) => current.map((lead) => lead.id === selected.id ? { ...lead, status, followUpNote, siteVisitDate } : lead));
      setMessage("Enquiry updated.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save enquiry.");
    } finally {
      setPending(false);
    }
  }

  function exportCsv() {
    const header = ["Name", "Phone", "Email", "Project", "Enquiry type", "Plot size", "Preferred visit", "Status", "Follow-up note", "Received"];
    const rows = filtered.map((lead) => [lead.name, lead.phone, lead.email ?? "", lead.projectName ?? "", lead.enquiryType, lead.plotSize ?? "", lead.siteVisitDate || lead.preferredVisitDate || "", lead.status, lead.followUpNote ?? "", lead.createdAt]);
    const csv = [header, ...rows].map((row) => row.map((value) => csvCell(String(value ?? ""))).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "sree-avani-enquiries.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return <section className="lead-manager">
    <div className="admin-section-heading"><div><p className="admin-kicker font-mono">Enquiry inbox</p><h2>Leads <span className="admin-count">{leads.length}</span></h2></div><button className="admin-button admin-button-secondary" type="button" onClick={exportCsv}><Download aria-hidden="true" /> Export CSV</button></div>
    <div className="lead-toolbar"><label className="admin-field"><span>Search by name, phone, email or project</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} /></label><label className="admin-field"><span>Filter by status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="all">All statuses</option>{leadStatuses.map((item) => <option key={item} value={item}>{item.replaceAll("-", " ")}</option>)}</select></label><label className="admin-field"><span>Filter by project</span><select value={projectFilter} onChange={(event) => setProjectFilter(event.target.value)}><option value="all">All projects</option>{Array.from(new Set(leads.map((lead) => lead.projectName).filter((value): value is string => Boolean(value)))).sort().map((projectName) => <option key={projectName} value={projectName}>{projectName}</option>)}</select></label><label className="admin-field"><span>Received on or after</span><input type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} /></label><label className="admin-field"><span>Received on or before</span><input type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} /></label></div>
    <div className="lead-layout"><div className="lead-list" aria-label="Enquiries">{filtered.map((lead) => <button key={lead.id} className={`lead-row ${lead.id === selectedId ? "is-selected" : ""}`} type="button" onClick={() => selectLead(lead)}><span className="flex items-start justify-between gap-3"><strong>{lead.name}</strong><span className={`lead-status status-${lead.status}`}>{lead.status.replaceAll("-", " ")}</span></span><span className="mt-1 block text-sm text-muted-foreground">{lead.projectName || "General enquiry"} · {lead.phone}</span><span className="mt-2 block text-xs text-muted-foreground">{new Date(lead.createdAt).toLocaleString()}</span></button>)}{!filtered.length && <p className="p-5 text-sm text-muted-foreground">No enquiries match those filters.</p>}</div>
      {selected ? <div className="lead-detail"><div className="flex items-start justify-between gap-4"><div><p className="admin-kicker font-mono">Enquiry details</p><h3 className="font-serif text-3xl">{selected.name}</h3></div><a className="admin-icon-link" href={`tel:${selected.phone.replace(/[^+\d]/g, "")}`} aria-label="Call this enquiry"><ExternalLink aria-hidden="true" /></a></div><div className="lead-contact"><a href={`tel:${selected.phone}`}>{selected.phone}</a>{selected.email && <a href={`mailto:${selected.email}`}>{selected.email}</a>}</div><dl className="lead-facts"><div><dt>Project</dt><dd>{selected.projectName || "General enquiry"}</dd></div><div><dt>Enquiry type</dt><dd>{selected.enquiryType.replaceAll("-", " ")}</dd></div><div><dt>Plot size / configuration</dt><dd>{selected.plotSize || "Not specified"}</dd></div><div><dt>Preferred visit date</dt><dd>{selected.preferredVisitDate || "Not specified"}</dd></div></dl><p className="mt-5 text-sm leading-relaxed text-muted-foreground">{selected.message || "No additional message."}</p><div className="mt-6 grid gap-4"><label className="admin-field"><span>Lead status</span><select value={status} onChange={(event) => setStatus(event.target.value as Lead["status"])}>{leadStatuses.map((item) => <option key={item} value={item}>{item.replaceAll("-", " ")}</option>)}</select></label><label className="admin-field"><span>Site visit date</span><input type="date" value={siteVisitDate} onChange={(event) => setSiteVisitDate(event.target.value)} /></label><label className="admin-field"><span>Internal follow-up notes</span><textarea value={followUpNote} onChange={(event) => setFollowUpNote(event.target.value)} maxLength={2000} rows={4} /></label></div><div className="project-editor-footer"><p aria-live="polite" role="status" className="admin-form-message">{message}</p><button type="button" className="admin-button admin-button-primary" disabled={pending} onClick={saveLead}><Save aria-hidden="true" /> {pending ? "Saving…" : "Save enquiry"}</button></div></div> : <div className="lead-detail lead-empty"><p>Select an enquiry to review its details and update follow-up.</p></div>}
    </div>
  </section>;
}
