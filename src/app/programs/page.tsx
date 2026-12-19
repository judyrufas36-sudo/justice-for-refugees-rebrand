import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { getSiteContent } from "@/lib/database";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Our work" };

export default async function ProgramsPage() {
  const content = await getSiteContent();

  return (
    <SiteShell content={content}>
      <main>
        <section className="page-hero">
          <div className="container">
            <p className="eyebrow">Our work</p>
            <h1>Practical support. Lasting change.</h1>
            <p>
              We connect legal, social, and community-led approaches to the
              challenges refugees and host communities face.
            </p>
          </div>
        </section>
        <section className="section">
          <div className="container program-grid program-grid-all">
            {content.programs.map((program, index) => (
              <article className="program-card" key={program.title}>
                <img src={program.image} alt="" />
                <div className="program-card-body">
                  <span className="card-index">0{index + 1}</span>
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
