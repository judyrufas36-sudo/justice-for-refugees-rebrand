import Link from "next/link";
import type { SiteContent } from "@/lib/content-schema";

export function SiteHeader({ brand }: { brand: SiteContent["brand"] }) {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link className="brand-lockup" href="/" aria-label={`${brand.acronym} home`}>
          <img
            className="brand-mark"
            src="/upload/img%20(110).jpeg"
            alt=""
            width={48}
            height={48}
          />
          <span>
            <strong>{brand.acronym}</strong>
            <small>Justice. Dignity. Community.</small>
          </span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          <Link href="/about">About</Link>
          <Link href="/programs">Our work</Link>
          <Link href="/gallery">Stories</Link>
          <Link href="/resources">Resources</Link>
          <Link href="/blog">Insights</Link>
        </nav>
        <Link className="button button-small header-cta" href="/#contact">
          Get involved
        </Link>
        <details className="mobile-nav">
          <summary aria-label="Open navigation menu">
            <span aria-hidden="true">☰</span>
          </summary>
          <nav aria-label="Mobile navigation">
            <Link href="/about">About</Link>
            <Link href="/programs">Our work</Link>
            <Link href="/gallery">Stories</Link>
            <Link href="/resources">Resources</Link>
            <Link href="/blog">Insights</Link>
            <Link href="/#contact">Get involved</Link>
          </nav>
        </details>
      </div>
    </header>
  );
}

export function SiteFooter({ content }: { content: SiteContent }) {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <p className="eyebrow footer-eyebrow">{content.brand.acronym}</p>
          <h2>{content.brand.name}</h2>
          <p>{content.brand.tagline}</p>
        </div>
        <div>
          <h3>Visit or contact us</h3>
          <p>{content.contact.address}</p>
          <a href={`mailto:${content.contact.email}`}>{content.contact.email}</a>
          <a href={`tel:${content.contact.phone.replace(/[^\d+]/g, "")}`}>
            {content.contact.phone}
          </a>
        </div>
        <div>
          <h3>Explore</h3>
          <Link href="/about">Our story</Link>
          <Link href="/programs">Our work</Link>
          <Link href="/resources">Resources</Link>
          <Link href="/admin">Admin</Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} {content.brand.acronym}</span>
        <span>{content.contact.website}</span>
      </div>
    </footer>
  );
}

export function SiteShell({
  content,
  children,
}: {
  content: SiteContent;
  children: React.ReactNode;
}) {
  return (
    <>
      <SiteHeader brand={content.brand} />
      {children}
      <SiteFooter content={content} />
    </>
  );
}
