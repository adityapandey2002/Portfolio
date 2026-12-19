import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PORTFOLIO_SYSTEMS } from '@/lib/data/systems';
import { getAdjacentSystems, getSystemBySlug } from '@/lib/workCatalog';
import { V3ProjectDetail } from '@/v3/components/pages/V3ProjectDetail';
import { V3Footer } from '@/v3/components/home/V3Footer';

export function generateStaticParams() {
  return PORTFOLIO_SYSTEMS.map((sys) => ({ slug: sys.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const sys = getSystemBySlug(slug);
  if (!sys) return { title: 'System Not Found · Aditya Pandey V3' };
  return {
    title: `${sys.title} · Aditya Pandey V3`,
    description: sys.tagline,
  };
}

export default async function V3WorkSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const system = getSystemBySlug(slug);
  if (!system) notFound();

  const { prev, next } = getAdjacentSystems(slug);

  return (
    <>
      <V3ProjectDetail system={system} prev={prev} next={next} />
      <V3Footer />
    </>
  );
}
