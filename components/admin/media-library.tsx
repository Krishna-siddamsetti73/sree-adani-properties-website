"use client";

import Image from "next/image";
import { useState } from "react";
import { FileUp, Trash2 } from "lucide-react";
import type { ProjectAsset } from "@/lib/models";
import { uploadFiles } from "@/components/admin/media-client";

type MediaItem = ProjectAsset & { id: string; createdAt: string };

export function MediaLibrary({ initialMedia }: { initialMedia: MediaItem[] }) {
  const [media, setMedia] = useState(initialMedia);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function upload(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length) return;
    setPending(true);
    setMessage("");
    try {
      const assets = await uploadFiles(files, setProgress);
      const response = await fetch("/api/admin/media", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not refresh media library.");
      setMedia(result.media);
      setMessage(`${assets.length} file${assets.length === 1 ? "" : "s"} added to the library.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setProgress(0);
      setPending(false);
    }
  }

  async function remove(item: MediaItem) {
    if (!window.confirm(`Permanently delete ${item.alt || item.format || "this file"}?`)) return;
    setPending(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/media", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ publicId: item.publicId }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not delete file.");
      setMedia((current) => current.filter((asset) => asset.id !== item.id));
      setMessage("File deleted from Cloudinary.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not delete file.");
    } finally {
      setPending(false);
    }
  }

  return <section><div className="admin-section-heading"><div><p className="admin-kicker font-mono">Cloudinary</p><h2>Media library <span className="admin-count">{media.length}</span></h2></div><label className="admin-button admin-button-primary"><FileUp aria-hidden="true" />{pending ? "Working…" : "Upload files"}<input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,application/pdf,video/mp4" multiple disabled={pending} onChange={upload} /></label></div>
    <p className="admin-help">Images, MP4 videos and PDF files are stored through the server-side Cloudinary API. Files referenced by a project or website section must be unassigned before deletion.</p>
    {progress > 0 && <div className="upload-progress" role="status"><span style={{ width: `${progress}%` }} />Uploading {progress}%</div>}
    <p className="admin-form-message" role="status" aria-live="polite">{message}</p>
    {media.length ? <div className="media-library-grid">{media.map((item) => <article className="media-library-item" key={item.id}>{item.resourceType === "image" ? <Image src={item.url} alt={item.alt || "Uploaded project media"} width={640} height={420} unoptimized /> : item.resourceType === "video" ? <video className="media-video-preview" src={item.url} muted controls playsInline preload="metadata" aria-label={item.alt || "Uploaded homepage video"} /> : <div className="media-pdf"><span>PDF</span><a href={item.url} target="_blank" rel="noreferrer">Open document</a></div>}<div className="media-library-caption"><div><strong>{item.alt || item.format || "Project media"}</strong><small>{item.format.toUpperCase()} · {new Date(item.createdAt).toLocaleDateString()}</small></div><button className="admin-icon-button" type="button" onClick={() => remove(item)} disabled={pending} aria-label={`Delete ${item.alt || "file"}`}><Trash2 aria-hidden="true" /></button></div></article>)}</div> : <div className="empty-state"><h3 className="font-serif text-3xl">Your media library is empty.</h3><p className="mt-2 text-sm text-muted-foreground">Upload real project photos, floor plans and brochures to get started.</p></div>}
  </section>;
}
