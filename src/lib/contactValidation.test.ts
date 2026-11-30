import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGmailComposeUrl,
  buildMailtoUrl,
  buildWeb3FormsFormData,
  buildWhatsAppUrl,
  escapeHtml,
  getContactErrorMessage,
  isValidWeb3FormsKey,
  resolveWeb3FormsKey,
  stripHeaderBreaks,
  validateContactInput,
} from './contactValidation';

test('validateContactInput accepts valid trimmed submissions and strips header breaks', () => {
  const res = validateContactInput({
    name: '  Dr. Ramesh\r\nKumar  ',
    email: ' ramesh@clinic.org ',
    phone: ' +91 9876543210 ',
    category: 'Public Health Data & Systems',
    message: '  Let us discuss district MIS pipelines.  ',
  });

  assert.equal(res.ok, true);
  if (res.ok && !res.isSpam) {
    assert.equal(res.data.name, 'Dr. Ramesh Kumar');
    assert.equal(res.data.email, 'ramesh@clinic.org');
    assert.equal(res.data.phone, '+91 9876543210');
    assert.equal(res.data.message, 'Let us discuss district MIS pipelines.');
  }
});

test('validateContactInput rejects whitespace-only required fields and bad emails', () => {
  assert.deepEqual(
    validateContactInput({ name: '   ', email: 'a@b.com', message: 'Hello' }),
    { ok: false, reason: 'missing-fields' },
  );

  assert.deepEqual(
    validateContactInput({ name: 'Asha', email: 'not-an-email', message: 'Hello' }),
    { ok: false, reason: 'bad-email' },
  );

  assert.deepEqual(
    validateContactInput({ name: 'Asha', email: 'a@b.c', message: 'Hello' }),
    { ok: false, reason: 'bad-email' },
  );

  assert.deepEqual(
    validateContactInput({ name: 'Asha', email: 'a@b.com', message: 'x'.repeat(4001) }),
    { ok: false, reason: 'too-long' },
  );
});

test('validateContactInput flags honeypot submissions as spam', () => {
  const res = validateContactInput({
    name: 'Bot',
    email: 'bot@spam.example',
    message: 'Buy links',
    website: 'https://spam.example',
  });
  assert.deepEqual(res, { ok: true, isSpam: true });
});

test('escapeHtml and stripHeaderBreaks neutralize HTML and CRLF injection', () => {
  assert.equal(escapeHtml('<script>"a" & \'b\'</script>'), '&lt;script&gt;&quot;a&quot; &amp; &#39;b&#39;&lt;/script&gt;');
  assert.equal(stripHeaderBreaks('Line1\r\nBcc: evil@test.com'), 'Line1 Bcc: evil@test.com');
});

test('direct compose builders encode subject, body, and phone digits safely', () => {
  const payload = {
    name: 'Priya',
    email: 'priya@org.in',
    phone: '+91 90000 00000',
    category: 'Job Opportunity',
    message: 'Interested in collaborating!',
  };

  const mailto = buildMailtoUrl('adityapandey.adu@gmail.com', payload);
  assert.ok(mailto.startsWith('mailto:adityapandey.adu@gmail.com?subject='));
  assert.ok(mailto.includes('Interested%20in%20collaborating!'));

  const gmail = buildGmailComposeUrl('adityapandey.adu@gmail.com', payload);
  assert.ok(gmail.startsWith('https://mail.google.com/mail/?view=cm&fs=1&to=adityapandey.adu%40gmail.com'));

  const wa = buildWhatsAppUrl('+91 8601862114', payload);
  assert.ok(wa.startsWith('https://wa.me/918601862114?text='));
  assert.ok(getContactErrorMessage('bad-email').includes('valid email'));
});

test('Web3Forms helpers validate keys, resolve Vercel WEB3FORMS_ACCESS_KEY, and build FormData', () => {
  assert.equal(isValidWeb3FormsKey(undefined), false);
  assert.equal(isValidWeb3FormsKey('   '), false);
  assert.equal(isValidWeb3FormsKey('your-web3forms-key'), false);
  assert.equal(isValidWeb3FormsKey('00000000-0000-4000-8000-000000000000'), true);

  assert.equal(
    resolveWeb3FormsKey({ WEB3FORMS_ACCESS_KEY: ' 00000000-0000-4000-8000-000000000000 ' }),
    '00000000-0000-4000-8000-000000000000',
  );
  assert.equal(
    resolveWeb3FormsKey({
      NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY: '11111111-1111-4111-8111-111111111111',
      WEB3FORMS_ACCESS_KEY: '00000000-0000-4000-8000-000000000000',
    }),
    '11111111-1111-4111-8111-111111111111',
  );
  assert.equal(resolveWeb3FormsKey({ WEB3FORMS_ACCESS_KEY: 'your-key' }), '');

  const fd = buildWeb3FormsFormData(' 00000000-0000-4000-8000-000000000000 ', {
    name: 'Dr. Ananya',
    email: 'ananya@health.org',
    phone: '',
    category: 'Public Health Data & Systems',
    message: 'Let us connect on maternal health MIS.',
  });

  assert.equal(fd.get('access_key'), '00000000-0000-4000-8000-000000000000');
  assert.equal(fd.get('replyto'), 'ananya@health.org');
  assert.equal(fd.get('phone'), 'not provided');
  assert.equal(fd.get('botcheck'), '');
  assert.equal(fd.get('subject'), 'Portfolio enquiry · Public Health Data & Systems');
});
