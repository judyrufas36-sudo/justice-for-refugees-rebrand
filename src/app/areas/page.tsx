import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/site-shell";
import { getSiteContent } from "@/lib/database";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Where we work" };

export default async function AreasPage() {
  const content = await getSiteContent();

  return (
    <SiteShell content={content}>
      <main>
        <section className="page-hero">
          <div className="container">
            <p className="eyebrow">Where we work</p>
            <h1>Connected communities across West Nile.</h1>
            <p>
              J-RENO works with partners and communities in Adjumani and Arua
              to support access to justice, protection, and opportunity.
            </p>
          </div>
        </section>
        <section className="section">
          <div className="container location-grid">
            <article className="location-card">
              <p className="eyebrow">Adjumani District</p>
              <h2>Our headquarters</h2>
              <p>
                Supporting community justice, legal aid, psychosocial wellbeing,
                and sustainable livelihoods.
              </p>
              <Link className="text-link" href="/areas/adjumani">
                Learn about Adjumani <span aria-hidden="true">↗</span>
              </Link>
            </article>
            <article className="location-card">
              <p className="eyebrow">Arua</p>
              <h2>Working across communities</h2>
              <p>
                Building dialogue, access to justice, education, and community
                integration with local partners.
              </p>
              <Link className="text-link" href="/areas/arua">
                Learn about Arua <span aria-hidden="true">↗</span>
              </Link>
            </article>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
