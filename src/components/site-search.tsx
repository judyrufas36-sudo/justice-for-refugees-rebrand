"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export type SiteSearchItem = {
  title: string;
  description: string;
  href: string;
  category: string;
};

export function SiteSearch({ items }: { items: SiteSearchItem[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const results = normalizedQuery
    ? items
        .filter((item) =>
          `${item.title} ${item.description} ${item.category}`
            .toLocaleLowerCase()
            .includes(normalizedQuery),
        )
        .slice(0, 7)
    : [];

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  function closeSearch() {
    setIsOpen(false);
    toggleRef.current?.focus();
  }

  return (
    <div className="site-search">
      <button
        aria-controls="site-search-panel"
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close search" : "Search"}
        className="header-search-toggle"
        onClick={() => (isOpen ? closeSearch() : setIsOpen(true))}
        ref={toggleRef}
        type="button"
      >
        {isOpen ? (
          <span aria-hidden="true">×</span>
        ) : (
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <circle cx="10.8" cy="10.8" r="6.8" />
            <path d="m16 16 5 5" />
          </svg>
        )}
      </button>
      <div
        aria-label="Site search"
        className="search-panel"
        hidden={!isOpen}
        id="site-search-panel"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            closeSearch();
          }
        }}
        role="search"
      >
        <label className="search-panel-label" htmlFor="site-search-input">
          Search J-RENO
        </label>
        <input
          autoComplete="off"
          id="site-search-input"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Try legal aid or community stories"
          ref={inputRef}
          type="search"
          value={query}
        />
        {!normalizedQuery ? (
          <p className="search-panel-hint">
            Search programs, stories, resources, and more.
          </p>
        ) : results.length ? (
          <ul className="search-results">
            {results.map((item, index) => (
              <li key={`${item.href}-${item.title}-${index}`}>
                <Link
                  className="search-result"
                  href={item.href}
                  onClick={closeSearch}
                >
                  <span>{item.category}</span>
                  <strong>{item.title}</strong>
                  <small>{item.description}</small>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="search-panel-hint" role="status">
            No results found. Try another search.
          </p>
        )}
      </div>
    </div>
  );
}
