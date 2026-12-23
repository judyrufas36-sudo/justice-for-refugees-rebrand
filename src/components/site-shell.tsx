"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { SiteContent } from "@/lib/content-schema";
import { NewsletterPopup } from "@/components/newsletter-popup";
import { SiteSearch, type SiteSearchItem } from "@/components/site-search";
import { storySlug } from "@/lib/story-slug";

const navigationGroups = [
  {
    label: "What we do",
    href: "/programs",
    description: "Explore community-led legal aid, peacebuilding, wellbeing, and livelihoods.",
    links: [
      { href: "/programs", label: "All programs" },
      { href: "/about#objectives", label: "Our objectives" },
      { href: "/about#achievements", label: "Our achievements" },
      { href: "/areas", label: "Where we work" },
    ],
  },
  {
    label: "About us",
    href: "/about",
    description: "Learn where J-RENO began, what guides us, and who leads the work.",
    links: [
      { href: "/about#our-story", label: "Our story" },
      { href: "/about#values", label: "Our values" },
      { href: "/about#team", label: "Meet our team" },
      { href: "/about#partners", label: "Our partners" },
    ],
  },
  {
    label: "News & stories",
    href: "/blog",
    description: "Follow community stories, impact updates, and J-RENO’s latest news.",
    links: [
      { href: "/blog", label: "Latest news" },
      { href: "/gallery", label: "Featured stories" },
      { href: "/gallery", label: "Photo gallery" },
    ],
  },
  {
    label: "How to help",
    href: "/get-involved",
    description: "Find practical ways to volunteer, partner, donate, or take action.",
    links: [
      { href: "/get-involved", label: "Ways to help" },
      { href: "/get-involved#speak-out", label: "Speak out" },
      { href: "/get-involved#committee", label: "Join a committee" },
      { href: "/get-involved#events", label: "Attend an event" },
      { href: "/get-involved#join-us", label: "Join us" },
      { href: "/get-involved#donate", label: "Donation information" },
      { href: "/#contact", label: "Contact J-RENO" },
    ],
  },
] as const;

function NavigationDropdowns({
  className,
  label,
  mobile = false,
  onNavigate,
}: {
  className: string;
  label: string;
  mobile?: boolean;
  onNavigate?: () => void;
}) {
  if (mobile) {
    return (
      <nav className={className} aria-label={label}>
        {navigationGroups.map((group) => (
          <details className="nav-dropdown" key={group.label}>
            <summary>
              {group.label}
              <span className="nav-dropdown-chevron" aria-hidden="true">⌄</span>
            </summary>
            <div className="nav-dropdown-links">
              {group.links.map((link) => (
                <Link href={link.href} key={link.label} onClick={onNavigate}>
                  {link.label}
                </Link>
              ))}
            </div>
          </details>
        ))}
      </nav>
    );
  }

  return (
    <nav className={className} aria-label={label}>
      {navigationGroups.map((group) => (
        <div className="nav-dropdown" key={group.label}>
          <Link className="nav-dropdown-trigger" href={group.href}>
            {group.label}
            <span className="nav-dropdown-chevron" aria-hidden="true">⌄</span>
          </Link>
          <div className="nav-dropdown-panel">
            <div className="nav-dropdown-intro">
              <p>{group.description}</p>
              <Link href={group.href}>
                Explore {group.label.toLowerCase()} <span aria-hidden="true">→</span>
              </Link>
            </div>
            <div className="nav-dropdown-links">
              {group.links.map((link) => (
                <Link href={link.href} key={link.label}>
                  <strong>{link.label}</strong>
                  <span aria-hidden="true">→</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      ))}
    </nav>
  );
}

export function SiteHeader({ content }: { content: SiteContent }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const updateHeader = () => setIsScrolled(window.scrollY > 24);
    const closeMobileMenu = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    window.addEventListener("keydown", closeMobileMenu);
    return () => {
      window.removeEventListener("scroll", updateHeader);
      window.removeEventListener("keydown", closeMobileMenu);
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileMenuOpen]);

  const searchItems: SiteSearchItem[] = [
    {
      title: "About J-RENO",
      description: content.about.body,
      href: "/about",
      category: "About",
    },
    ...content.objectives.map((objective) => ({
      title: objective.title,
      description: objective.description,
      href: "/about",
      category: "Our focus",
    })),
    ...content.programs.map((program) => ({
      title: program.title,
      description: program.description,
      href: "/programs",
      category: "Program",
    })),
    ...content.stories.map((story) => ({
      title: story.title,
      description: story.description,
      href: `/stories/${storySlug(story.title)}`,
      category: "Community story",
    })),
    {
      title: content.article.title,
      description: content.article.excerpt,
      href: "/blog",
      category: content.article.category,
    },
    ...content.resources.map((resource) => ({
      title: resource.title,
      description: resource.description,
      href: resource.url,
      category: "Resource",
    })),
    {
      title: "Where we work",
      description: "Adjumani, Arua, West Nile, and Uganda",
      href: "/areas",
      category: "Locations",
    },
    {
      title: "How to help",
      description: "Volunteer, partner, or request donation information",
      href: "/get-involved",
      category: "Get involved",
    },
    {
      title: "Admin login",
      description: "Sign in to manage website content",
      href: "/admin",
      category: "Admin",
    },
  ];

  return (
    <header className={`site-header${isScrolled ? " is-scrolled" : ""}`}>
      <div className="site-header-inner">
        <Link className="brand-lockup" href="/" aria-label={`${content.brand.acronym} home`}>
          <img
            className="brand-logo-image"
            src="/upload/img%20(110).jpeg"
            alt=""
          />
          <strong>{content.brand.acronym}</strong>
        </Link>
        <NavigationDropdowns
          className="desktop-nav"
          label="Main navigation"
        />
        <div className="header-actions">
          <SiteSearch items={searchItems} />
          <Link className="header-login" href="/admin">
            Log in
          </Link>
          <Link className="button button-small header-cta" href="/get-involved#donate">
            Donate
          </Link>
        </div>
        <div className="mobile-nav">
          <button
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-controls="mobile-navigation-panel"
            className="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen((open) => !open)}
            type="button"
          >
            <span aria-hidden="true">☰</span>
          </button>
          {mobileMenuOpen && (
            <>
              <button
                aria-label="Close navigation menu"
                className="mobile-menu-backdrop"
                onClick={() => setMobileMenuOpen(false)}
                type="button"
              />
              <div className="mobile-nav-panel" id="mobile-navigation-panel">
              <NavigationDropdowns
                className="mobile-nav-groups"
                label="Mobile navigation"
                mobile
                onNavigate={() => setMobileMenuOpen(false)}
              />
              <nav className="mobile-nav-utility" aria-label="More pages">
                <Link href="/gallery" onClick={() => setMobileMenuOpen(false)}>Community gallery</Link>
                <Link href="/resources" onClick={() => setMobileMenuOpen(false)}>Resources</Link>
                <Link className="mobile-donate" href="/get-involved#donate" onClick={() => setMobileMenuOpen(false)}>Donate</Link>
                <Link href="/admin" onClick={() => setMobileMenuOpen(false)}>Log in</Link>
              </nav>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ content }: { content: SiteContent }) {
  return (
    <footer className="site-footer">
      <div className="footer-callout">
        <div className="container footer-callout-inner">
          <div>
            <p className="eyebrow footer-eyebrow">Stand with communities</p>
            <h2>Justice grows when people come together.</h2>
          </div>
          <Link className="button footer-callout-button" href="/get-involved">
            Get involved <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
      <div className="container footer-main">
        <div className="footer-brand">
          <img
            className="footer-logo"
            src="/upload/img%20(110).jpeg"
            alt="J-RENO"
          />
          <p className="footer-acronym">{content.brand.acronym}</p>
          <p className="footer-name">{content.brand.name}</p>
        </div>
        <div className="footer-mobile-links">
          <details>
            <summary>Explore J-RENO</summary>
            <nav aria-label="Footer explore links">
              <Link href="/about">Our story</Link>
              <Link href="/programs">What we do</Link>
              <Link href="/blog">News &amp; stories</Link>
              <Link href="/gallery">Community gallery</Link>
              <Link href="/areas">Where we work</Link>
            </nav>
          </details>
          <details>
            <summary>Take action</summary>
            <nav aria-label="Footer action links">
              <Link href="/get-involved">How to help</Link>
              <Link href="/get-involved#join-us">Join us</Link>
              <Link href="/get-involved#donate">Donation information</Link>
              <Link href="/resources">Resources</Link>
              <Link href="/admin">Admin</Link>
            </nav>
          </details>
          <details>
            <summary>Visit or contact us</summary>
            <address>
              <p>{content.contact.address}</p>
              <a href={`mailto:${content.contact.email}`}>{content.contact.email}</a>
              <a href={`tel:${content.contact.phone.replace(/[^\d+]/g, "")}`}>
                {content.contact.phone}
              </a>
            </address>
          </details>
        </div>
        <div className="footer-column">
          <h3>Explore J-RENO</h3>
          <Link href="/about">Our story</Link>
          <Link href="/programs">What we do</Link>
          <Link href="/blog">News &amp; stories</Link>
          <Link href="/gallery">Community gallery</Link>
          <Link href="/areas">Where we work</Link>
        </div>
        <div className="footer-column">
          <h3>Take action</h3>
          <Link href="/get-involved">How to help</Link>
          <Link href="/get-involved#join-us">Join us</Link>
          <Link href="/get-involved#donate">Donation information</Link>
          <Link href="/resources">Resources</Link>
          <Link href="/admin">Admin</Link>
        </div>
        <address className="footer-contact">
          <h3>Visit or contact us</h3>
          <p>{content.contact.address}</p>
          <a href={`mailto:${content.contact.email}`}>{content.contact.email}</a>
          <a href={`tel:${content.contact.phone.replace(/[^\d+]/g, "")}`}>
            {content.contact.phone}
          </a>
          <div className="footer-social" aria-label="Social media and sharing links">
            <a
              aria-label="Share J-RENO on Facebook"
              href="https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fwww.j-reno.org%2F"
              rel="noopener noreferrer"
              target="_blank"
              title="Share on Facebook"
            >
              f
            </a>
            <a
              aria-label="Share J-RENO on LinkedIn"
              href="https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fwww.j-reno.org%2F"
              rel="noopener noreferrer"
              target="_blank"
              title="Share on LinkedIn"
            >
              in
            </a>
            <a
              aria-label="Share J-RENO on X"
              href="https://x.com/intent/post?text=J-RENO&url=https%3A%2F%2Fwww.j-reno.org%2F"
              rel="noopener noreferrer"
              target="_blank"
              title="Share on X"
            >
              𝕏
            </a>
            <a
              aria-label="Share J-RENO on WhatsApp"
              href="https://wa.me/?text=J-RENO%20https%3A%2F%2Fwww.j-reno.org%2F"
              rel="noopener noreferrer"
              target="_blank"
              title="Share on WhatsApp"
            >
              wa
            </a>
          </div>
        </address>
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
      <SiteHeader content={content} />
      {children}
      <SiteFooter content={content} />
      <NewsletterPopup email={content.contact.email} />
    </>
  );
}
