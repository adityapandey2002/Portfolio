import type { Metadata } from 'next';
import { V3AskConsole } from '@/v3/components/pages/V3AskConsole';
import { V3Footer } from '@/v3/components/home/V3Footer';

export const metadata: Metadata = {
  title: 'Ask AI Console · Aditya Pandey V3',
  description:
    'Ask grounded questions about Aditya Pandey’s full-stack systems, clinical AI projects, and public health fieldwork in Bihar.',
};

export default function V3AskPage() {
  return (
    <>
      <V3AskConsole />
      <V3Footer />
    </>
  );
}
