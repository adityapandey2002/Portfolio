import { Contact } from '@/components/sections/Contact';
import { Footer } from '@/components/sections/Footer';
import { resolveWeb3FormsKey } from '@/lib/contactValidation';

export const metadata = {
  title: 'Contact — Aditya Pandey',
  description: 'Get in touch with Aditya Pandey — data analyst, full-stack developer and Gandhi Fellow.',
};

export default function ContactPage() {
  const web3formsKey = resolveWeb3FormsKey({
    NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY: process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY,
    WEB3FORMS_ACCESS_KEY: process.env.WEB3FORMS_ACCESS_KEY,
  });
  return (
    <>
      <Contact web3formsKey={web3formsKey} />
      <Footer />
    </>
  );
}
