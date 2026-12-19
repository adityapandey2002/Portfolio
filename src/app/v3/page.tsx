import { resolveWeb3FormsKey } from '@/lib/contactValidation';
import { V3Hero } from '@/v3/components/home/V3Hero';
import { V3About } from '@/v3/components/home/V3About';
import { V3JumpNav } from '@/v3/components/home/V3JumpNav';
import { V3Experience } from '@/v3/components/home/V3Experience';
import { V3SelectedSystems } from '@/v3/components/home/V3SelectedSystems';
import { V3Education } from '@/v3/components/home/V3Education';
import { V3Pipeline } from '@/v3/components/home/V3Pipeline';
import { V3ConsoleSection } from '@/v3/components/home/V3ConsoleSection';
import { V3Contact } from '@/v3/components/home/V3Contact';
import { V3Footer } from '@/v3/components/home/V3Footer';

export default function V3HomePage() {
  const web3formsKey = resolveWeb3FormsKey({
    NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY: process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY,
    WEB3FORMS_ACCESS_KEY: process.env.WEB3FORMS_ACCESS_KEY,
  });

  return (
    <>
      <V3Hero />
      <V3About />
      <V3JumpNav />
      <V3Experience />
      <V3SelectedSystems />
      <V3Education />
      <V3Pipeline />
      <V3ConsoleSection />
      <V3Contact web3formsKey={web3formsKey} />
      <V3Footer />
    </>
  );
}
