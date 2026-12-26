import { notFound } from 'next/navigation';
import SeoPage from '../../components/SeoPage';
import { SEO_PAGES, getMetadata } from '../../lib/pages';

const slugs = Object.keys(SEO_PAGES).filter(Boolean);

export function generateStaticParams() {
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  if (!slugs.includes(slug)) notFound();
  return getMetadata(slug);
}

export default async function Page({ params }) {
  const { slug } = await params;
  if (!slugs.includes(slug)) notFound();
  return <SeoPage slug={slug} />;
}