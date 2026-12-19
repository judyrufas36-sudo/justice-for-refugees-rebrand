import type { Metadata } from "next";
import { PageIntro } from "@/components/page-intro";
import { SiteShell } from "@/components/site-shell";
import { getSiteContent } from "@/lib/database";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Resources" };

export default async function ResourcesPage() {
  const content = await getSiteContent();

  return (
    <SiteShell content={content}>
      <main>
        <PageIntro
          eyebrow="Knowledge & support"
          title="Resources to help you take the next step."
          description="Download guides and information on rights, safety, wellbeing, and community support."
          image={content.hero.image}
        />
        <section className="section">
          <div className="container resource-grid">
            {content.resources.map((resource, index) => (
              <article className="resource-card" key={resource.title}>
                <span className="resource-number">
                  {String(index + 1).padStart(2, "0")}
                </span>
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
