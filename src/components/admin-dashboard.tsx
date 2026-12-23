"use client";

import { upload } from "@vercel/blob/client";
import { useEffect, useState, type FormEvent } from "react";
import {
  siteContentSchema,
  type SiteContent,
} from "@/lib/content-schema";
import { parseAdminUploadResponse } from "@/lib/admin-upload-response";
import { storySlug } from "@/lib/story-slug";

type AdminMode = "loading" | "login" | "dashboard";
type TabName =
  | "Dashboard"
  | "Home"
  | "About"
  | "Programs"
  | "Stories"
  | "Gallery"
  | "Media"
  | "Resources";
type HomeSectionVisibilityKey =
  | "showStats"
  | "showAbout"
  | "showPrograms"
  | "showStories"
  | "showResources"
  | "showContact";

type FieldSpec<T extends object> = {
  key: Extract<keyof T, string>;
  label: string;
  multiline?: boolean;
};
type HomepageCustomSection =
  SiteContent["homepage"]["customSections"][number];
type CustomSectionDraft = Omit<HomepageCustomSection, "id" | "enabled">;

const homeSectionOptions: {
  key: HomeSectionVisibilityKey;
  label: string;
}[] = [
  { key: "showStats", label: "Impact figures" },
  { key: "showAbout", label: "About J-RENO" },
  { key: "showPrograms", label: "Programs" },
  { key: "showStories", label: "Community stories" },
  { key: "showResources", label: "Resources" },
  { key: "showContact", label: "Contact callout" },
];

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong.";
}

function StringListEditor<T extends object>({
  items,
  fields,
  createItem,
  maxItems,
  onChange,
}: {
  items: T[];
  fields: FieldSpec<T>[];
  createItem: () => T;
  maxItems: number;
  onChange: (items: T[]) => void;
}) {
  function updateField(index: number, key: FieldSpec<T>["key"], value: string) {
    onChange(
      items.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [key]: value } : item,
      ),
    );
  }

  return (
    <div className="admin-list">
      {items.map((item, index) => (
        <fieldset className="admin-list-item" key={index}>
          <div className="admin-list-fields">
            {fields.map((field) => {
              const value = String(item[field.key] ?? "");
              return (
                <label className="admin-field" key={field.key}>
                  {field.label}
                  {field.multiline ? (
                    <textarea
                      value={value}
                      onChange={(event) =>
                        updateField(index, field.key, event.target.value)
                      }
                      rows={4}
                    />
                  ) : (
                    <input
                      value={value}
                      onChange={(event) =>
                        updateField(index, field.key, event.target.value)
                      }
                    />
                  )}
                </label>
              );
            })}
          </div>
          <button
            className="button-danger"
            type="button"
            onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}
            aria-label={`Remove item ${index + 1}`}
          >
            Remove
          </button>
        </fieldset>
      ))}
      <button
        className="button-outline"
        type="button"
        disabled={items.length >= maxItems}
        onClick={() => onChange([...items, createItem()])}
      >
        Add item
      </button>
    </div>
  );
}

const uploadExtensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "application/pdf": "pdf",
};

function createUploadPath(file: File) {
  const extension = uploadExtensions[file.type];
  if (!extension) {
    throw new Error(`${file.name} is not a supported image or PDF file.`);
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error(`${file.name} is larger than 15 MB.`);
  }

  const baseName =
    file.name
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) || "jreno-file";
  return `${baseName}-${crypto.randomUUID().slice(0, 8)}.${extension}`;
}

export function AdminDashboard() {
  const [mode, setMode] = useState<AdminMode>("loading");
  const [content, setContent] = useState<SiteContent | null>(null);
  const [activeTab, setActiveTab] = useState<TabName>("Home");
  const [message, setMessage] = useState("");
  const [messageIsError, setMessageIsError] = useState(false);
  const [persistenceConfigured, setPersistenceConfigured] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const [resourceDraft, setResourceDraft] = useState({
    title: "",
    description: "",
    url: "",
  });
  const [resourceFormMessage, setResourceFormMessage] = useState("");
  const [customSectionDraft, setCustomSectionDraft] =
    useState<CustomSectionDraft>({
      eyebrow: "",
      title: "",
      description: "",
      layout: "editorial",
      image: "",
      actionLabel: "",
      actionHref: "",
    });
  const [customSectionMessage, setCustomSectionMessage] = useState("");
  const [galleryPage, setGalleryPage] = useState(1);
  const [mediaPage, setMediaPage] = useState(1);
  const [tableQuery, setTableQuery] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const pageSize = 12;

  async function uploadFiles(
    files: FileList | File[],
    onUploaded?: (url: string, type: string, name: string) => void,
  ) {
    const selectedFiles = Array.from(files);
    if (!selectedFiles.length) {
      return;
    }

    setUploadBusy(true);
    setUploadMessage("");
    try {
      const uploadEntries = selectedFiles.map((file) => ({
        file,
        path: createUploadPath(file),
      }));
      const uploaded: Array<{ url: string; name: string; type: string }> = [];
      for (const { file, path: uploadPath } of uploadEntries) {
        if (process.env.NODE_ENV === "production") {
          const blob = await upload(uploadPath, file, {
            access: "public",
            handleUploadUrl: "/api/admin/upload",
          });
          uploaded.push({
            url: blob.url,
            name: file.name,
            type: file.type,
          });
        } else {
          const form = new FormData();
          form.append("files", file);
          const response = await fetch("/api/admin/upload", {
            method: "POST",
            body: form,
          });
          const result = await parseAdminUploadResponse(response);
          if (!response.ok || !result.uploaded) {
            throw new Error(result.error ?? "Unable to upload files.");
          }
          uploaded.push(...result.uploaded);
        }
      }

      if (onUploaded) {
        uploaded.forEach((item) =>
          onUploaded(item.url, item.type, item.name),
        );
      } else if (content) {
        const additions = uploaded
          .filter((item) => item.type.startsWith("image/"))
          .map((item) => ({
            image: item.url,
            caption: item.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
          }));
        if (additions.length) {
          updateContent("gallery", [...content.gallery, ...additions].slice(0, 40));
          setGalleryPage(1);
          setMediaPage(1);
        }
      }
      setUploadMessage(
        `${uploaded.length} file${uploaded.length === 1 ? "" : "s"} uploaded.`,
      );
    } catch (error) {
      setUploadMessage(getErrorMessage(error));
    } finally {
      setUploadBusy(false);
    }
  }

  function addResource(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!content || content.resources.length >= 30) {
      return;
    }

    const resource = {
      title: resourceDraft.title.trim(),
      description: resourceDraft.description.trim(),
      url: resourceDraft.url.trim(),
    };
    if (!resource.title || !resource.description || !resource.url) {
      setResourceFormMessage("Enter a title, description, and file path.");
      return;
    }

    updateContent("resources", [...content.resources, resource]);
    setResourceDraft({ title: "", description: "", url: "" });
    setResourceFormMessage("Resource added. Save changes to publish it.");
  }

  function updateResourceDraft(
    field: keyof typeof resourceDraft,
    value: string,
  ) {
    setResourceDraft((current) => ({ ...current, [field]: value }));
    setResourceFormMessage("");
  }

  function moveItem<T>(items: T[], index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= items.length) {
      return items;
    }
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    return next;
  }

  async function copyPublicLink(path: string) {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${path}`);
      setMessage("Link copied to your clipboard.");
      setMessageIsError(false);
    } catch {
      setMessage("Unable to copy the link.");
      setMessageIsError(true);
    }
  }

  async function loadContent() {
    const response = await fetch("/api/admin/content", { cache: "no-store" });
    const result = (await response.json()) as {
      content?: unknown;
      error?: string;
      persistenceConfigured?: boolean;
    };

    if (!response.ok) {
      throw new Error(result.error ?? "Unable to load website content.");
    }

    const parsed = siteContentSchema.safeParse(result.content);
    if (!parsed.success) {
      throw new Error("The stored website content is invalid.");
    }

    setContent(parsed.data);
    setPersistenceConfigured(result.persistenceConfigured === true);
  }

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 5000);
        let response: Response;
        try {
          response = await fetch("/api/admin/session", {
            cache: "no-store",
            signal: controller.signal,
          });
        } finally {
          window.clearTimeout(timeout);
        }
        const result = (await response.json()) as {
          configured?: boolean;
          authenticated?: boolean;
          error?: string;
        };

        if (!active) {
          return;
        }

        if (response.status === 503) {
          setMessage(result.error ?? "Admin access is not configured.");
          setMessageIsError(true);
          setMode("login");
          return;
        }

        if (!result.authenticated) {
          if (result.configured === false) {
            setMessage(
              "Admin access is disabled until ADMIN_EMAIL, ADMIN_PASSWORD, and ADMIN_SESSION_SECRET are configured.",
            );
            setMessageIsError(true);
          }
          setMode("login");
          return;
        }

        await loadContent();
        if (active) {
          setMode("dashboard");
        }
      } catch (error) {
        if (active) {
          setMessage(getErrorMessage(error));
          setMessageIsError(true);
          setMode("login");
        }
      }
    }

    void initialize();
    return () => {
      active = false;
    };
  }, []);

  function updateContent<K extends keyof SiteContent>(
    key: K,
    value: SiteContent[K],
  ) {
    setContent((current) => (current ? { ...current, [key]: value } : current));
  }

  function updateBrand(key: keyof SiteContent["brand"], value: string) {
    if (content) {
      updateContent("brand", { ...content.brand, [key]: value });
    }
  }

  function updateHero(key: keyof SiteContent["hero"], value: string) {
    if (content) {
      updateContent("hero", { ...content.hero, [key]: value });
    }
  }

  function updateAbout(key: keyof SiteContent["about"], value: string) {
    if (content) {
      updateContent("about", { ...content.about, [key]: value });
    }
  }

  function updateHomepage<K extends keyof SiteContent["homepage"]>(
    key: K,
    value: SiteContent["homepage"][K],
  ) {
    setContent((current) =>
      current
        ? {
            ...current,
            homepage: { ...current.homepage, [key]: value },
          }
        : current,
    );
  }

  function updateCustomHomepageSection(
    index: number,
    updates: Partial<HomepageCustomSection>,
  ) {
    if (!content) {
      return;
    }

    updateHomepage(
      "customSections",
      content.homepage.customSections.map((section, sectionIndex) =>
        sectionIndex === index ? { ...section, ...updates } : section,
      ),
    );
  }

  function updateCustomSectionDraft(
    field: keyof CustomSectionDraft,
    value: string,
  ) {
    setCustomSectionDraft((current) => ({ ...current, [field]: value }));
    setCustomSectionMessage("");
  }

  function addCustomHomepageSection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!content || content.homepage.customSections.length >= 12) {
      return;
    }

    const section: HomepageCustomSection = {
      ...customSectionDraft,
      eyebrow: customSectionDraft.eyebrow.trim(),
      title: customSectionDraft.title.trim(),
      description: customSectionDraft.description.trim(),
      image: customSectionDraft.image.trim(),
      actionLabel: customSectionDraft.actionLabel.trim(),
      actionHref: customSectionDraft.actionHref.trim(),
      id: crypto.randomUUID(),
      enabled: true,
    };

    if (!section.title || !section.description) {
      setCustomSectionMessage("Enter a title and description for the section.");
      return;
    }
    if (Boolean(section.actionLabel) !== Boolean(section.actionHref)) {
      setCustomSectionMessage(
        "Fill in both the call-to-action label and destination, or leave both blank.",
      );
      return;
    }

    updateHomepage("customSections", [
      ...content.homepage.customSections,
      section,
    ]);
    setCustomSectionDraft({
      eyebrow: "",
      title: "",
      description: "",
      layout: "editorial",
      image: "",
      actionLabel: "",
      actionHref: "",
    });
    setCustomSectionMessage("Section added. Save changes to publish it.");
  }

  function updateArticle(key: keyof SiteContent["article"], value: string) {
    if (content) {
      updateContent("article", { ...content.article, [key]: value });
    }
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setMessageIsError(false);

    const formData = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.get("email"),
          password: formData.get("password"),
        }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(result.error ?? "Unable to sign in.");
      }

      await loadContent();
      setMode("dashboard");
    } catch (error) {
      setMessage(getErrorMessage(error));
      setMessageIsError(true);
    } finally {
      setBusy(false);
    }
  }

  async function handleSave() {
    if (!content) {
      return;
    }

    const parsed = siteContentSchema.safeParse(content);
    if (!parsed.success) {
      setMessage(parsed.error.issues[0]?.message ?? "Check the content fields.");
      setMessageIsError(true);
      return;
    }

    setBusy(true);
    setMessage("");
    setMessageIsError(false);
    try {
      const response = await fetch("/api/admin/content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(result.error ?? "Unable to save website content.");
      }
      setMessage("Your changes have been saved.");
    } catch (error) {
      setMessage(getErrorMessage(error));
      setMessageIsError(true);
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    setBusy(true);
    try {
      const response = await fetch("/api/admin/logout", { method: "POST" });
      if (!response.ok) {
        throw new Error("Unable to sign out.");
      }
      setContent(null);
      setMode("login");
      setMessage("You have been signed out.");
      setMessageIsError(false);
    } catch (error) {
      setMessage(getErrorMessage(error));
      setMessageIsError(true);
    } finally {
      setBusy(false);
    }
  }

  if (mode === "loading") {
    return (
      <main className="admin-page">
        <div className="admin-wrap" role="status">Loading admin…</div>
      </main>
    );
  }

  if (mode === "login") {
    return (
      <main className="admin-page">
        <div className="admin-wrap">
          <a className="admin-back" href="/">← Back to the public website</a>
          <section className="admin-panel">
            <p className="eyebrow">J-RENO content studio</p>
            <h1>Welcome back.</h1>
            <p className="admin-help">
              Sign in to manage the public website.
            </p>
            {message && (
              <p className={`admin-message${messageIsError ? " error" : ""}`} role="status">
                {message}
              </p>
            )}
            <form className="admin-form" onSubmit={handleLogin}>
              <label className="admin-field">
                Admin email
                <input name="email" type="email" autoComplete="username" required />
              </label>
              <label className="admin-field">
                Password
                <input
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                />
              </label>
              <button className="button button-dark" type="submit" disabled={busy}>
                {busy ? "Signing in…" : "Sign in"}
              </button>
            </form>
          </section>
        </div>
      </main>
    );
  }

  if (!content) {
    return null;
  }

  return (
    <main className="admin-page">
      <div className="admin-shell">
        <aside className="admin-sidebar">
          <div className="admin-sidebar-brand">
            <img src="/upload/img%20(110).jpeg" alt="" />
            <div>
              <strong>J-RENO</strong>
              <span>Content studio</span>
            </div>
          </div>
          <nav className="admin-sidebar-nav" role="tablist" aria-label="Content sections">
            <p className="admin-sidebar-label">Website content</p>
            {(["Dashboard", "Home", "About", "Programs", "Stories", "Gallery", "Media", "Resources"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeTab === tab}
                onClick={() => setActiveTab(tab)}
              >
                <span className="admin-nav-icon" aria-hidden="true">
                  {tab === "Dashboard" ? "◆" : tab === "Home" ? "⌂" : tab === "About" ? "i" : tab === "Programs" ? "≡" : tab === "Stories" ? "N" : tab === "Gallery" ? "▦" : tab === "Media" ? "□" : "R"}
                </span>
                <span>{tab}</span>
              </button>
            ))}
          </nav>
          <div className="admin-sidebar-account">
            <a href="/" target="_blank" rel="noopener noreferrer">View website ↗</a>
            <button type="button" onClick={handleLogout} disabled={busy}>
              {busy ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </aside>

        <section className="admin-workspace">
          <div className="admin-topbar">
            <div>
              <p className="eyebrow">J-RENO content studio</p>
              <h1>Manage your website</h1>
              <p>Edit the public content and save it to TiDB Cloud.</p>
            </div>
          </div>

          {!persistenceConfigured && (
            <p className="admin-message error" role="status">
              TiDB is not connected yet. You can preview the editor, but saving is
              disabled until the TiDB environment variables are configured.
            </p>
          )}
          {message && (
            <p className={`admin-message${messageIsError ? " error" : ""}`} role="status">
              {message}
            </p>
          )}

          <section className="admin-panel">

          {activeTab === "Dashboard" && content && (
            <div className="admin-dashboard-view">
              <div className="admin-dashboard-heading">
                <div>
                  <p className="eyebrow">At a glance</p>
                  <h2>Website overview</h2>
                </div>
                <a className="button button-dark" href="/" target="_blank" rel="noopener noreferrer">
                  Preview website <span aria-hidden="true">↗</span>
                </a>
              </div>
              <div className="admin-stat-grid">
                <button type="button" onClick={() => setActiveTab("Stories")}>
                  <strong>{content.stories.length}</strong>
                  <span>Community stories</span>
                </button>
                <button type="button" onClick={() => setActiveTab("Gallery")}>
                  <strong>{content.gallery.length}</strong>
                  <span>Gallery images</span>
                </button>
                <button type="button" onClick={() => setActiveTab("Programs")}>
                  <strong>{content.programs.length}</strong>
                  <span>Programs</span>
                </button>
                <button type="button" onClick={() => setActiveTab("Resources")}>
                  <strong>{content.resources.length}</strong>
                  <span>Resources</span>
                </button>
              </div>
              <div className="admin-quick-grid">
                <section>
                  <p className="eyebrow">Create</p>
                  <h3>Add new content</h3>
                  <div className="admin-quick-actions">
                    <button type="button" onClick={() => setActiveTab("Stories")}>+ Community story</button>
                    <button type="button" onClick={() => setActiveTab("Gallery")}>+ Gallery image</button>
                    <button type="button" onClick={() => setActiveTab("Programs")}>+ Program</button>
                  </div>
                </section>
                <section>
                  <p className="eyebrow">Publishing</p>
                  <h3>Content status</h3>
                  <p className="admin-help">
                    {persistenceConfigured
                      ? "Saving publishes the updated content to the connected TiDB Cloud database."
                      : "TiDB Cloud is not connected. Saving is unavailable until it is configured."}
                  </p>
                </section>
              </div>
            </div>
          )}

          {activeTab === "Home" && (
            <div className="admin-form">
              <h2>Brand and homepage</h2>
              <label className="admin-field">
                Organization name
                <input value={content.brand.name} onChange={(event) => updateBrand("name", event.target.value)} />
              </label>
              <label className="admin-field">
                Short name
                <input value={content.brand.acronym} onChange={(event) => updateBrand("acronym", event.target.value)} />
              </label>
              <label className="admin-field">
                Hero eyebrow
                <input value={content.hero.eyebrow} onChange={(event) => updateHero("eyebrow", event.target.value)} />
              </label>
              <label className="admin-field">
                Hero headline
                <input value={content.hero.title} onChange={(event) => updateHero("title", event.target.value)} />
              </label>
              <label className="admin-field">
                Hero description
                <textarea value={content.hero.description} onChange={(event) => updateHero("description", event.target.value)} />
              </label>
              <label className="admin-field">
                Hero button label
                <input value={content.hero.actionLabel} onChange={(event) => updateHero("actionLabel", event.target.value)} />
              </label>
              <label className="admin-field">
                Hero button destination
                <input value={content.hero.actionHref} onChange={(event) => updateHero("actionHref", event.target.value)} />
              </label>
              <label className="admin-field">
                Hero image path or HTTPS URL
                <input value={content.hero.image} onChange={(event) => updateHero("image", event.target.value)} />
                <label className="admin-inline-upload">
                  <input
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    type="file"
                    onChange={(event) => {
                      if (event.target.files) {
                        void uploadFiles(event.target.files, (url) => updateHero("image", url));
                      }
                    }}
                  />
                  Upload hero image
                </label>
              </label>
              <label className="admin-field">
                About heading
                <input value={content.about.title} onChange={(event) => updateAbout("title", event.target.value)} />
              </label>
              <label className="admin-field">
                About text
                <textarea value={content.about.body} onChange={(event) => updateAbout("body", event.target.value)} />
              </label>
              <label className="admin-field">
                Vision
                <textarea value={content.about.vision} onChange={(event) => updateAbout("vision", event.target.value)} />
              </label>
              <label className="admin-field">
                About image path or HTTPS URL
                <input value={content.about.image} onChange={(event) => updateAbout("image", event.target.value)} />
                <label className="admin-inline-upload">
                  <input
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    type="file"
                    onChange={(event) => {
                      if (event.target.files) {
                        void uploadFiles(event.target.files, (url) => updateAbout("image", url));
                      }
                    }}
                  />
                  Upload about image
                </label>
              </label>
              <h2>Impact figures</h2>
              <StringListEditor
                items={content.stats}
                fields={[
                  { key: "value", label: "Value" },
                  { key: "label", label: "Label" },
                ]}
                createItem={() => ({ value: "0", label: "New impact measure" })}
                maxItems={8}
                onChange={(items) => updateContent("stats", items)}
              />
              <section className="admin-content-section" aria-labelledby="homepage-sections-title">
                <div>
                  <p className="eyebrow">Homepage layout</p>
                  <h2 id="homepage-sections-title">Choose what appears on the homepage</h2>
                  <p className="admin-help">
                    Hide a section without deleting its content. Your choice is saved with the rest of the site content.
                  </p>
                </div>
                <div className="admin-toggle-grid">
                  {homeSectionOptions.map(({ key, label }) => (
                    <label className="admin-toggle" key={key}>
                      <input
                        type="checkbox"
                        checked={content.homepage[key]}
                        onChange={(event) => updateHomepage(key, event.target.checked)}
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </section>
              <section className="admin-content-section" aria-labelledby="homepage-copy-title">
                <div>
                  <p className="eyebrow">Homepage storytelling</p>
                  <h2 id="homepage-copy-title">Section headings and calls to action</h2>
                </div>
                <div className="admin-field-grid">
                  <label className="admin-field">
                    Programs label
                    <input value={content.homepage.programsEyebrow} onChange={(event) => updateHomepage("programsEyebrow", event.target.value)} />
                  </label>
                  <label className="admin-field">
                    Programs heading
                    <input value={content.homepage.programsTitle} onChange={(event) => updateHomepage("programsTitle", event.target.value)} />
                  </label>
                  <label className="admin-field">
                    Stories label
                    <input value={content.homepage.storiesEyebrow} onChange={(event) => updateHomepage("storiesEyebrow", event.target.value)} />
                  </label>
                  <label className="admin-field">
                    Stories heading
                    <input value={content.homepage.storiesTitle} onChange={(event) => updateHomepage("storiesTitle", event.target.value)} />
                  </label>
                  <label className="admin-field">
                    Resources label
                    <input value={content.homepage.resourcesEyebrow} onChange={(event) => updateHomepage("resourcesEyebrow", event.target.value)} />
                  </label>
                  <label className="admin-field">
                    Resources heading
                    <input value={content.homepage.resourcesTitle} onChange={(event) => updateHomepage("resourcesTitle", event.target.value)} />
                  </label>
                  <label className="admin-field admin-field-full">
                    Resources description
                    <textarea value={content.homepage.resourcesDescription} onChange={(event) => updateHomepage("resourcesDescription", event.target.value)} />
                  </label>
                  <label className="admin-field">
                    Contact label
                    <input value={content.homepage.contactEyebrow} onChange={(event) => updateHomepage("contactEyebrow", event.target.value)} />
                  </label>
                  <label className="admin-field">
                    Contact heading
                    <input value={content.homepage.contactTitle} onChange={(event) => updateHomepage("contactTitle", event.target.value)} />
                  </label>
                  <label className="admin-field">
                    Contact button
                    <input value={content.homepage.contactActionLabel} onChange={(event) => updateHomepage("contactActionLabel", event.target.value)} />
                  </label>
                </div>
              </section>
              <section className="admin-content-section" aria-labelledby="custom-home-sections-title">
                <div className="admin-home-sections-heading">
                  <div>
                    <p className="eyebrow">Flexible homepage content</p>
                    <h2 id="custom-home-sections-title">Custom homepage sections</h2>
                    <p className="admin-help">
                      Add sections between Resources and Contact. Choose an editorial,
                      image feature, or spotlight layout to keep the page on-brand.
                    </p>
                  </div>
                  <span>{content.homepage.customSections.length}/12 sections</span>
                </div>

                <form
                  className="admin-custom-section-create"
                  onSubmit={addCustomHomepageSection}
                >
                  <h3>Create a section</h3>
                  <div className="admin-field-grid">
                    <label className="admin-field">
                      Small label
                      <input
                        maxLength={80}
                        value={customSectionDraft.eyebrow}
                        onChange={(event) =>
                          updateCustomSectionDraft("eyebrow", event.target.value)
                        }
                        placeholder="Optional eyebrow"
                      />
                    </label>
                    <label className="admin-field">
                      Section style
                      <select
                        value={customSectionDraft.layout}
                        onChange={(event) => {
                          const layout = event.target.value;
                          if (
                            layout === "editorial" ||
                            layout === "feature" ||
                            layout === "spotlight"
                          ) {
                            updateCustomSectionDraft("layout", layout);
                          }
                        }}
                      >
                        <option value="editorial">Editorial</option>
                        <option value="feature">Image feature</option>
                        <option value="spotlight">Spotlight</option>
                      </select>
                    </label>
                    <label className="admin-field admin-field-full">
                      Section title
                      <input
                        required
                        maxLength={180}
                        value={customSectionDraft.title}
                        onChange={(event) =>
                          updateCustomSectionDraft("title", event.target.value)
                        }
                        placeholder="A clear, engaging heading"
                      />
                    </label>
                    <label className="admin-field admin-field-full">
                      Section text
                      <textarea
                        required
                        maxLength={1600}
                        rows={6}
                        value={customSectionDraft.description}
                        onChange={(event) =>
                          updateCustomSectionDraft("description", event.target.value)
                        }
                        placeholder="Write the content for this section."
                      />
                    </label>
                    <label className="admin-field admin-field-full">
                      Image path or HTTPS URL
                      <input
                        value={customSectionDraft.image}
                        onChange={(event) =>
                          updateCustomSectionDraft("image", event.target.value)
                        }
                        placeholder="Optional image"
                      />
                    </label>
                    <label className="admin-field">
                      Button label
                      <input
                        maxLength={50}
                        value={customSectionDraft.actionLabel}
                        onChange={(event) =>
                          updateCustomSectionDraft("actionLabel", event.target.value)
                        }
                        placeholder="Optional"
                      />
                    </label>
                    <label className="admin-field">
                      Button destination
                      <input
                        value={customSectionDraft.actionHref}
                        onChange={(event) =>
                          updateCustomSectionDraft("actionHref", event.target.value)
                        }
                        placeholder="/programs or https://..."
                      />
                    </label>
                  </div>
                  {customSectionDraft.image && (
                    <img
                      className="admin-home-section-preview"
                      src={customSectionDraft.image}
                      alt="Preview for the new homepage section"
                    />
                  )}
                  <label className={`admin-upload-zone admin-home-section-upload${uploadBusy ? " is-uploading" : ""}`}>
                    <input
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      disabled={uploadBusy || content.homepage.customSections.length >= 12}
                      type="file"
                      onChange={(event) => {
                        const files = event.currentTarget.files;
                        if (files?.length) {
                          void uploadFiles(files, (url, type) => {
                            if (type.startsWith("image/")) {
                              updateCustomSectionDraft("image", url);
                            } else {
                              setCustomSectionMessage("Choose an image file for this section.");
                            }
                          });
                        }
                        event.currentTarget.value = "";
                      }}
                    />
                    <span className="admin-upload-icon" aria-hidden="true">＋</span>
                    <strong>{uploadBusy ? "Uploading image…" : "Upload a section image"}</strong>
                    <span>Optional · JPG, PNG, WebP, or GIF</span>
                  </label>
                  {uploadMessage && (
                    <p className="admin-upload-message" role="status">{uploadMessage}</p>
                  )}
                  {customSectionMessage && (
                    <p className="admin-upload-message" role="status">
                      {customSectionMessage}
                    </p>
                  )}
                  <button
                    className="button button-dark"
                    type="submit"
                    disabled={uploadBusy || content.homepage.customSections.length >= 12}
                  >
                    Add section
                  </button>
                </form>

                {content.homepage.customSections.map((section, index) => (
                  <article className="admin-home-section-card" key={section.id}>
                    <div className="admin-home-section-card-heading">
                      <div>
                        <p className="eyebrow">Custom section {index + 1}</p>
                        <h3>{section.title}</h3>
                      </div>
                      <div className="admin-home-section-controls">
                        <label className="admin-toggle">
                          <input
                            type="checkbox"
                            checked={section.enabled}
                            aria-label={`Show ${section.title} on the homepage`}
                            onChange={(event) =>
                              updateCustomHomepageSection(index, {
                                enabled: event.target.checked,
                              })
                            }
                          />
                          <span>Visible</span>
                        </label>
                        <button
                          className="button-outline"
                          type="button"
                          disabled={index === 0}
                          onClick={() =>
                            updateHomepage(
                              "customSections",
                              moveItem(content.homepage.customSections, index, -1),
                            )
                          }
                        >
                          Move up
                        </button>
                        <button
                          className="button-outline"
                          type="button"
                          disabled={index === content.homepage.customSections.length - 1}
                          onClick={() =>
                            updateHomepage(
                              "customSections",
                              moveItem(content.homepage.customSections, index, 1),
                            )
                          }
                        >
                          Move down
                        </button>
                        <button
                          className="button-danger"
                          type="button"
                          onClick={() =>
                            updateHomepage(
                              "customSections",
                              content.homepage.customSections.filter(
                                (_, sectionIndex) => sectionIndex !== index,
                              ),
                            )
                          }
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                    <div className="admin-field-grid">
                      <label className="admin-field">
                        Small label
                        <input
                          maxLength={80}
                          value={section.eyebrow}
                          onChange={(event) =>
                            updateCustomHomepageSection(index, {
                              eyebrow: event.target.value,
                            })
                          }
                        />
                      </label>
                      <label className="admin-field">
                        Section style
                        <select
                          value={section.layout}
                          onChange={(event) => {
                            const layout = event.target.value;
                            if (
                              layout === "editorial" ||
                              layout === "feature" ||
                              layout === "spotlight"
                            ) {
                              updateCustomHomepageSection(index, { layout });
                            }
                          }}
                        >
                          <option value="editorial">Editorial</option>
                          <option value="feature">Image feature</option>
                          <option value="spotlight">Spotlight</option>
                        </select>
                      </label>
                      <label className="admin-field admin-field-full">
                        Section title
                        <input
                          required
                          maxLength={180}
                          value={section.title}
                          onChange={(event) =>
                            updateCustomHomepageSection(index, {
                              title: event.target.value,
                            })
                          }
                        />
                      </label>
                      <label className="admin-field admin-field-full">
                        Section text
                        <textarea
                          required
                          maxLength={1600}
                          rows={6}
                          value={section.description}
                          onChange={(event) =>
                            updateCustomHomepageSection(index, {
                              description: event.target.value,
                            })
                          }
                        />
                      </label>
                      <label className="admin-field admin-field-full">
                        Image path or HTTPS URL
                        <input
                          value={section.image}
                          onChange={(event) =>
                            updateCustomHomepageSection(index, {
                              image: event.target.value,
                            })
                          }
                        />
                      </label>
                      <label className="admin-field">
                        Button label
                        <input
                          maxLength={50}
                          value={section.actionLabel}
                          onChange={(event) =>
                            updateCustomHomepageSection(index, {
                              actionLabel: event.target.value,
                            })
                          }
                        />
                      </label>
                      <label className="admin-field">
                        Button destination
                        <input
                          value={section.actionHref}
                          onChange={(event) =>
                            updateCustomHomepageSection(index, {
                              actionHref: event.target.value,
                            })
                          }
                        />
                      </label>
                    </div>
                    {section.image && (
                      <img
                        className="admin-home-section-preview"
                        src={section.image}
                        alt={`Preview for ${section.title}`}
                      />
                    )}
                    <label className={`admin-upload-zone admin-home-section-upload${uploadBusy ? " is-uploading" : ""}`}>
                      <input
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        disabled={uploadBusy}
                        type="file"
                        onChange={(event) => {
                          const files = event.currentTarget.files;
                          if (files?.length) {
                            void uploadFiles(files, (url, type) => {
                              if (type.startsWith("image/")) {
                                updateCustomHomepageSection(index, { image: url });
                              }
                            });
                          }
                          event.currentTarget.value = "";
                        }}
                      />
                      <span className="admin-upload-icon" aria-hidden="true">＋</span>
                      <strong>{uploadBusy ? "Uploading image…" : "Replace section image"}</strong>
                      <span>JPG, PNG, WebP, or GIF</span>
                    </label>
                  </article>
                ))}
              </section>
              <section className="admin-content-section" aria-labelledby="contact-details-title">
                <div>
                  <p className="eyebrow">Organization details</p>
                  <h2 id="contact-details-title">Contact information</h2>
                </div>
                <div className="admin-field-grid">
                  <label className="admin-field admin-field-full">
                    Mailing address
                    <input
                      value={content.contact.address}
                      onChange={(event) =>
                        updateContent("contact", {
                          ...content.contact,
                          address: event.target.value,
                        })
                      }
                    />
                  </label>
                  <label className="admin-field">
                    Phone
                    <input
                      value={content.contact.phone}
                      onChange={(event) =>
                        updateContent("contact", {
                          ...content.contact,
                          phone: event.target.value,
                        })
                      }
                    />
                  </label>
                  <label className="admin-field">
                    Public email
                    <input
                      type="email"
                      value={content.contact.email}
                      onChange={(event) =>
                        updateContent("contact", {
                          ...content.contact,
                          email: event.target.value,
                        })
                      }
                    />
                  </label>
                  <label className="admin-field">
                    Website label
                    <input
                      value={content.contact.website}
                      onChange={(event) =>
                        updateContent("contact", {
                          ...content.contact,
                          website: event.target.value,
                        })
                      }
                    />
                  </label>
                </div>
              </section>
            </div>
          )}

          {activeTab === "About" && (
            <div className="admin-form">
              <h2>Objectives</h2>
              <StringListEditor
                items={content.objectives}
                fields={[
                  { key: "title", label: "Objective" },
                  { key: "description", label: "Description", multiline: true },
                ]}
                createItem={() => ({ title: "New objective", description: "Describe this objective." })}
                maxItems={12}
                onChange={(items) => updateContent("objectives", items)}
              />
              <h2>Achievements</h2>
              <StringListEditor
                items={content.achievements}
                fields={[{ key: "description", label: "Achievement", multiline: true }]}
                createItem={() => ({ description: "Add a verified achievement." })}
                maxItems={12}
                onChange={(items) => updateContent("achievements", items)}
              />
            </div>
          )}

          {activeTab === "Programs" && (
            <div className="admin-form">
              <div className="admin-table-heading">
                <div>
                  <p className="eyebrow">Programs</p>
                  <h2>Manage programs</h2>
                </div>
                <button
                  className="button button-dark"
                  type="button"
                  disabled={content.programs.length >= 12}
                  onClick={() =>
                    updateContent("programs", [
                      ...content.programs,
                      { title: "New program", description: "Describe this program.", image: "/upload/img%20(69).jpeg" },
                    ])
                  }
                >
                  + Add program
                </button>
              </div>
              <div className="admin-table-tools">
                <input
                  aria-label="Search programs"
                  placeholder="Search programs..."
                  value={tableQuery}
                  onChange={(event) => setTableQuery(event.target.value)}
                />
                <span>{content.programs.length} items</span>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Program</th>
                      <th>Description</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {content.programs
                      .filter((item) => `${item.title} ${item.description}`.toLowerCase().includes(tableQuery.toLowerCase()))
                      .map((program) => {
                        const index = content.programs.indexOf(program);
                        return (
                          <tr key={`${program.title}-${index}`}>
                            <td>
                              <div className="admin-table-item">
                                <img src={program.image} alt="" />
                                <strong>{program.title}</strong>
                              </div>
                            </td>
                            <td>
                              <p className="admin-table-description">{program.description}</p>
                            </td>
                            <td><span className="admin-status">Published</span></td>
                            <td>
                              <div className="admin-row-actions">
                                <button type="button" onClick={() => { setEditingIndex(index); setTableQuery(""); }} title="Edit">Edit</button>
                                <a href="/programs" target="_blank" rel="noopener noreferrer">View</a>
                                <button type="button" onClick={() => copyPublicLink("/programs")}>Copy link</button>
                                <button type="button" onClick={() => updateContent("programs", [...content.programs, { ...program }])}>Duplicate</button>
                                <button type="button" disabled={index === 0} onClick={() => updateContent("programs", moveItem(content.programs, index, -1))}>Move up</button>
                                <button type="button" disabled={index === content.programs.length - 1} onClick={() => updateContent("programs", moveItem(content.programs, index, 1))}>Move down</button>
                                <button className="danger" type="button" onClick={() => updateContent("programs", content.programs.filter((_, itemIndex) => itemIndex !== index))}>Delete</button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "Stories" && (
            <div className="admin-form">
              <div className="admin-table-heading">
                <div>
                  <p className="eyebrow">Stories</p>
                  <h2>Manage impact stories</h2>
                </div>
                <button
                  className="button button-dark"
                  type="button"
                  disabled={content.stories.length >= 12}
                  onClick={() =>
                    updateContent("stories", [
                      ...content.stories,
                      { title: "New community story", description: "Add a short, verified story.", image: "/upload/img%20(77).jpeg" },
                    ])
                  }
                >
                  + Add story
                </button>
              </div>
              <div className="admin-table-tools">
                <input
                  aria-label="Search stories"
                  placeholder="Search stories..."
                  value={tableQuery}
                  onChange={(event) => setTableQuery(event.target.value)}
                />
                <span>{content.stories.length} items</span>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Story</th>
                      <th>Summary</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {content.stories
                      .filter((item) => `${item.title} ${item.description}`.toLowerCase().includes(tableQuery.toLowerCase()))
                      .map((story) => {
                        const index = content.stories.indexOf(story);
                        const path = `/stories/${storySlug(story.title)}`;
                        return (
                          <tr key={`${story.title}-${index}`}>
                            <td>
                              <div className="admin-table-item">
                                <img src={story.image} alt="" />
                                <strong>{story.title}</strong>
                              </div>
                            </td>
                            <td>
                              <p className="admin-table-description">{story.description}</p>
                            </td>
                            <td><span className="admin-status">Published</span></td>
                            <td>
                              <div className="admin-row-actions">
                                <button type="button" onClick={() => { setEditingIndex(index); setTableQuery(""); }} title="Edit">Edit</button>
                                <a href={path} target="_blank" rel="noopener noreferrer">View</a>
                                <button type="button" onClick={() => copyPublicLink(path)}>Copy link</button>
                                <button type="button" onClick={() => updateContent("stories", [...content.stories, { ...story }])}>Duplicate</button>
                                <button type="button" disabled={index === 0} onClick={() => updateContent("stories", moveItem(content.stories, index, -1))}>Move up</button>
                                <button type="button" disabled={index === content.stories.length - 1} onClick={() => updateContent("stories", moveItem(content.stories, index, 1))}>Move down</button>
                                <button className="danger" type="button" onClick={() => updateContent("stories", content.stories.filter((_, itemIndex) => itemIndex !== index))}>Delete</button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
              <label className="admin-field">
                Featured article title
                <input value={content.article.title} onChange={(event) => updateArticle("title", event.target.value)} />
              </label>
              <label className="admin-field">
                Article category
                <input value={content.article.category} onChange={(event) => updateArticle("category", event.target.value)} />
              </label>
              <label className="admin-field">
                Article excerpt
                <textarea value={content.article.excerpt} onChange={(event) => updateArticle("excerpt", event.target.value)} />
              </label>
              <label className="admin-field">
                Article body (separate paragraphs with a blank line)
                <textarea rows={12} value={content.article.body} onChange={(event) => updateArticle("body", event.target.value)} />
              </label>
              <label className="admin-field">
                Author
                <input value={content.article.author} onChange={(event) => updateArticle("author", event.target.value)} />
              </label>
            </div>
          )}

          {activeTab === "Gallery" && (
            <div className="admin-form">
              <h2>Gallery images</h2>
              <label
                className={`admin-upload-zone${uploadBusy ? " is-uploading" : ""}`}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  void uploadFiles(event.dataTransfer.files);
                }}
              >
                <input
                  accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
                  disabled={uploadBusy}
                  multiple
                  type="file"
                  onChange={(event) => {
                    if (event.target.files) {
                      void uploadFiles(event.target.files);
                    }
                  }}
                />
                <span className="admin-upload-icon" aria-hidden="true">＋</span>
                <strong>{uploadBusy ? "Uploading…" : "Upload from your device"}</strong>
                <span>Drag images here or choose JPG, PNG, WebP, GIF, or PDF</span>
              </label>
              {uploadMessage && (
                <p className="admin-upload-message" role="status">{uploadMessage}</p>
              )}
              <div className="admin-table-tools">
                <input
                  aria-label="Search gallery"
                  placeholder="Search captions..."
                  value={tableQuery}
                  onChange={(event) => setTableQuery(event.target.value)}
                />
                <span>{content.gallery.length} images</span>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Image</th>
                      <th>Caption</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {content.gallery
                      .filter((item) => item.caption.toLowerCase().includes(tableQuery.toLowerCase()))
                      .slice((galleryPage - 1) * pageSize, galleryPage * pageSize)
                      .map((item) => {
                        const index = content.gallery.indexOf(item);
                        return (
                          <tr key={`${item.image}-${index}`}>
                            <td>
                              <div className="admin-table-item">
                                <img src={item.image} alt="" />
                                <code>{item.image}</code>
                              </div>
                            </td>
                            <td>
                              <strong>{item.caption}</strong>
                            </td>
                            <td><span className="admin-status">Published</span></td>
                            <td>
                              <div className="admin-row-actions">
                                <button type="button" onClick={() => setEditingIndex(index)} title="Edit">Edit</button>
                                <a href="/gallery" target="_blank" rel="noopener noreferrer">View</a>
                                <button type="button" onClick={() => copyPublicLink(item.image)}>Copy image link</button>
                                <button type="button" onClick={() => updateContent("gallery", [...content.gallery, { ...item }])}>Duplicate</button>
                                <button type="button" disabled={index === 0} onClick={() => updateContent("gallery", moveItem(content.gallery, index, -1))}>Move up</button>
                                <button type="button" disabled={index === content.gallery.length - 1} onClick={() => updateContent("gallery", moveItem(content.gallery, index, 1))}>Move down</button>
                                <button className="danger" type="button" onClick={() => updateContent("gallery", content.gallery.filter((_, itemIndex) => itemIndex !== index))}>Delete</button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
              {content.gallery.length > pageSize && (
                <nav className="admin-library-pagination" aria-label="Gallery pagination">
                  <button type="button" disabled={galleryPage === 1} onClick={() => setGalleryPage((page) => Math.max(1, page - 1))}>← Previous</button>
                  <span>Page {galleryPage} of {Math.ceil(content.gallery.length / pageSize)}</span>
                  <button type="button" disabled={galleryPage >= Math.ceil(content.gallery.length / pageSize)} onClick={() => setGalleryPage((page) => page + 1)}>Next →</button>
                </nav>
              )}
            </div>
          )}

          {activeTab === "Media" && (
            <div className="admin-form">
              <h2>Media library</h2>
              <label
                className={`admin-upload-zone${uploadBusy ? " is-uploading" : ""}`}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  void uploadFiles(event.dataTransfer.files);
                }}
              >
                <input
                  accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
                  disabled={uploadBusy}
                  multiple
                  type="file"
                  onChange={(event) => {
                    if (event.target.files) {
                      void uploadFiles(event.target.files);
                    }
                  }}
                />
                <span className="admin-upload-icon" aria-hidden="true">＋</span>
                <strong>{uploadBusy ? "Uploading…" : "Upload media"}</strong>
                <span>Files are saved under <code>/upload/</code></span>
              </label>
              {uploadMessage && (
                <p className="admin-upload-message" role="status">{uploadMessage}</p>
              )}
              <div className="admin-table-tools">
                <input
                  aria-label="Search media"
                  placeholder="Search media..."
                  value={tableQuery}
                  onChange={(event) => setTableQuery(event.target.value)}
                />
                <span>{content.gallery.length} files</span>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Preview</th>
                      <th>Name / caption</th>
                      <th>File</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {content.gallery
                      .filter((item) => `${item.caption} ${item.image}`.toLowerCase().includes(tableQuery.toLowerCase()))
                      .slice((mediaPage - 1) * pageSize, mediaPage * pageSize)
                      .map((item) => {
                        const index = content.gallery.indexOf(item);
                        return (
                          <tr key={`${item.image}-${index}`}>
                            <td>
                              <div className="admin-table-item">
                                <img src={item.image} alt="" />
                              </div>
                            </td>
                            <td>
                              <strong>{item.caption}</strong>
                            </td>
                            <td><code>{item.image}</code></td>
                            <td>
                              <div className="admin-row-actions">
                                <button type="button" onClick={() => { setActiveTab("Gallery"); setEditingIndex(index); }} title="Edit">Edit</button>
                                <a href={item.image} target="_blank" rel="noopener noreferrer">View</a>
                                <button type="button" onClick={() => copyPublicLink(item.image)}>Copy link</button>
                                <button type="button" onClick={() => updateContent("gallery", [...content.gallery, { ...item }])}>Duplicate</button>
                                <button className="danger" type="button" onClick={() => updateContent("gallery", content.gallery.filter((_, itemIndex) => itemIndex !== index))}>Delete</button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
              {content.gallery.length > pageSize && (
                <nav className="admin-library-pagination" aria-label="Media pagination">
                  <button type="button" disabled={mediaPage === 1} onClick={() => setMediaPage((page) => Math.max(1, page - 1))}>← Previous</button>
                  <span>Page {mediaPage} of {Math.ceil(content.gallery.length / pageSize)}</span>
                  <button type="button" disabled={mediaPage >= Math.ceil(content.gallery.length / pageSize)} onClick={() => setMediaPage((page) => page + 1)}>Next →</button>
                </nav>
              )}
            </div>
          )}

          {activeTab === "Resources" && (
            <div className="admin-form">
              <div className="admin-table-heading">
                <div>
                  <p className="eyebrow">Resources</p>
                  <h2>Resource library</h2>
                </div>
              </div>
              <form className="admin-resource-create" onSubmit={addResource}>
                <div className="admin-resource-create-heading">
                  <div>
                    <p className="eyebrow">Add new</p>
                    <h3>Create a resource</h3>
                  </div>
                  <span>{content.resources.length}/30 resources</span>
                </div>
                <div className="admin-field-grid">
                  <label className="admin-field admin-field-full">
                    Resource title
                    <input
                      required
                      maxLength={120}
                      value={resourceDraft.title}
                      onChange={(event) =>
                        updateResourceDraft("title", event.target.value)
                      }
                      placeholder="e.g. Refugee rights and services guide"
                    />
                  </label>
                  <label className="admin-field admin-field-full">
                    Description
                    <textarea
                      required
                      maxLength={400}
                      rows={5}
                      value={resourceDraft.description}
                      onChange={(event) =>
                        updateResourceDraft("description", event.target.value)
                      }
                      placeholder="Explain what this resource contains and who it is for."
                    />
                  </label>
                  <label className="admin-field admin-field-full">
                    File path or URL
                    <input
                      required
                      value={resourceDraft.url}
                      onChange={(event) =>
                        updateResourceDraft("url", event.target.value)
                      }
                      placeholder="Upload a file or paste a public URL"
                    />
                  </label>
                </div>
                <label
                  className={`admin-upload-zone admin-resource-upload${uploadBusy ? " is-uploading" : ""}`}
                >
                  <input
                    accept="application/pdf,image/jpeg,image/png,image/webp,image/gif"
                    disabled={uploadBusy || content.resources.length >= 30}
                    type="file"
                    onChange={(event) => {
                      const files = event.currentTarget.files;
                      if (files?.length) {
                        void uploadFiles(files, (url, _type, name) => {
                          setResourceDraft((current) => ({
                            ...current,
                            title:
                              current.title ||
                              name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
                            url,
                          }));
                          setResourceFormMessage("");
                        });
                      }
                      event.currentTarget.value = "";
                    }}
                  />
                  <span className="admin-upload-icon" aria-hidden="true">＋</span>
                  <strong>{uploadBusy ? "Uploading file…" : "Upload a file"}</strong>
                  <span>PDF, JPG, PNG, WebP, or GIF · up to 15 MB</span>
                </label>
                {uploadMessage && (
                  <p className="admin-upload-message" role="status">
                    {uploadMessage}
                  </p>
                )}
                <div className="admin-resource-create-footer">
                  {resourceFormMessage && (
                    <p className="admin-upload-message" role="status">
                      {resourceFormMessage}
                    </p>
                  )}
                  <button
                    className="button button-dark"
                    type="submit"
                    disabled={uploadBusy || content.resources.length >= 30}
                  >
                    Add resource to list
                  </button>
                </div>
              </form>
              <div className="admin-table-tools">
                <input
                  aria-label="Search resources"
                  placeholder="Search resources..."
                  value={tableQuery}
                  onChange={(event) => setTableQuery(event.target.value)}
                />
                <span>{content.resources.length} items</span>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Resource</th>
                      <th>Description</th>
                      <th>File</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {content.resources
                      .filter((item) => `${item.title} ${item.description}`.toLowerCase().includes(tableQuery.toLowerCase()))
                      .map((resource) => {
                        const index = content.resources.indexOf(resource);
                        return (
                          <tr key={`${resource.title}-${index}`}>
                            <td>
                              <strong>{resource.title}</strong>
                            </td>
                            <td>
                              <p className="admin-table-description">{resource.description}</p>
                            </td>
                            <td>
                              <code>{resource.url}</code>
                            </td>
                            <td>
                              <div className="admin-row-actions">
                                <button type="button" onClick={() => setEditingIndex(index)} title="Edit">Edit</button>
                                <a href={resource.url} target="_blank" rel="noopener noreferrer">View</a>
                                <button type="button" onClick={() => copyPublicLink(resource.url)}>Copy link</button>
                                <button type="button" onClick={() => updateContent("resources", [...content.resources, { ...resource }])}>Duplicate</button>
                                <button type="button" disabled={index === 0} onClick={() => updateContent("resources", moveItem(content.resources, index, -1))}>Move up</button>
                                <button type="button" disabled={index === content.resources.length - 1} onClick={() => updateContent("resources", moveItem(content.resources, index, 1))}>Move down</button>
                                <button className="danger" type="button" onClick={() => updateContent("resources", content.resources.filter((_, itemIndex) => itemIndex !== index))}>Delete</button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    {content.resources
                      .filter((item) =>
                        `${item.title} ${item.description}`
                          .toLowerCase()
                          .includes(tableQuery.toLowerCase()),
                      )
                      .length === 0 && (
                      <tr>
                        <td colSpan={4}>No resources match this search.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {editingIndex !== null && (
            <>
              <button
                className="admin-editor-backdrop"
                type="button"
                aria-label="Close editor"
                onClick={() => setEditingIndex(null)}
              />
              <aside className="admin-editor-drawer" aria-label="Edit content">
                <div className="admin-editor-header">
                  <div>
                    <p className="eyebrow">Edit content</p>
                    <h2>{activeTab}</h2>
                  </div>
                  <button type="button" onClick={() => setEditingIndex(null)} aria-label="Close editor">×</button>
                </div>

                {activeTab === "Stories" && content.stories[editingIndex] && (
                  <div className="admin-editor-body">
                    <div className="admin-editor-media">
                      <img src={content.stories[editingIndex].image} alt="" />
                      <label className="admin-card-upload">
                        <input
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          type="file"
                          onChange={(event) => {
                            if (event.target.files) {
                              void uploadFiles(event.target.files, (url) =>
                                updateContent("stories", content.stories.map((item, index) =>
                                  index === editingIndex ? { ...item, image: url } : item,
                                )),
                              );
                            }
                          }}
                        />
                        Replace image
                      </label>
                    </div>
                    <label className="admin-field">
                      Story title
                      <input
                        value={content.stories[editingIndex].title}
                        onChange={(event) =>
                          updateContent("stories", content.stories.map((item, index) =>
                            index === editingIndex ? { ...item, title: event.target.value } : item,
                          ))
                        }
                      />
                    </label>
                    <label className="admin-field">
                      Story summary
                      <textarea
                        rows={8}
                        value={content.stories[editingIndex].description}
                        onChange={(event) =>
                          updateContent("stories", content.stories.map((item, index) =>
                            index === editingIndex ? { ...item, description: event.target.value } : item,
                          ))
                        }
                      />
                    </label>
                  </div>
                )}

                {activeTab === "Programs" && content.programs[editingIndex] && (
                  <div className="admin-editor-body">
                    <label className="admin-field">
                      Program name
                      <input
                        value={content.programs[editingIndex].title}
                        onChange={(event) =>
                          updateContent("programs", content.programs.map((item, index) =>
                            index === editingIndex ? { ...item, title: event.target.value } : item,
                          ))
                        }
                      />
                    </label>
                    <label className="admin-field">
                      Description
                      <textarea
                        rows={9}
                        value={content.programs[editingIndex].description}
                        onChange={(event) =>
                          updateContent("programs", content.programs.map((item, index) =>
                            index === editingIndex ? { ...item, description: event.target.value } : item,
                          ))
                        }
                      />
                    </label>
                  </div>
                )}

                {activeTab === "Gallery" && content.gallery[editingIndex] && (
                  <div className="admin-editor-body">
                    <div className="admin-editor-media">
                      <img src={content.gallery[editingIndex].image} alt="" />
                    </div>
                    <label className="admin-field">
                      Image caption
                      <textarea
                        rows={5}
                        value={content.gallery[editingIndex].caption}
                        onChange={(event) =>
                          updateContent("gallery", content.gallery.map((item, index) =>
                            index === editingIndex ? { ...item, caption: event.target.value } : item,
                          ))
                        }
                      />
                    </label>
                    <label className="admin-field">
                      Image path
                      <input value={content.gallery[editingIndex].image} readOnly />
                    </label>
                  </div>
                )}

                {activeTab === "Resources" && content.resources[editingIndex] && (
                  <div className="admin-editor-body">
                    <label className="admin-field">
                      Resource title
                      <input
                        value={content.resources[editingIndex].title}
                        onChange={(event) =>
                          updateContent("resources", content.resources.map((item, index) =>
                            index === editingIndex ? { ...item, title: event.target.value } : item,
                          ))
                        }
                      />
                    </label>
                    <label className="admin-field">
                      Description
                      <textarea
                        rows={7}
                        value={content.resources[editingIndex].description}
                        onChange={(event) =>
                          updateContent("resources", content.resources.map((item, index) =>
                            index === editingIndex ? { ...item, description: event.target.value } : item,
                          ))
                        }
                      />
                    </label>
                    <label className="admin-field">
                      File path or URL
                      <input
                        value={content.resources[editingIndex].url}
                        onChange={(event) =>
                          updateContent("resources", content.resources.map((item, index) =>
                            index === editingIndex ? { ...item, url: event.target.value } : item,
                          ))
                        }
                      />
                    </label>
                    <label className={`admin-upload-zone admin-resource-upload${uploadBusy ? " is-uploading" : ""}`}>
                      <input
                        accept="application/pdf,image/jpeg,image/png,image/webp,image/gif"
                        disabled={uploadBusy}
                        type="file"
                        onChange={(event) => {
                          const files = event.currentTarget.files;
                          if (files?.length) {
                            void uploadFiles(files, (url) =>
                              updateContent(
                                "resources",
                                content.resources.map((resource, index) =>
                                  index === editingIndex
                                    ? { ...resource, url }
                                    : resource,
                                ),
                              ),
                            );
                          }
                          event.currentTarget.value = "";
                        }}
                      />
                      <span className="admin-upload-icon" aria-hidden="true">＋</span>
                      <strong>
                        {uploadBusy ? "Uploading file…" : "Upload a replacement file"}
                      </strong>
                      <span>PDF, JPG, PNG, WebP, or GIF · up to 15 MB</span>
                    </label>
                  </div>
                )}

                <div className="admin-editor-footer">
                  <button type="button" className="button-outline" onClick={() => setEditingIndex(null)}>Close</button>
                  <button type="button" className="button button-dark" onClick={() => setEditingIndex(null)}>Done editing</button>
                </div>
              </aside>
            </>
          )}

          <div className="admin-actions">
            <button
              className="button button-dark"
              type="button"
              onClick={handleSave}
              disabled={busy || !persistenceConfigured}
            >
              {busy ? "Saving…" : "Save changes"}
            </button>
            <span className="admin-help">
              Changes are published to the public site after saving.
            </span>
          </div>
        </section>
        </section>
      </div>
    </main>
  );
}
