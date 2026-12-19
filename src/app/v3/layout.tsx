import type { Metadata } from 'next';
import '@/v3/styles/v3.css';
import { V3Shell } from '@/v3/components/V3Shell';

export const metadata: Metadata = {
  title: 'Aditya Pandey · V3 — Field Data → Clean Insights → Real Decisions',
  description:
    'V3 portfolio of Aditya Pandey uniting the V1 Deep Dev Terminal & Warm Archival Paper visual identity with the V2 continuous engineering and public-health showcase.',
};

export default function V3Layout({ children }: { children: React.ReactNode }) {
  return <V3Shell>{children}</V3Shell>;
}
