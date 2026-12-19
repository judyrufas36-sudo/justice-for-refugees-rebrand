import type { Metadata } from "next";
import { PageIntro } from "@/components/page-intro";
import { SiteShell } from "@/components/site-shell";
import { getSiteContent } from "@/lib/database";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Arua" };

export default async function AruaPage() {
  const content = await getSiteContent();

  return (
    <SiteShell content={content}>
      <main className="location-detail">
        <PageIntro
          eyebrow="Arua"
          title="Justice and opportunity in Arua."
          description="J-RENO works with refugees, host communities, and local partners in Arua to promote rights, access to justice, education, mental wellbeing, and community integration."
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
