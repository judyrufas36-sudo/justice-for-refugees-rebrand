import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { getSiteContent } from "@/lib/database";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Resources" };

export default async function ResourcesPage() {
  const content = await getSiteContent();

  return (
    <SiteShell content={content}>
      <main>
        <section className="page-hero">
          <div className="container">
            <p className="eyebrow">Knowledge & support</p>
            <h1>Resources to help you take the next step.</h1>
            <p>
              Download guides and information on rights, safety, wellbeing, and
              community support.
            </p>
          </div>
        </section>
        <section className="section">
          <div className="container resource-grid">
            {content.resources.map((resource, index) => (
              <article className="resource-card" key={resource.title}>
                <span className="resource-number">0{index + 1}</span>
                <h2>{resource.title}</h2>
                <p>{resource.description}</p>
                <a className="text-link" href={resource.url} download>
                  Download resource <span aria-hidden="true">↓</span>
                </a>
              </article>
            ))}
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
