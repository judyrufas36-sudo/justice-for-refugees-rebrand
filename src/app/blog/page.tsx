import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { getSiteContent } from "@/lib/database";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Reclaiming Our Voices" };

export default async function BlogPage() {
  const content = await getSiteContent();

  return (
    <SiteShell content={content}>
      <main>
        <section className="page-hero page-hero-article">
          <div className="container">
            <p className="eyebrow">{content.article.category}</p>
            <h1>{content.article.title}</h1>
            <p>{content.article.excerpt}</p>
            <span className="article-byline">By {content.article.author}</span>
          </div>
        </section>
        <article className="section">
          <div className="container article-body">
            {content.article.body
              .split(/\n\s*\n/)
              .filter(Boolean)
              .map((paragraph, index) => (
                <p key={`${index}-${paragraph.slice(0, 24)}`}>{paragraph}</p>
              ))}
            <a className="text-link" href={`mailto:${content.contact.email}`}>
              Connect with J-RENO <span aria-hidden="true">↗</span>
            </a>
          </div>
        </article>
      </main>
    </SiteShell>
  );
}
