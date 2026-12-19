"use client";

import { useEffect, useState, type FormEvent } from "react";

const dismissedKey = "j-reno-newsletter-dismissed";

export function NewsletterPopup({ email }: { email: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(dismissedKey) === "true") {
        return;
      }
    } catch (error) {
      console.error("Could not check newsletter popup session state.", error);
    }

    const timer = window.setTimeout(() => setIsOpen(true), 12000);
    return () => window.clearTimeout(timer);
  }, []);

  function dismiss() {
    try {
      window.sessionStorage.setItem(dismissedKey, "true");
    } catch (error) {
      console.error("Could not save newsletter popup session state.", error);
    }
    setIsOpen(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const subscriberEmail = String(formData.get("email") ?? "");
    const subject = encodeURIComponent("J-RENO newsletter subscription request");
    const body = encodeURIComponent(
      `Please add ${subscriberEmail} to the J-RENO newsletter mailing list.`,
    );

    window.location.assign(`mailto:${email}?subject=${subject}&body=${body}`);
    setStatus(
      "Your email app should open with a request. Send it there to complete your subscription request.",
    );
    try {
      window.sessionStorage.setItem(dismissedKey, "true");
    } catch (error) {
      console.error("Could not save newsletter popup session state.", error);
    }
  }

  if (!isOpen) {
    return null;
  }

  return (
    <aside
      className="newsletter-popup"
      role="dialog"
      aria-labelledby="newsletter-title"
      aria-modal="false"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          dismiss();
        }
      }}
    >
      <button
        aria-label="Close newsletter sign-up"
        className="newsletter-close"
        onClick={dismiss}
        type="button"
      >
        ×
      </button>
      <p className="eyebrow">J-RENO updates</p>
      <h2 id="newsletter-title">Stories and news from our communities.</h2>
      <p>Get occasional updates about our work, programs, and community stories.</p>
      <form className="newsletter-form" onSubmit={handleSubmit}>
        <label htmlFor="newsletter-email">Email address</label>
        <div className="newsletter-form-row">
          <input
            autoComplete="email"
            id="newsletter-email"
            name="email"
            required
            type="email"
          />
          <button className="button button-dark" type="submit">
            Sign me up
          </button>
        </div>
      </form>
      <p className="newsletter-note">
        This opens your email app; you are not subscribed until you send the
        request. The website does not store your email.
      </p>
      <p aria-live="polite" className="newsletter-status" role="status">
        {status}
      </p>
    </aside>
  );
}
