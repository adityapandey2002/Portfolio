import { NextResponse } from 'next/server';
import {
  escapeHtml,
  validateContactInput,
  type RawContactInput,
} from '@/lib/contactValidation';
import { isSet } from '@/lib/env';
import { profile } from '@/lib/data/profile';
import {
  createAdminClient,
  createAnonServerClient,
  isSupabaseConfigured,
} from '@/lib/supabase';

export const dynamic = 'force-dynamic';

const RESEND_ENDPOINT = 'https://api.resend.com/emails';
const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const REQUEST_TIMEOUT_MS = 8000;

// Lightweight per-IP rate limit (6 submissions / 10 minutes) to prevent relay abuse.
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_HITS = 6;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipHits.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_HITS) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  // Keep map bounded in long-lived runtimes.
  if (ipHits.size > 500) {
    for (const [key, timestamps] of ipHits) {
      if (timestamps.every((ts) => now - ts >= RATE_WINDOW_MS)) {
        ipHits.delete(key);
      }
    }
  }
  return false;
}

function getClientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0]?.trim() || 'unknown';
  return req.headers.get('x-real-ip')?.trim() || 'unknown';
}

export async function POST(req: Request) {
  let body: RawContactInput;
  try {
    const parsed: unknown = await req.json();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return NextResponse.json({ ok: false, reason: 'invalid-body' }, { status: 400 });
    }
    body = parsed as RawContactInput;
  } catch {
    return NextResponse.json({ ok: false, reason: 'invalid-body' }, { status: 400 });
  }

  const validation = validateContactInput(body);
  if (!validation.ok) {
    return NextResponse.json({ ok: false, reason: validation.reason }, { status: 400 });
  }

  if (validation.isSpam) {
    return NextResponse.json({ ok: true, via: 'filtered' });
  }

  if (isRateLimited(getClientIp(req))) {
    return NextResponse.json({ ok: false, reason: 'rate-limited' }, { status: 429 });
  }

  const { name, email, phone, category, message } = validation.data;
  const deliveredVia: string[] = [];
  let anyConfigured = false;

  // 1 · Resend → reliable server-side transactional email API (works cleanly on Vercel/Node).
  const resendKey = process.env.RESEND_API_KEY;
  if (isSet(resendKey)) {
    anyConfigured = true;
    const toEmail = isSet(process.env.CONTACT_TO_EMAIL)
      ? process.env.CONTACT_TO_EMAIL.trim()
      : profile.emails.personal;
    const fromEmail = isSet(process.env.RESEND_FROM_EMAIL)
      ? process.env.RESEND_FROM_EMAIL.trim()
      : 'Portfolio Contact <onboarding@resend.dev>';

    try {
      const html = `
        <div style="font-family:system-ui,-apple-system,sans-serif;line-height:1.6;color:#1a1a1a">
          <h2 style="margin:0 0 12px">New Portfolio Message</h2>
          <p><strong>Name:</strong> ${escapeHtml(name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          <p><strong>Phone:</strong> ${escapeHtml(phone || 'Not provided')}</p>
          <p><strong>Topic:</strong> ${escapeHtml(category)}</p>
          <hr style="border:none;border-top:1px solid #ddd;margin:16px 0" />
          <p style="white-space:pre-wrap">${escapeHtml(message)}</p>
        </div>
      `;
      const text = [
        `Name: ${name}`,
        `Email: ${email}`,
        `Phone: ${phone || 'Not provided'}`,
        `Topic: ${category}`,
        '',
        message,
      ].join('\n');

      const res = await fetch(RESEND_ENDPOINT, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey.trim()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: email,
          subject: `Portfolio enquiry · ${category}`,
          html,
          text,
        }),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });

      if (res.ok) {
        deliveredVia.push('resend');
      } else {
        const errBody = await res.text().catch(() => '');
        console.error('[contact] resend rejected:', res.status, errBody.slice(0, 300));
      }
    } catch (error) {
      console.error('[contact] resend failed:', error);
    }
  }

  // 2 · Web3Forms → direct inbox relay when WEB3FORMS_ACCESS_KEY is configured.
  const web3formsKey = process.env.WEB3FORMS_ACCESS_KEY;
  if (isSet(web3formsKey) && deliveredVia.length === 0) {
    anyConfigured = true;
    try {
      const res = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'User-Agent': 'AdityaPandeyPortfolio/2.0',
        },
        body: JSON.stringify({
          access_key: web3formsKey.trim(),
          subject: `Portfolio enquiry · ${category}`,
          from_name: 'Aditya Pandey Portfolio',
          replyto: email,
          name,
          email,
          phone: phone || 'not provided',
          category,
          message,
          botcheck: '',
        }),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      const result = (await res.json().catch(() => null)) as { success?: boolean } | null;
      if (res.ok && result?.success) {
        deliveredVia.push('web3forms');
      } else {
        console.error('[contact] web3forms rejected:', res.status, result);
      }
    } catch (error) {
      console.error('[contact] web3forms failed:', error);
    }
  }

  // 3 · Supabase → stores submission in `contact_submissions` (uses service role if set,
  //     otherwise falls back to anon client using the `contact_submissions_anon_insert` RLS policy).
  const supabase = createAdminClient() ?? createAnonServerClient();
  if (supabase) {
    anyConfigured = true;
    const { error } = await supabase
      .from('contact_submissions')
      .insert({ name, email, phone, category, message });

    if (!error) {
      deliveredVia.push('supabase');
    } else {
      console.error('[contact] supabase insert failed:', error.message);
    }
  }

  if (deliveredVia.length > 0) {
    return NextResponse.json({ ok: true, via: deliveredVia.join('+') });
  }

  const configured = anyConfigured || isSupabaseConfigured();
  return NextResponse.json(
    { ok: false, reason: configured ? 'delivery-failed' : 'not-configured' },
    { status: 503 },
  );
}
