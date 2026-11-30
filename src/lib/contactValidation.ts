export interface RawContactInput {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  category?: unknown;
  message?: unknown;
  website?: unknown;
}

export interface SanitizedContactInput {
  name: string;
  email: string;
  phone: string;
  category: string;
  message: string;
}

export type ContactErrorReason =
  | 'invalid-body'
  | 'missing-fields'
  | 'too-long'
  | 'bad-email'
  | 'rate-limited'
  | 'not-configured'
  | 'delivery-failed';

export type ContactValidationResult =
  | { ok: true; isSpam: true }
  | { ok: true; isSpam: false; data: SanitizedContactInput }
  | { ok: false; reason: 'missing-fields' | 'too-long' | 'bad-email' };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Strip CR/LF control characters to prevent email header injection. */
export function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

/** Escape untrusted text before placing it inside an HTML email template. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

/** Validate and sanitize raw contact form input on both client and server. */
export function validateContactInput(raw: RawContactInput): ContactValidationResult {
  // Silent honeypot check: bots often fill hidden "website" fields.
  if (asString(raw.website).trim().length > 0) {
    return { ok: true, isSpam: true };
  }

  const name = stripHeaderBreaks(asString(raw.name));
  const email = stripHeaderBreaks(asString(raw.email));
  const phone = stripHeaderBreaks(asString(raw.phone));
  const category = stripHeaderBreaks(asString(raw.category)) || 'General enquiry';
  const message = asString(raw.message).trim();

  if (!name || !email || !message) {
    return { ok: false, reason: 'missing-fields' };
  }

  if (
    name.length > 120 ||
    email.length > 200 ||
    phone.length > 40 ||
    category.length > 120 ||
    message.length > 4000
  ) {
    return { ok: false, reason: 'too-long' };
  }

  if (!EMAIL_RE.test(email)) {
    return { ok: false, reason: 'bad-email' };
  }

  return {
    ok: true,
    isSpam: false,
    data: { name, email, phone, category, message },
  };
}

export function getContactErrorMessage(reason?: string): string {
  switch (reason) {
    case 'missing-fields':
      return 'Please fill in your name, email address, and message before sending.';
    case 'bad-email':
      return 'Please enter a valid email address (for example, name@example.com).';
    case 'too-long':
      return 'One of the fields is too long. Please shorten your message and try again.';
    case 'rate-limited':
      return 'Too many messages sent in a short time. Please wait a minute or email me directly.';
    case 'not-configured':
      return 'Direct form email relay is not configured on this preview server yet — use one of the pre-filled direct options below so your message isn’t lost.';
    default:
      return 'The automated email relay is temporarily unavailable. Use one of the pre-filled direct options below to send your message immediately.';
  }
}

export function formatDirectMessageBody(input: {
  name: string;
  email: string;
  phone?: string;
  category: string;
  message: string;
}): string {
  const name = input.name.trim() || 'A visitor';
  const email = input.email.trim();
  const phone = input.phone?.trim();
  const contactLine = [email, phone].filter(Boolean).join(' · ');
  return `${input.message.trim()}\n\n— ${name}${contactLine ? ` (${contactLine})` : ''}\nTopic: ${input.category}`;
}

export function buildMailtoUrl(
  toEmail: string,
  input: { name: string; email: string; phone?: string; category: string; message: string },
): string {
  const subject = encodeURIComponent(
    `Portfolio message from ${stripHeaderBreaks(input.name) || 'a visitor'} · ${stripHeaderBreaks(input.category)}`,
  );
  const body = encodeURIComponent(formatDirectMessageBody(input));
  return `mailto:${toEmail}?subject=${subject}&body=${body}`;
}

export function buildGmailComposeUrl(
  toEmail: string,
  input: { name: string; email: string; phone?: string; category: string; message: string },
): string {
  const subject = encodeURIComponent(
    `Portfolio message from ${stripHeaderBreaks(input.name) || 'a visitor'} · ${stripHeaderBreaks(input.category)}`,
  );
  const body = encodeURIComponent(formatDirectMessageBody(input));
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(toEmail)}&su=${subject}&body=${body}`;
}

export const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';

/** True when a Web3Forms access key is present and not a placeholder example value. */
export function isValidWeb3FormsKey(value?: string): value is string {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  return !/^your[-_]/i.test(trimmed);
}

/**
 * Resolve the public Web3Forms form key from either NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY
 * or WEB3FORMS_ACCESS_KEY (already configured under that name on Vercel).
 */
export function resolveWeb3FormsKey(env: {
  NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY?: string;
  WEB3FORMS_ACCESS_KEY?: string;
}): string {
  if (isValidWeb3FormsKey(env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY)) {
    return env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY.trim();
  }
  if (isValidWeb3FormsKey(env.WEB3FORMS_ACCESS_KEY)) {
    return env.WEB3FORMS_ACCESS_KEY.trim();
  }
  return '';
}

/** Build a Web3Forms multipart FormData payload for browser-direct submission (avoids free-tier server 403 blocks). */
export function buildWeb3FormsFormData(
  accessKey: string,
  data: SanitizedContactInput,
): FormData {
  const fd = new FormData();
  fd.append('access_key', accessKey.trim());
  fd.append('subject', `Portfolio enquiry · ${data.category}`);
  fd.append('from_name', 'Aditya Pandey Portfolio');
  fd.append('replyto', data.email);
  fd.append('name', data.name);
  fd.append('email', data.email);
  fd.append('phone', data.phone || 'not provided');
  fd.append('category', data.category);
  fd.append('message', data.message);
  fd.append('botcheck', '');
  return fd;
}

export function buildWhatsAppUrl(
  phoneDigits: string,
  input: { name: string; email: string; phone?: string; category: string; message: string },
): string {
  const digits = phoneDigits.replace(/\D/g, '');
  const text = encodeURIComponent(
    `Hi Aditya, reaching out via your portfolio (${input.category}):\n\n${formatDirectMessageBody(input)}`,
  );
  return `https://wa.me/${digits}?text=${text}`;
}
