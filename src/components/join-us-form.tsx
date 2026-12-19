"use client";

import { useState, type FormEvent } from "react";

export function JoinUsForm({ email }: { email: string }) {
  const [status, setStatus] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const body = [
      `Name: ${formData.get("name")}`,
      `Email: ${formData.get("email")}`,
      `I'm interested in: ${formData.get("interest")}`,
      "",
      "Message:",
      formData.get("message"),
    ].join("\n");
    const mailto = `mailto:${email}?subject=${encodeURIComponent(
      "I would like to join J-RENO",
    )}&body=${encodeURIComponent(body)}`;

    window.location.assign(mailto);
    setStatus(
      "Your email app should open with a draft. Send it there to complete your message.",
    );
  }

  return (
    <form
      action={`mailto:${email}`}
      className="join-form"
      encType="text/plain"
      method="post"
      onSubmit={handleSubmit}
    >
      <label className="join-field">
        Your name
        <input autoComplete="name" name="name" required />
      </label>
      <label className="join-field">
        Email address
        <input autoComplete="email" name="email" required type="email" />
      </label>
      <label className="join-field">
        How would you like to help?
        <select defaultValue="Volunteering" name="interest">
          <option>Volunteering</option>
          <option>Partnership</option>
          <option>Donation information</option>
          <option>Other</option>
        </select>
      </label>
      <label className="join-field join-field-full">
        A short message
        <textarea maxLength={2000} name="message" required rows={4} />
      </label>
      <button className="button button-dark" type="submit">
        Continue in email <span aria-hidden="true">→</span>
      </button>
      <p className="join-form-note">
        This opens your email app; this website does not send or store your
        message. If it does not open, email{" "}
        <a href={`mailto:${email}`}>{email}</a>.
      </p>
      <p aria-live="polite" className="join-form-status" role="status">
        {status}
      </p>
    </form>
  );
}
