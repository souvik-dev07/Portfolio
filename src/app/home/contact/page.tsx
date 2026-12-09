"use client";

import Link from "next/link";
import { useState } from "react";
import TextReveal from "@/components/TextReveal";
import TerminalPrompt from "@/components/TerminalPrompt";

type FormState = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

type FormErrors = Partial<Record<keyof FormState, string>>;

function Contact() {
  const [formState, setFormState] = useState<FormState>({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleChange =
    (field: keyof FormState) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setFormState((prev) => ({ ...prev, [field]: event.target.value }));
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    };

  const sanitizeSingleLine = (value: string) =>
    value.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "").replace(/[\r\n]+/g, " ").trim();

  const sanitizeMessage = (value: string) =>
    value.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "").trim();

  const validate = (): FormState | null => {
    const sanitized: FormState = {
      name: sanitizeSingleLine(formState.name),
      email: sanitizeSingleLine(formState.email).toLowerCase(),
      subject: sanitizeSingleLine(formState.subject),
      message: sanitizeMessage(formState.message),
    };

    const nextErrors: FormErrors = {};
    if (!sanitized.name) {
      nextErrors.name = "Please enter your name";
    } else if (sanitized.name.length < 2 || sanitized.name.length > 100) {
      nextErrors.name = "Name must be between 2 and 100 characters";
    }

    if (!sanitized.email) {
      nextErrors.email = "Please enter your email address";
    } else if (sanitized.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sanitized.email)) {
      nextErrors.email = "Please enter a valid email address";
    }

    if (!sanitized.subject) {
      nextErrors.subject = "Please enter a subject";
    } else if (sanitized.subject.length < 2 || sanitized.subject.length > 150) {
      nextErrors.subject = "Subject must be between 2 and 150 characters";
    }

    if (!sanitized.message) {
      nextErrors.message = "Please enter your message";
    } else if (sanitized.message.length < 10 || sanitized.message.length > 5000) {
      nextErrors.message = "Message must be between 10 and 5000 characters";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0 ? sanitized : null;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const sanitizedPayload = validate();
    if (!sanitizedPayload || sending) return;

    setSending(true);
    setSubmitted(false);
    setSubmitError(null);

    try {
      const response = await fetch("/api/send-mail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sanitizedPayload),
      });

      const data = (await response.json().catch(() => ({}))) as { error?: string };

      if (!response.ok) {
        setSubmitError(data.error || "Failed to send message. Please try again.");
        return;
      }

      setSubmitted(true);
      setFormState({ name: "", email: "", subject: "", message: "" });
    } catch {
      setSubmitError("Network error. Please try again or email directly.");
    } finally {
      setSending(false);
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText("souvik.dev07@gmail.com");
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback if clipboard API is unavailable
    }
  };

  return (
    <div className="relative flex flex-col grow">
      {/* Linux prompt at top left */}
      <TerminalPrompt command="contact" />

      <header className="mt-1.5 mb-3">
        <TextReveal
          text="Contact"
          className="text-2xl sm:text-3xl font-sans font-semibold tracking-tight text-foreground"
        />
        <p className="mt-0.5 text-xs sm:text-sm font-sans text-muted leading-relaxed max-w-[65ch]">
          Reach out for software engineering opportunities, contract projects, or technical collaboration.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-12 grow items-start">
        {/* Contact Form Section */}
        <section
          className="lg:col-span-7 rounded-xl border border-border bg-surface/80 p-4 sm:p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)]"
        >
          <h2 className="text-base sm:text-lg font-sans font-semibold text-foreground mb-3">
            Send a Message
          </h2>

          <form onSubmit={handleSubmit} noValidate className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-sans font-medium text-foreground mb-1">
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  autoComplete="name"
                  placeholder="e.g. Alex Chen"
                  value={formState.name}
                  onChange={handleChange("name")}
                  className={`w-full rounded-lg border bg-surface-secondary/40 px-3 py-1.5 text-xs font-sans text-foreground placeholder:text-muted/60 focus:outline-none focus:border-command focus:ring-1 focus:ring-command ${
                    errors.name ? "border-danger/70 ring-1 ring-danger/60" : "border-border"
                  }`}
                />
                {errors.name && <p className="mt-1 text-[11px] text-danger font-sans">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-xs font-sans font-medium text-foreground mb-1">
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  autoComplete="email"
                  placeholder="e.g. alex@example.com"
                  value={formState.email}
                  onChange={handleChange("email")}
                  className={`w-full rounded-lg border bg-surface-secondary/40 px-3 py-1.5 text-xs font-sans text-foreground placeholder:text-muted/60 focus:outline-none focus:border-command focus:ring-1 focus:ring-command ${
                    errors.email ? "border-danger/70 ring-1 ring-danger/60" : "border-border"
                  }`}
                />
                {errors.email && <p className="mt-1 text-[11px] text-danger font-sans">{errors.email}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="contact-subject" className="block text-xs font-sans font-medium text-foreground mb-1">
                Subject
              </label>
              <input
                id="contact-subject"
                type="text"
                placeholder="e.g. Fullstack Engineer Role / Project Inquiry"
                value={formState.subject}
                onChange={handleChange("subject")}
                className={`w-full rounded-lg border bg-surface-secondary/40 px-3 py-1.5 text-xs font-sans text-foreground placeholder:text-muted/60 focus:outline-none focus:border-command focus:ring-1 focus:ring-command ${
                  errors.subject ? "border-danger/70 ring-1 ring-danger/60" : "border-border"
                }`}
              />
              {errors.subject && <p className="mt-1 text-[11px] text-danger font-sans">{errors.subject}</p>}
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-xs font-sans font-medium text-foreground mb-1">
                Message
              </label>
              <textarea
                id="contact-message"
                rows={3}
                placeholder="Describe your role, project, or question..."
                value={formState.message}
                onChange={handleChange("message")}
                className={`w-full rounded-lg border bg-surface-secondary/40 px-3 py-1.5 text-xs font-sans text-foreground placeholder:text-muted/60 focus:outline-none focus:border-command focus:ring-1 focus:ring-command leading-relaxed ${
                  errors.message ? "border-danger/70 ring-1 ring-danger/60" : "border-border"
                }`}
              />
              {errors.message && <p className="mt-1 text-[11px] text-danger font-sans">{errors.message}</p>}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-[11px] text-muted font-sans">
                Opens your default email client to send directly.
              </p>
              <button
                type="submit"
                disabled={sending}
                className="rounded-lg bg-accent text-accent-foreground px-4 py-2 text-xs font-sans font-semibold hover:bg-accent-hover transition shadow-[0_2px_12px_rgba(214,56,37,0.3)] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {sending ? "Sending..." : "Send Message →"}
              </button>
            </div>

            {submitError && (
              <div
                role="alert"
                className="rounded-lg border border-red-500/40 bg-red-500/15 p-3 text-xs font-sans text-foreground"
              >
                {submitError} You can also write directly to{" "}
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="font-mono text-command underline ml-1 cursor-pointer"
                >
                  souvik.dev07@gmail.com
                </button>
                .
              </div>
            )}

            {submitted && (
              <div
                role="status"
                className="rounded-lg border border-command/40 bg-command/15 p-3 text-xs font-sans text-foreground"
              >
                Message sent successfully! Thanks for reaching out.
              </div>
            )}
          </form>
        </section>

        {/* Direct Channels Sidebar */}
        <aside className="lg:col-span-5 flex flex-col gap-4">
          <div className="rounded-xl border border-border bg-surface/80 p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)]">
            <h2 className="text-xs uppercase tracking-wider text-muted font-sans font-semibold pb-3 border-b border-border">
              Direct Channels
            </h2>

            <div className="mt-4 space-y-3">
              <div className="rounded-lg border border-border bg-surface-secondary/30 p-3.5">
                <p className="text-xs font-sans text-muted">Email</p>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <a
                    href="mailto:souvik.dev07@gmail.com"
                    className="text-sm font-mono text-foreground hover:text-command truncate"
                  >
                    souvik.dev07@gmail.com
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="rounded border border-border px-2 py-0.5 text-xs font-mono text-muted hover:text-foreground shrink-0 cursor-pointer"
                  >
                    {copied ? "Copied!" : "Copy"}
                  </button>
                </div>
              </div>

              <div className="rounded-lg border border-border bg-surface-secondary/30 p-3.5">
                <p className="text-xs font-sans text-muted">GitHub</p>
                <div className="mt-1">
                  <Link
                    href="https://github.com/souvik-dev07"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-mono text-command hover:underline inline-flex items-center gap-1"
                  >
                    github.com/souvik-dev07 ↗
                  </Link>
                </div>
              </div>

              <div className="rounded-lg border border-border bg-surface-secondary/30 p-3.5">
                <p className="text-xs font-sans text-muted">LinkedIn</p>
                <div className="mt-1">
                  <Link
                    href="https://linkedin.com/in/souvik-karmakar"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-mono text-command hover:underline inline-flex items-center gap-1"
                  >
                    linkedin.com/in/souvik-karmakar ↗
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default Contact;
