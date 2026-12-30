import { SITE_URL } from './pages';

export const SITE_NAME = 'gradebench';
export const CONTACT_EMAIL = "hello@example.com";
export const UPDATED = 'December 30, 2026';
export const YEAR = '2026';

export const CALCULATORS = [
  { id: 'grade', href: '/', name: 'Grade calculator', text: 'Find your weighted course grade.' },
  { id: 'final', href: '/final-grade-calculator', name: 'Final grade calculator', text: 'See what you need on your final exam.' },
  { id: 'gpa', href: '/gpa-calculator', name: 'College GPA calculator', text: 'Calculate semester and cumulative GPA.' },
  { id: 'high', href: '/high-school-gpa-calculator', name: 'High school GPA calculator', text: 'Get weighted and unweighted GPA.' },
];

export const COMPANY_PAGES = [
  { href: '/about', name: 'About' },
  { href: '/contact', name: 'Contact' },
  { href: '/privacy-policy', name: 'Privacy Policy' },
  { href: '/terms', name: 'Terms and Conditions' },
];

export function pageMetadata(path, title, description) {
  const url = SITE_URL + path;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE_NAME, type: 'website' },
  };
}
