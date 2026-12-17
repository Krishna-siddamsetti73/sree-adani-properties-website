"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, FileUp, ImagePlus, Plus, Trash2 } from "lucide-react";
import type { Project, ProjectAsset, ProjectInput } from "@/lib/models";
import { uploadFiles } from "@/components/admin/media-client";

type EditorTab = "details" | "content" | "specifications" | "media" | "publishing";
type ProjectWithIdentity = Project & { id: string };
type UploadKind = "cover" | "gallery" | "brochure" | "masterPlan" | "floorPlans";

function emptyProject(): ProjectInput {
  return {
    name: "", slug: "", status: "draft", developmentStatus: "upcoming", featured: false,
    projectNumber: "", category: "", location: "", address: "", type: "", description: "", overview: "",
    price: "", priceLabel: "", projectArea: "", gallery: [], highlights: [], amenities: [], specifications: [], locationHighlights: [], locationDetails: [],
    configurations: [], plotSizes: [], floorPlans: [], priceNote: "", mapUrl: "", videoUrl: "", reraNumber: "",
    seoTitle: "", seoDescription: "",
  };
}

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
}

function normalizeProject(project: Project): ProjectInput {
  return {
    ...emptyProject(),
    ...project,
    developmentStatus: project.developmentStatus ?? "upcoming",
    featured: project.featured ?? false,
    gallery: project.gallery ?? [],
    highlights: project.highlights ?? [],
    amenities: project.amenities ?? [],
    specifications: project.specifications ?? [],
    locationHighlights: project.locationHighlights ?? [],
    locationDetails: project.locationDetails ?? [],
    configurations: project.configurations ?? [],
    plotSizes: project.plotSizes ?? [],
    floorPlans: project.floorPlans ?? [],
  };
}

export function ProjectManager({ initialProjects }: { initialProjects: Project[] }) {
  const [projects, setProjects] = useState(initialProjects);
  const [selected, setSelected] = useState<Project | null>(null);
  const [form, setForm] = useState<ProjectInput>(emptyProject);
  const [tab, setTab] = useState<EditorTab>("details");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  function editProject(project: Project) {
    setSelected(project);
    setForm(normalizeProject(project));
    setTab("details");
    setMessage("");
  }

  function startNew() {
    setSelected(null);
    setForm(emptyProject());
    setTab("details");
    setMessage("");
  }

  function setValue<K extends keyof ProjectInput>(key: K, value: ProjectInput[K]) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  async function refreshProjects() {
    const response = await fetch("/api/admin/projects", { cache: "no-store" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Could not load projects.");
    setProjects(result.projects);
    return result.projects as Project[];
  }

  async function saveProject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const contentLists = [form.plotSizes, form.configurations, form.highlights, form.amenities, form.specifications, form.locationHighlights, form.locationDetails];
    if (contentLists.some((items) => items.some((item) => !item.trim()))) {
      setMessage("Complete or remove blank list items before saving.");
      return;
    }
    setPending(true);
    setMessage("");
    try {
      const response = await fetch(selected ? `/api/admin/projects/${selected.id}` : "/api/admin/projects", {
        method: selected ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not save project.");
      const refreshed = await refreshProjects();
      const saved = refreshed.find((project) => project.id === result.id || project.slug === form.slug);
      if (saved) {
        setSelected(saved);
        setForm(normalizeProject(saved));
      }
      setMessage("Project saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save project.");
    } finally {
      setPending(false);
    }
  }

  async function deleteProject() {
    if (!selected || !window.confirm(`Delete ${selected.name}? Unused Cloudinary media will be removed; files shared with another project will be kept.`)) return;
    setPending(true);
    try {
      const response = await fetch(`/api/admin/projects/${selected.id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not delete project.");
      await refreshProjects();
      startNew();
      setMessage(result.mediaCleanupPending ? "Project deleted. Some media could not be removed and remains available in the library for retry." : "Project and its unshared Cloudinary media deleted.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not delete project.");
    } finally {
      setPending(false);
    }
  }

  async function upload(kind: UploadKind, fileList: FileList | null) {
    const files = Array.from(fileList ?? []);
    if (!files.length) return;
    setMessage("");
    try {
      const assets = await uploadFiles(files, setUploadProgress);
      setForm((previous) => {
        if (kind === "cover") return { ...previous, coverImage: assets[0] };
        if (kind === "gallery") return { ...previous, gallery: [...previous.gallery, ...assets.filter((asset) => asset.resourceType === "image")] };
        if (kind === "brochure") return { ...previous, brochure: assets[0] };
        if (kind === "masterPlan") return { ...previous, masterPlan: assets[0] };
        return { ...previous, floorPlans: [...previous.floorPlans, ...assets] };
      });
      setMessage(`${assets.length} file${assets.length === 1 ? "" : "s"} uploaded. Save the project to publish these changes.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploadProgress(0);
    }
  }

  function removeGalleryAsset(index: number) {
    setValue("gallery", form.gallery.filter((_, itemIndex) => itemIndex !== index));
  }

  function moveGalleryAsset(index: number, direction: -1 | 1) {
    const destination = index + direction;
    if (destination < 0 || destination >= form.gallery.length) return;
    const gallery = [...form.gallery];
    [gallery[index], gallery[destination]] = [gallery[destination], gallery[index]];
    setValue("gallery", gallery);
  }

  function removeFloorPlan(index: number) {
    setValue("floorPlans", form.floorPlans.filter((_, itemIndex) => itemIndex !== index));
  }

  const tabs: { key: EditorTab; label: string }[] = [
    { key: "details", label: "Details" }, { key: "content", label: "Content" },
    { key: "specifications", label: "Specifications" }, { key: "media", label: "Media" },
    { key: "publishing", label: "SEO & publish" },
  ];

  return <section className="project-manager">
    <div className="admin-section-heading"><div><p className="admin-kicker font-mono">Portfolio</p><h2>Projects</h2></div><button type="button" className="admin-button admin-button-primary" onClick={startNew}><Plus aria-hidden="true" /> Add project</button></div>
    <div className="project-manager-layout">
      <aside className="project-list" aria-label="Project records"><h3>Project records <span>{projects.length}</span></h3>{projects.map((project) => <button type="button" key={project.id} className={`project-list-item ${selected?.id === project.id ? "is-selected" : ""}`} onClick={() => editProject(project)}><strong>{project.name}</strong><span>{project.status} · {project.developmentStatus || "upcoming"}</span></button>)}{!projects.length && <p className="mt-3 text-sm text-muted-foreground">No projects yet. Add your first project.</p>}</aside>
      <form className="project-editor" onSubmit={saveProject}>
        <div className="project-editor-title"><div><p className="admin-kicker font-mono">{selected ? "Edit project" : "New project"}</p><h3>{selected?.name || "Project details"}</h3></div>{selected && <button type="button" className="admin-button admin-button-danger" onClick={deleteProject} disabled={pending}><Trash2 aria-hidden="true" /> Delete</button>}</div>
        <div className="admin-tabs" role="tablist" aria-label="Project editor steps">{tabs.map((item, index) => <button key={item.key} type="button" role="tab" aria-selected={tab === item.key} aria-current={tab === item.key ? "step" : undefined} className={tab === item.key ? "is-active" : ""} onClick={() => setTab(item.key)}><span>{String(index + 1).padStart(2, "0")}</span>{item.label}</button>)}</div>
        <div className="project-step-progress" role="progressbar" aria-label="Project setup progress" aria-valuemin={1} aria-valuemax={tabs.length} aria-valuenow={tabs.findIndex((item) => item.key === tab) + 1}><span style={{ width: `${((tabs.findIndex((item) => item.key === tab) + 1) / tabs.length) * 100}%` }} /></div>

        {tab === "details" && <div className="admin-form-grid"><label className="admin-field"><span>Project name</span><input value={form.name} onChange={(event) => { const name = event.target.value; setValue("name", name); if (!selected) setValue("slug", slugify(name)); }} maxLength={100} required /></label><label className="admin-field"><span>URL slug</span><input value={form.slug} onChange={(event) => setValue("slug", slugify(event.target.value))} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={80} required /></label><label className="admin-field"><span>Category</span><input value={form.category} onChange={(event) => setValue("category", event.target.value)} maxLength={80} placeholder="Farm project, apartment, villa…" /></label><label className="admin-field"><span>Project reference</span><input value={form.projectNumber} onChange={(event) => setValue("projectNumber", event.target.value)} maxLength={40} /></label><label className="admin-field"><span>Location</span><input value={form.location} onChange={(event) => setValue("location", event.target.value)} maxLength={160} /></label><label className="admin-field"><span>Full address</span><input value={form.address} onChange={(event) => setValue("address", event.target.value)} maxLength={300} /></label><label className="admin-field"><span>Property type</span><input value={form.type} onChange={(event) => setValue("type", event.target.value)} maxLength={80} /></label><label className="admin-field"><span>Development stage</span><select value={form.developmentStatus} onChange={(event) => setValue("developmentStatus", event.target.value as ProjectInput["developmentStatus"])}><option value="upcoming">Upcoming</option><option value="ongoing">Ongoing</option><option value="completed">Completed</option></select></label><label className="admin-field admin-field-wide"><span>Short description</span><textarea value={form.description} onChange={(event) => setValue("description", event.target.value)} minLength={10} maxLength={4000} rows={3} required /></label><label className="admin-field admin-field-wide"><span>Project overview</span><textarea value={form.overview} onChange={(event) => setValue("overview", event.target.value)} maxLength={6000} rows={5} /></label></div>}

        {tab === "content" && <div className="admin-form-grid"><label className="admin-field"><span>Price / price range</span><input value={form.price} onChange={(event) => setValue("price", event.target.value)} maxLength={120} /></label><label className="admin-field"><span>Price label</span><input value={form.priceLabel} onChange={(event) => setValue("priceLabel", event.target.value)} maxLength={120} /></label><label className="admin-field"><span>Project area</span><input value={form.projectArea} onChange={(event) => setValue("projectArea", event.target.value)} maxLength={120} /></label><ArrayField label="Plot sizes" values={form.plotSizes} maxItems={20} onChange={(value) => setValue("plotSizes", value)} /><ArrayField label="Configurations" values={form.configurations} maxItems={20} onChange={(value) => setValue("configurations", value)} /><ArrayField label="Key highlights" values={form.highlights} maxItems={20} onChange={(value) => setValue("highlights", value)} /><ArrayField label="Amenities" values={form.amenities} maxItems={30} wide onChange={(value) => setValue("amenities", value)} /><ArrayField label="Specifications" values={form.specifications} maxItems={30} wide onChange={(value) => setValue("specifications", value)} /><label className="admin-field admin-field-wide"><span>Availability / price note</span><textarea value={form.priceNote} onChange={(event) => setValue("priceNote", event.target.value)} maxLength={300} rows={3} /></label></div>}

        {tab === "specifications" && <div className="admin-form-grid"><label className="admin-field admin-field-wide"><span>Project map URL</span><input type="url" value={form.mapUrl} onChange={(event) => setValue("mapUrl", event.target.value)} maxLength={1200} placeholder="https://maps.google.com/…" /></label><label className="admin-field admin-field-wide"><span>Project video URL</span><input type="url" value={form.videoUrl} onChange={(event) => setValue("videoUrl", event.target.value)} maxLength={1200} /></label><ArrayField label="Location highlights" values={form.locationHighlights} maxItems={20} wide onChange={(value) => setValue("locationHighlights", value)} /><ArrayField label="Key location details" values={form.locationDetails} maxItems={20} wide onChange={(value) => setValue("locationDetails", value)} /><label className="admin-field"><span>RERA number</span><input value={form.reraNumber} onChange={(event) => setValue("reraNumber", event.target.value)} maxLength={100} /></label></div>}

        {tab === "media" && <div className="project-media-editor"><p className="text-sm leading-relaxed text-muted-foreground">Upload authentic project photos and documents. Files are stored in Cloudinary; secrets remain server-side. Remove a project reference and save before deleting its file from the media library.</p>
          <div className="admin-upload-grid" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); const target = (event.target as HTMLElement).closest<HTMLElement>("[data-upload-kind]"); const kind = target?.dataset.uploadKind; if (kind) upload(kind as UploadKind, event.dataTransfer.files); }}><div className="admin-upload-card" data-upload-kind="cover"><h4>Cover image</h4>{form.coverImage?.url && <div className="admin-asset-preview"><Image src={form.coverImage.url} alt={form.coverImage.alt || `${form.name} cover`} width={800} height={450} unoptimized /><button type="button" className="admin-icon-button" onClick={() => setValue("coverImage", undefined)} aria-label="Remove cover image"><Trash2 aria-hidden="true" /></button></div>}<label className="admin-upload"><ImagePlus aria-hidden="true" /><span>Choose cover image</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => upload("cover", event.target.files)} /></label></div>
            <div className="admin-upload-card" data-upload-kind="gallery"><h4>Gallery</h4><div className="admin-asset-list">{form.gallery.map((asset, index) => <div className="admin-asset-row" key={asset.publicId || asset.url}><Image src={asset.url} alt={asset.alt || `Gallery image ${index + 1}`} width={96} height={68} unoptimized /><span>{asset.alt || `Gallery image ${index + 1}`}</span>{index > 0 && <button type="button" className="admin-icon-button" onClick={() => moveGalleryAsset(index, -1)} aria-label={`Move gallery image ${index + 1} up`}><ArrowUp aria-hidden="true" /></button>}{index < form.gallery.length - 1 && <button type="button" className="admin-icon-button" onClick={() => moveGalleryAsset(index, 1)} aria-label={`Move gallery image ${index + 1} down`}><ArrowDown aria-hidden="true" /></button>}<button type="button" className="admin-icon-button" onClick={() => removeGalleryAsset(index)} aria-label={`Remove gallery image ${index + 1}`}><Trash2 aria-hidden="true" /></button></div>)}</div><label className="admin-upload"><ImagePlus aria-hidden="true" /><span>Add gallery photos</span><input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => upload("gallery", event.target.files)} /></label></div>
            <div className="admin-upload-card" data-upload-kind="brochure"><h4>Brochure (PDF)</h4>{form.brochure && <AssetRow asset={form.brochure} onRemove={() => setValue("brochure", undefined)} />}<label className="admin-upload"><FileUp aria-hidden="true" /><span>Upload brochure</span><input type="file" accept="application/pdf" onChange={(event) => upload("brochure", event.target.files)} /></label></div>
            <div className="admin-upload-card" data-upload-kind="masterPlan"><h4>Master plan</h4>{form.masterPlan && <AssetRow asset={form.masterPlan} onRemove={() => setValue("masterPlan", undefined)} />}<label className="admin-upload"><FileUp aria-hidden="true" /><span>Upload plan or PDF</span><input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(event) => upload("masterPlan", event.target.files)} /></label></div>
            <div className="admin-upload-card" data-upload-kind="floorPlans"><h4>Floor plans</h4>{form.floorPlans.map((asset, index) => <AssetRow key={asset.publicId || asset.url} asset={asset} onRemove={() => removeFloorPlan(index)} />)}<label className="admin-upload"><FileUp aria-hidden="true" /><span>Add floor plans</span><input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" multiple onChange={(event) => upload("floorPlans", event.target.files)} /></label></div>
          </div>{uploadProgress > 0 && <div className="upload-progress" role="status"><span style={{ width: `${uploadProgress}%` }} />Uploading {uploadProgress}%</div>}
        </div>}

        {tab === "publishing" && <div className="admin-form-grid"><label className="admin-field"><span>Visibility</span><select value={form.status} onChange={(event) => setValue("status", event.target.value as ProjectInput["status"])}><option value="draft">Draft — private</option><option value="published">Published — public</option></select></label><label className="admin-field"><span>Featured on homepage</span><select value={String(form.featured)} onChange={(event) => setValue("featured", event.target.value === "true")}><option value="false">No</option><option value="true">Yes</option></select></label><label className="admin-field"><span>SEO title</span><input value={form.seoTitle} onChange={(event) => setValue("seoTitle", event.target.value)} maxLength={120} /></label><label className="admin-field admin-field-wide"><span>SEO description</span><textarea value={form.seoDescription} onChange={(event) => setValue("seoDescription", event.target.value)} maxLength={300} rows={3} /></label><p className="admin-help admin-field-wide">Draft projects are not shown on public pages or returned by public project APIs.</p></div>}

        <div className="project-editor-footer"><p role="status" aria-live="polite" className="admin-form-message">{message}</p><div className="flex flex-wrap items-center gap-2">{tabs.findIndex((item) => item.key === tab) > 0 && <button type="button" className="admin-button admin-button-secondary" onClick={() => setTab(tabs[tabs.findIndex((item) => item.key === tab) - 1].key)}><ArrowLeft aria-hidden="true" /> Previous</button>}{tabs.findIndex((item) => item.key === tab) < tabs.length - 1 ? <button type="button" className="admin-button admin-button-primary" onClick={() => setTab(tabs[tabs.findIndex((item) => item.key === tab) + 1].key)}>Continue <ArrowRight aria-hidden="true" /></button> : <button type="submit" className="admin-button admin-button-primary" disabled={pending}>{pending ? "Saving…" : selected ? "Save changes" : "Create project"}<ArrowUpRight aria-hidden="true" /></button>}</div></div>
      </form>
    </div>
  </section>;
}

function ArrayField({ label, values, maxItems, wide = false, onChange }: { label: string; values: string[]; maxItems: number; wide?: boolean; onChange: (values: string[]) => void }) {
  return <fieldset className={`admin-array-field ${wide ? "admin-field-wide" : ""}`}>
    <legend>{label}</legend>
    <div className="admin-array-values">{values.map((value, index) => <div className="admin-array-row" key={`${label}-${index}`}>
      <input aria-label={`${label}, item ${index + 1}`} value={value} maxLength={200} onChange={(event) => onChange(values.map((item, itemIndex) => itemIndex === index ? event.target.value : item))} />
      <button type="button" className="admin-icon-button" onClick={() => onChange(values.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Remove ${label.toLowerCase()} item ${index + 1}`}><Trash2 aria-hidden="true" /></button>
    </div>)}</div>
    {values.length < maxItems && <button type="button" className="admin-button admin-button-secondary admin-array-add" onClick={() => onChange([...values, ""])}><Plus aria-hidden="true" /> Add {label.toLowerCase()}</button>}
  </fieldset>;
}

function AssetRow({ asset, onRemove }: { asset: ProjectAsset; onRemove: () => void }) {
  return <div className="admin-asset-row"><span>{asset.alt || asset.format || "Project document"}</span><a href={asset.url} target="_blank" rel="noreferrer" aria-label="Open uploaded document"><ArrowUpRight aria-hidden="true" /></a><button type="button" className="admin-icon-button" onClick={onRemove} aria-label="Remove document"><Trash2 aria-hidden="true" /></button></div>;
}
