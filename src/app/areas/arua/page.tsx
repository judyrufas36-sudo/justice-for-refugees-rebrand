import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { getSiteContent } from "@/lib/database";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Arua" };

export default async function AruaPage() {
  const content = await getSiteContent();

  return (
    <SiteShell content={content}>
      <main className="section location-detail">
        <div className="container article-body">
          <p className="eyebrow">Arua</p>
          <h1>Justice and opportunity in Arua.</h1>
          <p>
            J-RENO works with refugees, host communities, and local partners in
            Arua to promote rights, access to justice, education, mental
            wellbeing, and community integration.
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
