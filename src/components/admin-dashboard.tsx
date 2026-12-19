"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  siteContentSchema,
  type SiteContent,
} from "@/lib/content-schema";

type AdminMode = "loading" | "login" | "dashboard";
type TabName = "Home" | "About" | "Programs" | "Stories" | "Gallery" | "Resources";

type FieldSpec<T extends object> = {
  key: Extract<keyof T, string>;
  label: string;
  multiline?: boolean;
};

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

export function AdminDashboard() {
  const [mode, setMode] = useState<AdminMode>("loading");
  const [content, setContent] = useState<SiteContent | null>(null);
  const [activeTab, setActiveTab] = useState<TabName>("Home");
  const [message, setMessage] = useState("");
  const [messageIsError, setMessageIsError] = useState(false);
  const [persistenceConfigured, setPersistenceConfigured] = useState(false);
  const [busy, setBusy] = useState(false);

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
        const response = await fetch("/api/admin/session", { cache: "no-store" });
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
              Sign in to update the public website. Admin credentials are configured
              by the site owner and are never stored in the repository.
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
      <div className="admin-wrap">
        <div className="admin-topbar">
          <div>
            <p className="eyebrow">J-RENO content studio</p>
            <h1>Manage your website</h1>
            <p>Edit the public content and save it to TiDB Cloud.</p>
          </div>
          <button className="button-outline" type="button" onClick={handleLogout} disabled={busy}>
            Sign out
          </button>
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
          <div className="admin-tabs" role="tablist" aria-label="Content sections">
            {(["Home", "About", "Programs", "Stories", "Gallery", "Resources"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeTab === tab}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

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
                Tagline
                <input value={content.brand.tagline} onChange={(event) => updateBrand("tagline", event.target.value)} />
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
                Hero image path or HTTPS URL
                <input value={content.hero.image} onChange={(event) => updateHero("image", event.target.value)} />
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
              <h2>Programs</h2>
              <StringListEditor
                items={content.programs}
                fields={[
                  { key: "title", label: "Program name" },
                  { key: "description", label: "Description", multiline: true },
                  { key: "image", label: "Image path or HTTPS URL" },
                ]}
                createItem={() => ({ title: "New program", description: "Describe this program.", image: "/upload/img%20(69).jpeg" })}
                maxItems={12}
                onChange={(items) => updateContent("programs", items)}
              />
            </div>
          )}

          {activeTab === "Stories" && (
            <div className="admin-form">
              <h2>Impact stories and article</h2>
              <StringListEditor
                items={content.stories}
                fields={[
                  { key: "title", label: "Story title" },
                  { key: "description", label: "Story summary", multiline: true },
                  { key: "image", label: "Image path or HTTPS URL" },
                ]}
                createItem={() => ({ title: "New community story", description: "Add a short, verified story.", image: "/upload/img%20(77).jpeg" })}
                maxItems={12}
                onChange={(items) => updateContent("stories", items)}
              />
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
              <p className="admin-help">
                Use an existing path under <code>/upload/</code> or an HTTPS image URL.
                Uploading files is not enabled yet.
              </p>
              <StringListEditor
                items={content.gallery}
                fields={[
                  { key: "image", label: "Image path or HTTPS URL" },
                  { key: "caption", label: "Caption" },
                ]}
                createItem={() => ({ image: "/upload/img%20(77).jpeg", caption: "New gallery image" })}
                maxItems={40}
                onChange={(items) => updateContent("gallery", items)}
              />
            </div>
          )}

          {activeTab === "Resources" && (
            <div className="admin-form">
              <h2>Resources and contact information</h2>
              <StringListEditor
                items={content.resources}
                fields={[
                  { key: "title", label: "Resource title" },
                  { key: "description", label: "Description", multiline: true },
                  { key: "url", label: "File path or HTTPS URL" },
                ]}
                createItem={() => ({ title: "New resource", description: "Describe this resource.", url: "/pdf/User_guide.pdf" })}
                maxItems={30}
                onChange={(items) => updateContent("resources", items)}
              />
              <label className="admin-field">
                Mailing address
                <input value={content.contact.address} onChange={(event) => updateContent("contact", { ...content.contact, address: event.target.value })} />
              </label>
              <label className="admin-field">
                Phone
                <input value={content.contact.phone} onChange={(event) => updateContent("contact", { ...content.contact, phone: event.target.value })} />
              </label>
              <label className="admin-field">
                Public email
                <input type="email" value={content.contact.email} onChange={(event) => updateContent("contact", { ...content.contact, email: event.target.value })} />
              </label>
              <label className="admin-field">
                Website label
                <input value={content.contact.website} onChange={(event) => updateContent("contact", { ...content.contact, website: event.target.value })} />
              </label>
            </div>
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
      </div>
    </main>
  );
}
