"use client";

import Link from "next/link";
import React, { useState } from "react";
import { localeHref } from "@/lib/i18n";
import { useLocale } from "@/components/Providers";
import { StudioModals } from "@/components/studio/StudioModals";

export function ContactPageView() {
  const { locale, copy } = useLocale();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setFieldErrors({});

    const clientErrors: Record<string, string> = {};
    if (!name.trim()) clientErrors.name = "Enter your name.";
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      clientErrors.email = "Enter a valid email address.";
    }
    if (!subject.trim()) clientErrors.subject = "Enter a subject.";
    if (message.trim().length < 10) {
      clientErrors.message = "Message must be at least 10 characters.";
    }
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setErrorMsg("Please correct the highlighted fields.");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = (await res.json()) as {
        message?: string;
        error?: string;
        fieldErrors?: Record<string, string>;
      };
      if (!res.ok) {
        setFieldErrors(data.fieldErrors ?? {});
        setErrorMsg(data.error ?? "Could not send message.");
      } else {
        setSuccessMsg(data.message ?? "Message received.");
        setName("");
        setEmail("");
        setSubject("");
        setMessage("");
      }
    } catch {
      setErrorMsg("Network error submitting contact form.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container" style={{ padding: "36px 16px 64px", maxWidth: 920 }}>
      <h1 style={{ fontSize: "clamp(2rem, 4vw, 2.7rem)", marginBottom: 10 }}>
        {copy.contact.title}
      </h1>
      <p style={{ color: "var(--ink-muted)", marginBottom: 28 }}>{copy.contact.subtitle}</p>

      <div className="split-compare-grid">
        <section className="editorial-card">
          <h2 style={{ margin: 0 }}>{copy.contact.formTitle}</h2>
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="contact-name" className="form-label">
                <span>{copy.contact.nameLabel}</span>
                <span style={{ color: "var(--ink-muted)", fontWeight: 400 }}>{name.length}/100</span>
              </label>
              <input
                id="contact-name"
                className="input-control"
                maxLength={100}
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              {fieldErrors.name && (
                <span style={{ color: "var(--danger)", fontSize: "0.86rem" }}>
                  {fieldErrors.name}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="contact-email" className="form-label">
                <span>{copy.contact.emailLabel}</span>
                <span style={{ color: "var(--ink-muted)", fontWeight: 400 }}>{email.length}/255</span>
              </label>
              <input
                id="contact-email"
                type="email"
                className="input-control"
                maxLength={255}
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {fieldErrors.email && (
                <span style={{ color: "var(--danger)", fontSize: "0.86rem" }}>
                  {fieldErrors.email}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="contact-subject" className="form-label">
                <span>{copy.contact.subjectLabel}</span>
                <span style={{ color: "var(--ink-muted)", fontWeight: 400 }}>{subject.length}/150</span>
              </label>
              <input
                id="contact-subject"
                className="input-control"
                maxLength={150}
                placeholder="Short summary of your issue"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
              {fieldErrors.subject && (
                <span style={{ color: "var(--danger)", fontSize: "0.86rem" }}>
                  {fieldErrors.subject}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="contact-message" className="form-label">
                <span>{copy.contact.messageLabel}</span>
                <span style={{ color: "var(--ink-muted)", fontWeight: 400 }}>{message.length}/2000</span>
              </label>
              <textarea
                id="contact-message"
                className="textarea-control"
                maxLength={2000}
                placeholder="Describe your question or feedback (minimum 10 characters)"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              {fieldErrors.message && (
                <span style={{ color: "var(--danger)", fontSize: "0.86rem" }}>
                  {fieldErrors.message}
                </span>
              )}
            </div>

            {errorMsg && (
              <div role="alert" className="status-banner status-error" style={{ marginBottom: 12 }}>
                {errorMsg}
              </div>
            )}
            {successMsg && (
              <div role="status" className="status-banner status-success" style={{ marginBottom: 12 }}>
                {successMsg}
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={busy}>
              {busy ? copy.contact.sending : copy.contact.submitButton}
            </button>
          </form>
        </section>

        <aside style={{ display: "grid", gap: 16, alignContent: "start" }}>
          <div className="editorial-card">
            <h3 style={{ margin: 0 }}>Email</h3>
            <p style={{ margin: 0, color: "var(--ink-muted)" }}>
              Direct support address placeholder: <code>support@scriptsheet.local</code>
            </p>
          </div>
          <div className="editorial-card">
            <h3 style={{ margin: 0 }}>Editor FAQ</h3>
            <p style={{ margin: 0, color: "var(--ink-muted)" }}>
              Find formatting, margin, and export answers in the guide.
            </p>
            <div>
              <Link href={localeHref(locale, "/how-to-use#faq")} className="btn btn-compact">
                Check our FAQ section
              </Link>
            </div>
          </div>
        </aside>
      </div>

      <StudioModals />
    </div>
  );
}
