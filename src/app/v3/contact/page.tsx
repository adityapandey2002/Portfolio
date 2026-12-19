import type { Metadata } from 'next';
import { resolveWeb3FormsKey } from '@/lib/contactValidation';
import { V3Contact } from '@/v3/components/home/V3Contact';
import { V3Footer } from '@/v3/components/home/V3Footer';

export const metadata: Metadata = {
  title: 'Contact & Direct Dispatch · Aditya Pandey V3',
  description:
    'Reach Aditya Pandey directly via the validated contact form, Gmail, WhatsApp, or phone.',
};

export default function V3ContactPage() {
  const web3formsKey = resolveWeb3FormsKey({
    NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY: process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY,
    WEB3FORMS_ACCESS_KEY: process.env.WEB3FORMS_ACCESS_KEY,
  });

  return (
    <>
      <V3Contact web3formsKey={web3formsKey} />
      <V3Footer />
    </>
  );
}
