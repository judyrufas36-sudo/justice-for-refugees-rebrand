import type { Metadata } from "next";
import { PageIntro } from "@/components/page-intro";
import { SiteShell } from "@/components/site-shell";
import { getSiteContent } from "@/lib/database";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Adjumani" };

export default async function AdjumaniPage() {
  const content = await getSiteContent();

  return (
    <SiteShell content={content}>
      <main className="location-detail">
        <PageIntro
          eyebrow="Adjumani District"
          title="Community-led support in Adjumani."
          description="J-RENO works to advance refugee justice, community empowerment, and sustainable development in Adjumani. Our initiatives include legal aid, community mediation, psychosocial support, and skills development."
          image={content.about.image}
        />
        <section className="section location-contact">
          <div className="container">
            <p className="eyebrow">Connect with our team</p>
            <h2>Building progress together.</h2>
            <p>
              Contact us at{" "}
              <a href={`mailto:${content.contact.email}`}>{content.contact.email}</a>{" "}
              to learn more about our work and partnerships.
            </p>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
