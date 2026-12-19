import type { Metadata } from 'next';
import { V3HealthLedger } from '@/v3/components/pages/V3HealthLedger';
import { V3Footer } from '@/v3/components/home/V3Footer';

export const metadata: Metadata = {
  title: 'Public Health Field Ledger · Aditya Pandey V3',
  description:
    'Gandhi Fellowship public health impact in Araria & Muzaffarpur, Bihar: 700+ ASHA workers trained, 154 Sub-Centres audited under NQAS, 185-hour clinical refresher, and 16,582 KM field ledger.',
};

export default function V3HealthPage() {
  return (
    <>
      <V3HealthLedger />
      <V3Footer />
    </>
  );
}
