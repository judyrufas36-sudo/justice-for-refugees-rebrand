import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { getSiteContent } from "@/lib/database";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Adjumani" };

export default async function AdjumaniPage() {
  const content = await getSiteContent();

  return (
    <SiteShell content={content}>
      <main className="section location-detail">
        <div className="container article-body">
          <p className="eyebrow">Adjumani District</p>
          <h1>Community-led support in Adjumani.</h1>
          <p>
            J-RENO works to advance refugee justice, community empowerment, and
            sustainable development in Adjumani. Our initiatives include legal
            aid, community mediation, psychosocial support, and skills
            development.
          </p>
          <p>
            Contact our team at{" "}
            <a href={`mailto:${content.contact.email}`}>{content.contact.email}</a>{" "}
            to learn more about our work and partnerships.
          </p>
        </div>
      </main>
    </SiteShell>
  );
}
