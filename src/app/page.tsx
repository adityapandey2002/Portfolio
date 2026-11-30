import { Hero } from '@/components/sections/Hero';
import { About } from '@/components/sections/About';
import { HomeJumpNav } from '@/components/sections/HomeJumpNav';
import { Experience } from '@/components/sections/Experience';
import { SelectedSystems } from '@/components/sections/SelectedSystems';
import { Education } from '@/components/sections/Education';
import { Pipeline } from '@/components/sections/Pipeline';
import { AiTerminal } from '@/components/sections/AiTerminal';
import { Contact } from '@/components/sections/Contact';
import { Footer } from '@/components/sections/Footer';
import { resolveWeb3FormsKey } from '@/lib/contactValidation';

export default function HomePage() {
  const web3formsKey = resolveWeb3FormsKey({
    NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY: process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY,
    WEB3FORMS_ACCESS_KEY: process.env.WEB3FORMS_ACCESS_KEY,
  });
  return (
    <>
      <Hero />
      <About />
      <HomeJumpNav />
      <Experience />
      <SelectedSystems />
      <Education />
      <Pipeline />
      <AiTerminal />
      <Contact web3formsKey={web3formsKey} />

      <Footer />
    </>
  );
}
