import { SITE_URL } from '../lib/pages';
import { CALCULATORS, COMPANY_PAGES } from '../lib/site';

export default function sitemap() {
  return [...CALCULATORS, ...COMPANY_PAGES].map((item) => ({
    url: SITE_URL + item.href,
  }));
}
