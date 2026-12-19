import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { getSiteContent } from "@/lib/database";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Community gallery" };

export default async function GalleryPage() {
  const content = await getSiteContent();

  return (
    <SiteShell content={content}>
      <main>
        <section className="page-hero">
          <div className="container">
            <p className="eyebrow">Community gallery</p>
            <h1>People, partnerships, and progress.</h1>
            <p>A look at the people and activities at the heart of our work.</p>
          </div>
        </section>
        <section className="section">
          <div className="container gallery-grid">
            {content.gallery.map((item) => (
              <figure className="gallery-item" key={`${item.image}-${item.caption}`}>
                <img src={item.image} alt={item.caption} loading="lazy" />
                <figcaption>{item.caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
