import type { Metadata } from 'next';
import { V3WorkShowcase } from '@/v3/components/pages/V3WorkShowcase';
import { V3Footer } from '@/v3/components/home/V3Footer';

export const metadata: Metadata = {
  title: 'Work & 10 Production Systems · Aditya Pandey V3',
  description:
    'Explore all 10 production full-stack, public health, clinical AI, and macro data systems engineered by Aditya Pandey.',
};

export default function V3WorkPage() {
  return (
    <>
      <V3WorkShowcase />
      <V3Footer />
    </>
  );
}
