"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Plus, Save, Trash2, Video } from "lucide-react";
import type { ProjectAsset, SiteSettings } from "@/lib/models";

type MediaItem = ProjectAsset & { id: string; createdAt: string };
type ImageField = "homeStoryImage" | "aboutHeroImage" | "aboutStoryImage" | "leadershipPortrait";

const steps = ["Homepage hero", "Section photography", "About page", "Homepage statistics"];

export function SiteContentManager({
  initialSettings,
  media,
  onOpenMedia,
}: {
  initialSettings: SiteSettings;
  media: MediaItem[];
  onOpenMedia: () => void;
}) {
  const [settings, setSettings] = useState(() => ({
    ...initialSettings,
    homeHeroImages: Array.from({ length: 4 }, (_, index) => initialSettings.homeHeroImages?.[index] ?? null),
    homeStats: initialSettings.homeStats ?? [],
  }));
  const [step, setStep] = useState(0);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const images = media.filter((item) => item.resourceType === "image");
  const videos = media.filter((item) => item.resourceType === "video");

  function setHeroImage(index: number, publicId: string) {
    const selected = images.find((asset) => asset.publicId === publicId) ?? null;
    setSettings((current) => ({
      ...current,
      homeHeroImages: current.homeHeroImages.map((asset, itemIndex) => itemIndex === index ? selected : asset),
    }));
  }

  function setSectionImage(field: ImageField, publicId: string) {
    const selected = images.find((asset) => asset.publicId === publicId);
    setSettings((current) => ({ ...current, [field]: selected }));
  }

  function updateStat(index: number, key: "label" | "value" | "suffix", value: string) {
    setSettings((current) => ({
      ...current,
      homeStats: current.homeStats.map((stat, itemIndex) => itemIndex === index
        ? { ...stat, [key]: key === "value" ? Number(value) : value }
        : stat),
    }));
  }

  async function save() {
    if (settings.homeStats.some((stat) => !stat.label.trim()) || settings.coreValues.some((value) => !value.trim())) {
      setMessage("Complete or remove blank statistic and value entries before saving.");
      return;
    }
    setPending(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(settings),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not save website content.");
      setSettings({
        ...result.settings,
        homeHeroImages: Array.from({ length: 4 }, (_, index) => result.settings.homeHeroImages?.[index] ?? null),
        homeStats: result.settings.homeStats ?? [],
      });
      setMessage("Website content saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save website content.");
    } finally {
      setPending(false);
    }
  }

  return <section className="site-content-manager">
    <div className="admin-section-heading">
      <div><p className="admin-kicker font-mono">Public website</p><h2>Site content</h2></div>
      <button type="button" className="admin-button admin-button-secondary" onClick={onOpenMedia}><ImagePlus aria-hidden="true" /> Media library</button>
    </div>
    <p className="admin-help">Choose the media that appears on the public pages. Upload files in the media library first; only add verified company statistics.</p>

    <div className="content-stepper" aria-label="Content editor steps">
      {steps.map((label, index) => <button type="button" key={label} className={`content-step ${step === index ? "is-active" : ""} ${step > index ? "is-complete" : ""}`} aria-current={step === index ? "step" : undefined} onClick={() => setStep(index)}>
        <span>{step > index ? "✓" : String(index + 1).padStart(2, "0")}</span>{label}
      </button>)}
    </div>

    <div className="content-step-panel">
      {step === 0 && <div className="content-step-body">
        <div className="content-step-heading"><div><p className="admin-kicker font-mono">01 / 03</p><h3>Hero video and four photos</h3><p>The video plays once on page load, then the selected photos advance once and stop.</p></div><Video aria-hidden="true" /></div>
        <div className="admin-form-grid">
          <AssetSelect label="Opening hero video (MP4)" assets={videos} value={settings.homeHeroVideo} onChange={(asset) => setSettings((current) => ({ ...current, homeHeroVideo: asset }))} />
          {settings.homeHeroImages.map((asset, index) => <AssetSelect key={index} label={`Hero photo ${index + 1}`} assets={images} value={asset ?? undefined} onChange={(selected) => setHeroImage(index, selected?.publicId ?? "")} />)}
        </div>
        {!videos.length && <p className="admin-notice">Upload an MP4 in the media library to make it available here. The current bundled brand video remains the fallback.</p>}
      </div>}

      {step === 1 && <div className="content-step-body">
        <div className="content-step-heading"><div><p className="admin-kicker font-mono">02 / 03</p><h3>Photography for other pages</h3><p>Project covers and galleries are managed in each project record. These images control the company-page sections.</p></div><ImagePlus aria-hidden="true" /></div>
        <div className="admin-form-grid">
          <AssetSelect label="Homepage company introduction" assets={images} value={settings.homeStoryImage} onChange={(asset) => setSectionImage("homeStoryImage", asset?.publicId ?? "")} />
          <AssetSelect label="About page hero" assets={images} value={settings.aboutHeroImage} onChange={(asset) => setSectionImage("aboutHeroImage", asset?.publicId ?? "")} />
          <AssetSelect label="About page story" assets={images} value={settings.aboutStoryImage} onChange={(asset) => setSectionImage("aboutStoryImage", asset?.publicId ?? "")} />
        </div>
      </div>}

      {step === 2 && <div className="content-step-body">
        <div className="content-step-heading"><div><p className="admin-kicker font-mono">03 / 04</p><h3>About page information</h3><p>Only enter approved company, leadership and values content. Empty sections stay hidden on the public page.</p></div><span className="admin-kicker">Editable content</span></div>
        <div className="admin-form-grid">
          <label className="admin-field admin-field-wide"><span>Company story</span><textarea rows={5} maxLength={3000} value={settings.aboutIntroduction} onChange={(event) => setSettings((current) => ({ ...current, aboutIntroduction: event.target.value }))} /></label>
          <label className="admin-field"><span>Vision</span><textarea rows={4} maxLength={1200} value={settings.aboutVision} onChange={(event) => setSettings((current) => ({ ...current, aboutVision: event.target.value }))} /></label>
          <label className="admin-field"><span>Mission</span><textarea rows={4} maxLength={1200} value={settings.aboutMission} onChange={(event) => setSettings((current) => ({ ...current, aboutMission: event.target.value }))} /></label>
          <label className="admin-field"><span>Leader name</span><input maxLength={100} value={settings.leadershipName} onChange={(event) => setSettings((current) => ({ ...current, leadershipName: event.target.value }))} /></label>
          <label className="admin-field"><span>Leader designation</span><input maxLength={100} value={settings.leadershipTitle} onChange={(event) => setSettings((current) => ({ ...current, leadershipTitle: event.target.value }))} /></label>
          <label className="admin-field admin-field-wide"><span>Leadership message</span><textarea rows={4} maxLength={2000} value={settings.leadershipMessage} onChange={(event) => setSettings((current) => ({ ...current, leadershipMessage: event.target.value }))} /></label>
          <label className="admin-field admin-field-wide"><span>Leadership background</span><textarea rows={4} maxLength={3000} value={settings.leadershipBio} onChange={(event) => setSettings((current) => ({ ...current, leadershipBio: event.target.value }))} /></label>
          <AssetSelect label="Approved leadership portrait" assets={images} value={settings.leadershipPortrait} onChange={(asset) => setSectionImage("leadershipPortrait", asset?.publicId ?? "")} />
          <fieldset className="admin-array-field admin-field-wide"><legend>Core values</legend><div className="admin-array-values">{settings.coreValues.map((value, index) => <div className="admin-array-row" key={`value-${index}`}><input aria-label={`Core value ${index + 1}`} maxLength={120} value={value} onChange={(event) => setSettings((current) => ({ ...current, coreValues: current.coreValues.map((item, itemIndex) => itemIndex === index ? event.target.value : item) }))} /><button type="button" className="admin-icon-button" onClick={() => setSettings((current) => ({ ...current, coreValues: current.coreValues.filter((_, itemIndex) => itemIndex !== index) }))} aria-label={`Remove core value ${index + 1}`}><Trash2 aria-hidden="true" /></button></div>)}</div>{settings.coreValues.length < 8 && <button type="button" className="admin-button admin-button-secondary admin-array-add" onClick={() => setSettings((current) => ({ ...current, coreValues: [...current.coreValues, ""] }))}><Plus aria-hidden="true" /> Add core value</button>}</fieldset>
        </div>
      </div>}

      {step === 3 && <div className="content-step-body">
        <div className="content-step-heading"><div><p className="admin-kicker font-mono">04 / 04</p><h3>Homepage statistics</h3><p>Enter verified values only. Leave this list empty to keep the statistics section hidden.</p></div><span className="admin-kicker">{settings.homeStats.length} / 4</span></div>
        <div className="content-stat-editor">
          {settings.homeStats.map((stat, index) => <div className="content-stat-row" key={`stat-${index}`}>
            <label className="admin-field"><span>Number</span><input type="number" min={0} max={10000000} step={1} value={stat.value} onChange={(event) => updateStat(index, "value", event.target.value)} /></label>
            <label className="admin-field"><span>Label</span><input value={stat.label} maxLength={80} onChange={(event) => updateStat(index, "label", event.target.value)} placeholder="Verified project fact" /></label>
            <label className="admin-field"><span>Suffix (optional)</span><input value={stat.suffix} maxLength={20} onChange={(event) => updateStat(index, "suffix", event.target.value)} placeholder="+ or acres" /></label>
            <button type="button" className="admin-icon-button" onClick={() => setSettings((current) => ({ ...current, homeStats: current.homeStats.filter((_, itemIndex) => itemIndex !== index) }))} aria-label={`Remove statistic ${index + 1}`}><Trash2 aria-hidden="true" /></button>
          </div>)}
          {settings.homeStats.length < 4 && <button type="button" className="admin-button admin-button-secondary content-add-stat" onClick={() => setSettings((current) => ({ ...current, homeStats: [...current.homeStats, { label: "", value: 0, suffix: "" }] }))}><Plus aria-hidden="true" /> Add statistic</button>}
          {!settings.homeStats.length && <p className="admin-help">No homepage statistics are configured yet.</p>}
        </div>
      </div>}

      <div className="content-step-footer">
        <p className="admin-form-message" role="status" aria-live="polite">{message}</p>
        <div className="flex flex-wrap items-center gap-2">
          {step > 0 && <button type="button" className="admin-button admin-button-secondary" onClick={() => setStep((current) => current - 1)}><ArrowLeft aria-hidden="true" /> Previous</button>}
          {step < steps.length - 1 ? <button type="button" className="admin-button admin-button-primary" onClick={() => setStep((current) => current + 1)}>Continue <ArrowRight aria-hidden="true" /></button> : <button type="button" className="admin-button admin-button-primary" disabled={pending} onClick={save}><Save aria-hidden="true" />{pending ? "Saving…" : "Save website content"}</button>}
        </div>
      </div>
    </div>
  </section>;
}

function AssetSelect({
  label,
  assets,
  value,
  onChange,
}: {
  label: string;
  assets: MediaItem[];
  value?: ProjectAsset;
  onChange: (asset?: ProjectAsset) => void;
}) {
  const selectedId = value?.publicId ?? "";
  return <label className="admin-field content-asset-select">
    <span>{label}</span>
    <select value={selectedId} onChange={(event) => onChange(assets.find((asset) => asset.publicId === event.target.value))}>
      <option value="">Not selected</option>
      {assets.map((asset) => <option key={asset.publicId} value={asset.publicId}>{asset.alt || asset.format || asset.publicId}</option>)}
    </select>
    {value?.resourceType === "image" && <Image src={value.url} alt={value.alt || label} width={640} height={360} unoptimized className="content-asset-preview" />}
    {value?.resourceType === "video" && <video className="content-asset-preview" src={value.url} muted controls playsInline preload="metadata" aria-label={value.alt || label} />}
  </label>;
}
