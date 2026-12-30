import { SEO_PAGES, SITE_URL } from '../lib/pages';

export default function sitemap() {
  return Object.keys(SEO_PAGES).map((slug) => ({ url: `${SITE_URL}/${slug}` }));
}