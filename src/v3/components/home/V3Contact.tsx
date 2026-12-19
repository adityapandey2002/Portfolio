'use client';

import { useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { profile } from '@/lib/data/profile';
import {
  WEB3FORMS_ENDPOINT,
  buildGmailComposeUrl,
  buildMailtoUrl,
  buildWeb3FormsFormData,
  buildWhatsAppUrl,
  formatDirectMessageBody,
  getContactErrorMessage,
  isValidWeb3FormsKey,
  validateContactInput,
} from '@/lib/contactValidation';
import { V3Magnetic } from '@/v3/components/V3Magnetic';

const TOPICS = [
  'Data Analyst / Data Engineer Role',
  'Full-Stack / AI Engineering Role',
  'Public Health / Impact Collaboration',
  'Freelance / Project Consultation',
  'General Enquiry',
] as const;

interface V3ContactProps {
  web3formsKey?: string;
}

export function V3Contact({ web3formsKey = '' }: V3ContactProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState<string>(TOPICS[0]);
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot

  const [status, setStatus] = useState<'idle' | 'submitting' | 'sent' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);

  const clientWeb3Key = isValidWeb3FormsKey(web3formsKey)
    ? web3formsKey.trim()
    : isValidWeb3FormsKey(process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY)
      ? process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY.trim()
      : '';

  const draftPayload = { name, email, phone, category, message };

  const copyText = async (text: string, onDone: (v: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(text);
      onDone(true);
      window.setTimeout(() => onDone(false), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const validated = validateContactInput({
      name,
      email,
      phone,
      category,
      message,
      website,
    });

    if (!validated.ok) {
      setStatus('error');
      setErrorMsg(getContactErrorMessage(validated.reason));
      return;
    }

    if (validated.isSpam) {
      setStatus('sent');
      return;
    }

    setStatus('submitting');

    if (clientWeb3Key) {
      try {
        const res = await fetch(WEB3FORMS_ENDPOINT, {
          method: 'POST',
          body: buildWeb3FormsFormData(clientWeb3Key, validated.data),
          headers: { Accept: 'application/json' },
        });
        const json = (await res.json().catch(() => null)) as { success?: boolean } | null;
        if (res.ok && json?.success) {
          setStatus('sent');
          setName('');
          setEmail('');
          setPhone('');
          setMessage('');
          return;
        }
      } catch {
        // fall through to server relay
      }
    }

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(validated.data),
      });
      const json = (await res.json().catch(() => null)) as {
        ok?: boolean;
        reason?: string;
      } | null;

      if (res.ok && json?.ok) {
        setStatus('sent');
        setName('');
        setEmail('');
        setPhone('');
        setMessage('');
        return;
      }

      setStatus('error');
      setErrorMsg(getContactErrorMessage(json?.reason));
    } catch {
      setStatus('error');
      setErrorMsg(getContactErrorMessage('delivery-failed'));
    }
  };

  return (
    <section id="dispatch" className="v3-section scroll-mt-24">
      <div className="v3-container space-y-8">
        <div className="space-y-1.5">
          <span
            className="v3-mono text-[11px] font-semibold uppercase tracking-[0.18em] block"
            style={{ color: 'var(--v3-primary)' }}
          >
            07 &middot; Contact &amp; Direct Dispatch
          </span>
          <h2
            className="v3-display v3-section-h2 font-bold tracking-tight"
            style={{ color: 'var(--v3-ink)' }}
          >
            Start a Conversation
          </h2>
        </div>

        {/* V2-style 7/5 items-stretch Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left 7 cols: Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-7 v3-card p-6 sm:p-8 flex flex-col justify-between gap-5"
          >
            <div className="hidden" aria-hidden="true">
              <label htmlFor="v3-website">Website</label>
              <input
                id="v3-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="v3-name"
                    className="v3-mono block text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--v3-ink-2)' }}
                  >
                    Your Name *
                  </label>
                  <input
                    id="v3-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Recruiter or collaborator name"
                    className="min-h-[44px] w-full rounded-xl px-3.5 text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--v3-bg)',
                      color: 'var(--v3-ink)',
                      border: '1px solid var(--v3-line-strong)',
                    }}
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="v3-email"
                    className="v3-mono block text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--v3-ink-2)' }}
                  >
                    Email Address *
                  </label>
                  <input
                    id="v3-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@organization.com"
                    className="min-h-[44px] w-full rounded-xl px-3.5 text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--v3-bg)',
                      color: 'var(--v3-ink)',
                      border: '1px solid var(--v3-line-strong)',
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="v3-phone"
                    className="v3-mono block text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--v3-ink-2)' }}
                  >
                    Phone / WhatsApp
                  </label>
                  <input
                    id="v3-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 ..."
                    className="min-h-[44px] w-full rounded-xl px-3.5 text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--v3-bg)',
                      color: 'var(--v3-ink)',
                      border: '1px solid var(--v3-line-strong)',
                    }}
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="v3-topic"
                    className="v3-mono block text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--v3-ink-2)' }}
                  >
                    Topic
                  </label>
                  <select
                    id="v3-topic"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl px-3.5 text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--v3-bg)',
                      color: 'var(--v3-ink)',
                      border: '1px solid var(--v3-line-strong)',
                    }}
                  >
                    {TOPICS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="v3-message"
                  className="v3-mono block text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--v3-ink-2)' }}
                >
                  Message *
                </label>
                <textarea
                  id="v3-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share details about the role, project scope, or collaboration…"
                  className="w-full rounded-xl p-3.5 text-sm outline-none resize-y"
                  style={{
                    backgroundColor: 'var(--v3-bg)',
                    color: 'var(--v3-ink)',
                    border: '1px solid var(--v3-line-strong)',
                  }}
                />
              </div>

              {status === 'sent' && (
                <div
                  role="status"
                  className="rounded-xl p-4 text-xs sm:text-sm font-medium"
                  style={{
                    backgroundColor: 'var(--v3-primary-soft)',
                    color: 'var(--v3-primary)',
                    border: '1px solid var(--v3-primary)',
                  }}
                >
                  Message sent successfully. Aditya typically replies within 24 hours.
                </div>
              )}

              {status === 'error' && (
                <div
                  role="alert"
                  className="rounded-xl p-4 space-y-3"
                  style={{
                    backgroundColor: 'rgba(244, 63, 94, 0.1)',
                    border: '1px solid var(--v3-rose)',
                  }}
                >
                  <p className="text-xs sm:text-sm font-medium" style={{ color: 'var(--v3-ink)' }}>
                    {errorMsg}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={buildGmailComposeUrl(profile.emails.personal, draftPayload)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="v3-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 px-3 text-xs"
                    >
                      <span>Gmail</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    <a
                      href={buildWhatsAppUrl(profile.phone, draftPayload)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="v3-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 px-3 text-xs"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>WhatsApp</span>
                    </a>
                    <a
                      href={buildMailtoUrl(profile.emails.personal, draftPayload)}
                      className="v3-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 px-3 text-xs"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>Email App</span>
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(formatDirectMessageBody(draftPayload), setCopiedDraft)
                      }
                      className="v3-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 px-3 text-xs"
                    >
                      {copiedDraft ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedDraft ? 'Copied' : 'Copy Draft'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <V3Magnetic>
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="v3-btn-primary inline-flex min-h-[44px] items-center gap-2 px-6 py-2.5 text-sm disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  <span>{status === 'submitting' ? 'Sending…' : 'Send Message'}</span>
                </button>
              </V3Magnetic>
              <span className="v3-mono text-[11px]" style={{ color: 'var(--v3-ink-3)' }}>
                Typical reply within 24 hours
              </span>
            </div>
          </form>

          {/* Right 5 cols: High-contrast Direct Contact Details + Guiding Principle quote card */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <aside className="v3-anchor-panel rounded-2xl p-6 sm:p-7 flex-1 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="space-y-1">
                  <div
                    className="v3-mono text-[10px] font-semibold uppercase tracking-[0.18em]"
                    style={{ color: 'var(--v3-anchor-accent)' }}
                  >
                    Direct Contact Details
                  </div>
                  <h3
                    className="v3-display text-xl font-bold"
                    style={{ color: 'var(--v3-anchor-ink)' }}
                  >
                    Reach Aditya Directly
                  </h3>
                </div>

                <div className="space-y-2.5 text-xs sm:text-sm">
                  <div
                    className="flex items-center justify-between gap-3 rounded-xl p-3.5"
                    style={{
                      backgroundColor: 'var(--v3-anchor-tile)',
                      border: '1px solid var(--v3-anchor-tile-border)',
                    }}
                  >
                    <div className="min-w-0">
                      <div
                        className="v3-mono text-[10px] uppercase tracking-wider"
                        style={{ color: 'var(--v3-anchor-ink-3)' }}
                      >
                        Email
                      </div>
                      <a
                        href={`mailto:${profile.emails.personal}`}
                        className="block truncate font-semibold hover:underline"
                        style={{ color: 'var(--v3-anchor-ink)' }}
                      >
                        {profile.emails.personal}
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(profile.emails.personal, setCopiedEmail)}
                      aria-label="Copy email address"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                      style={{
                        backgroundColor: 'rgba(255,255,255,0.1)',
                        color: 'var(--v3-anchor-accent)',
                      }}
                    >
                      {copiedEmail ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    </button>
                  </div>

                  <div
                    className="flex items-center gap-3 rounded-xl p-3.5"
                    style={{
                      backgroundColor: 'var(--v3-anchor-tile)',
                      border: '1px solid var(--v3-anchor-tile-border)',
                    }}
                  >
                    <Phone
                      className="h-4 w-4 shrink-0"
                      style={{ color: 'var(--v3-anchor-accent)' }}
                    />
                    <div>
                      <div
                        className="v3-mono text-[10px] uppercase tracking-wider"
                        style={{ color: 'var(--v3-anchor-ink-3)' }}
                      >
                        Phone / WhatsApp
                      </div>
                      <a
                        href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                        className="font-semibold hover:underline"
                        style={{ color: 'var(--v3-anchor-ink)' }}
                      >
                        {profile.phone}
                      </a>
                    </div>
                  </div>

                  <div
                    className="flex items-center gap-3 rounded-xl p-3.5"
                    style={{
                      backgroundColor: 'var(--v3-anchor-tile)',
                      border: '1px solid var(--v3-anchor-tile-border)',
                    }}
                  >
                    <MapPin
                      className="h-4 w-4 shrink-0"
                      style={{ color: 'var(--v3-anchor-accent)' }}
                    />
                    <div>
                      <div
                        className="v3-mono text-[10px] uppercase tracking-wider"
                        style={{ color: 'var(--v3-anchor-ink-3)' }}
                      >
                        Location &amp; Availability
                      </div>
                      <div className="font-semibold" style={{ color: 'var(--v3-anchor-ink)' }}>
                        Araria &amp; Muzaffarpur, Bihar &middot; Remote-ready
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="v3-mono inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: 'var(--v3-anchor-accent)',
                    color: '#111827',
                  }}
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="v3-mono inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: 'var(--v3-anchor-tile)',
                    color: 'var(--v3-anchor-ink)',
                    border: '1px solid var(--v3-anchor-tile-border)',
                  }}
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </aside>

            <blockquote className="v3-card p-5 space-y-2">
              <div
                className="v3-mono text-[10px] font-semibold uppercase tracking-[0.16em]"
                style={{ color: 'var(--v3-primary)' }}
              >
                Guiding Principle
              </div>
              <p
                className="v3-serif italic text-sm leading-relaxed"
                style={{ color: 'var(--v3-ink)' }}
              >
                &ldquo;Good data work starts close to the people it represents — respect the field,
                clean rigorously, and ship systems people can actually rely on.&rdquo;
              </p>
            </blockquote>
          </div>
        </div>
      </div>
    </section>
  );
}
