import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/site-shell";
import { getSiteContent } from "@/lib/database";
import { storySlug } from "@/lib/story-slug";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Community gallery" };

export default async function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const content = await getSiteContent();
  const params = await searchParams;
  const requestedPage = Number(params.page ?? "1");
  const pageSize = 12;
  const page = Number.isFinite(requestedPage)
    ? Math.max(1, Math.floor(requestedPage))
    : 1;
  const totalPages = Math.max(1, Math.ceil(content.gallery.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visibleGallery = content.gallery.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  return (
    <SiteShell content={content}>
      <main>
        <section className="gallery-page-head">
          <div className="container">
            <p className="eyebrow">Community gallery</p>
            <h1>People, partnerships, and progress.</h1>
            <p>
              A modern view of the people, places, and programs at the heart of
              J-RENO’s work.
            </p>
          </div>
        </section>
        <section className="section gallery-stories-section" aria-labelledby="gallery-stories-title">
          <div className="container">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Featured stories</p>
                <h2 id="gallery-stories-title">See what community action makes possible.</h2>
              </div>
            </div>
            <div className="gallery-story-grid">
              {content.stories.map((story) => (
                <article className="gallery-story-card" key={story.title}>
                  <Link
                    className="gallery-story-image"
                    href={`/stories/${storySlug(story.title)}`}
                  >
                    <img src={story.image} alt="" loading="lazy" />
                  </Link>
                  <div>
                    <h3>{story.title}</h3>
                    <p>{story.description}</p>
                    <Link
                      className="text-link"
                      href={`/stories/${storySlug(story.title)}`}
                    >
                      Read story <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="container gallery-mosaic" aria-label="Community photo collection">
            {visibleGallery.map((item) => (
              <figure className="gallery-item" key={`${item.image}-${item.caption}`}>
                <img src={item.image} alt={item.caption} loading="lazy" />
                <figcaption>{item.caption}</figcaption>
              </figure>
            ))}
        </section>
        {totalPages > 1 && (
          <nav className="container gallery-pagination" aria-label="Gallery pagination">
            {currentPage > 1 ? (
              <Link href={`/gallery?page=${currentPage - 1}`} rel="prev">← Previous</Link>
            ) : (
              <span aria-disabled="true">← Previous</span>
            )}
            <span>
              Page {currentPage} of {totalPages}
            </span>
            {currentPage < totalPages ? (
              <Link href={`/gallery?page=${currentPage + 1}`} rel="next">Next →</Link>
            ) : (
              <span aria-disabled="true">Next →</span>
            )}
          </nav>
        )}
      </main>
    </SiteShell>
  );
}
