import type { Metadata } from "next";
import { PageIntro } from "@/components/page-intro";
import { SiteShell } from "@/components/site-shell";
import { getSiteContent } from "@/lib/database";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Our work" };

export default async function ProgramsPage() {
  const content = await getSiteContent();

  return (
    <SiteShell content={content}>
      <main>
        <PageIntro
          eyebrow="Our work"
          title="Practical support. Lasting change."
          description="We connect legal, social, and community-led approaches to the challenges refugees and host communities face."
          image={content.programs[0].image}
        />
        <section className="section">
          <div className="container program-grid program-grid-all">
            {content.programs.map((program, index) => (
              <article className="program-card" key={program.title}>
                <img src={program.image} alt="" />
                <div className="program-card-body">
                  <span className="card-index">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h2>{program.title}</h2>
                  <p>{program.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
