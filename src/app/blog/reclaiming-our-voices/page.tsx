import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { SiteShell } from "@/components/site-shell";
import { getSiteContent } from "@/lib/database";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Reclaiming Our Voices" };

export default async function ReclaimingOurVoicesPage() {
  const content = await getSiteContent();

  return (
    <SiteShell content={content}>
      <main>
        <PageIntro
          eyebrow={content.article.category}
          title={content.article.title}
          description={content.article.excerpt}
          image={content.gallery[0].image}
          meta={`By ${content.article.author}`}
          tone="dark"
        />
        <article className="section">
          <div className="container article-layout article-layout-readable">
            <div className="article-body">
              {content.article.body
                .split(/\n\s*\n/)
                .filter(Boolean)
                .map((paragraph, index) => (
                  <p key={`${index}-${paragraph.slice(0, 24)}`}>{paragraph}</p>
                ))}
              <Link className="text-link" href="/blog">
                Back to news &amp; stories <span aria-hidden="true">←</span>
              </Link>
            </div>
            <aside className="article-sidebar">
              <p className="eyebrow">Take action</p>
              <h2>Stand with survivors and communities.</h2>
              <Link className="button button-dark" href="/get-involved">
                Get involved <span aria-hidden="true">→</span>
              </Link>
            </aside>
          </div>
        </article>
      </main>
    </SiteShell>
  );
}
