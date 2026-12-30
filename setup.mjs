import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
const EMAIL = 'hello@example.com'; // <-- your real email

const APP = 'components/CalculatorApp.js';
const needed = [APP, 'components/Tools.js', 'lib/pages.js', 'lib/faqs.js', 'app/page.js', 'app/[slug]/page.js'];
const missing = needed.filter((file) => !existsSync(file));
if (missing.length) {
  console.log('Nothing changed. Missing files:', missing.join(', '));
  process.exit(1);
}

let app = readFileSync(APP, 'utf8');
const pagePart = /\/\* -+ Page -+ \*\/[\s\S]*$/;
if (!pagePart.test(app)) {
  console.log('Nothing changed. The Page section was not found in CalculatorApp.js');
  process.exit(1);
}

const now = new Date();
const updated = now.toLocaleDateString('en-US', { dateStyle: 'long' });

app = app
  .replace(/import Link from 'next\/link';\s*/, '')
  .replace(/import \{ Inter \} from 'next\/font\/google';\s*/, '')
  .replace(/const inter = Inter\([^)]*\);\s*/, '')
  .replace(/const NAV = \[[\s\S]*?\r?\n\];\s*/, '')
  .replace(pagePart, () => `/* ---------- Page ---------- */

export default function CalculatorApp({ page }) {
  return (
    <>
      {page === 'grade' && <GradeCalculator />}
      {page === 'final' && <FinalCalculator />}
      {page === 'gpa' && <GpaCalculator key="college" />}
      {page === 'high' && <GpaCalculator key="high" initialLevel="high" />}
    </>
  );
}
`);

const files = {
  [APP]: app,

  'lib/site.js': `import { SITE_URL } from './pages';

export const SITE_NAME = 'gradebench';
export const CONTACT_EMAIL = ${JSON.stringify(EMAIL)};
export const UPDATED = '${updated}';
export const YEAR = '${now.getFullYear()}';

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
`,

  'components/SiteHeader.js': `'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CALCULATORS, SITE_NAME } from '../lib/site';

const active = 'bg-[#e8f0e7] font-semibold text-[#1f5a43]';
const normal = 'text-[#59675f] hover:text-[#1a2b24]';

export default function SiteHeader() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const buttonRef = useRef(null);
  const onCalculator = CALCULATORS.some((item) => item.href === path);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e) => {
      if (!menuRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <header className="border-b border-[#e3e5dc] print:hidden">
      <div className="mx-auto flex w-full max-w-[1120px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1b362d] text-sm font-bold text-[#d9f7a1]"
          >
            +=
          </span>
          <span className="text-lg font-bold tracking-tight">{SITE_NAME}</span>
        </Link>

        <nav aria-label="Main" className="flex w-full gap-1 text-sm sm:w-auto">
          <div ref={menuRef} className="relative">
            <button
              ref={buttonRef}
              type="button"
              aria-expanded={open}
              aria-controls="grade-menu"
              onClick={() => setOpen(!open)}
              className={'flex items-center gap-2 rounded-md px-3 py-2 ' + (onCalculator ? active : normal)}
            >
              Grade
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                aria-hidden="true"
                className={'transition-transform ' + (open ? 'rotate-180' : '')}
              >
                <path d="M5 9l7 7 7-7" />
              </svg>
            </button>
            <div
              id="grade-menu"
              className={
                'absolute left-0 top-full z-50 mt-2 w-72 rounded-xl border border-[#e3e5dc] bg-white p-2 shadow-lg sm:left-auto sm:right-0 ' +
                (open ? '' : 'hidden')
              }
            >
              {CALCULATORS.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={path === item.href ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                  className={
                    'block rounded-lg px-3 py-2.5 hover:bg-[#e8f0e7] ' +
                    (path === item.href ? 'bg-[#e8f0e7]' : '')
                  }
                >
                  <span className="block font-semibold text-[#1f5a43]">{item.name}</span>
                  <span className="block text-xs text-[#66736c]">{item.text}</span>
                </Link>
              ))}
            </div>
          </div>
          {[['/about', 'About'], ['/contact', 'Contact']].map(([href, label]) => (
            <Link
              key={href}
              href={href}
              aria-current={path === href ? 'page' : undefined}
              className={'rounded-md px-3 py-2 ' + (path === href ? active : normal)}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
`,

  'components/SiteShell.js': `import Link from 'next/link';
import { Inter } from 'next/font/google';
import SiteHeader from './SiteHeader';
import { CALCULATORS, COMPANY_PAGES, SITE_NAME, YEAR } from '../lib/site';

const inter = Inter({ subsets: ['latin'] });

function FooterLinks({ title, links }) {
  return (
    <nav aria-label={title}>
      <h2 className="text-sm font-bold">{title}</h2>
      <ul className="mt-3 space-y-2 text-sm text-[#cbd7cf]">
        {links.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="hover:text-[#d9f7a1] hover:underline">
              {item.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function SiteShell({ children }) {
  return (
    <div className={inter.className + ' flex min-h-screen flex-col bg-[#f8f6ed] text-[#1a2b24] antialiased'}>
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-7 sm:px-6 sm:py-10">
        {children}
      </main>
      <footer className="mt-8 bg-[#1b362d] text-white print:hidden">
        <div className="mx-auto grid max-w-[1120px] gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-[2fr_1fr_1fr]">
          <div>
            <p className="text-lg font-bold text-[#d9f7a1]">{SITE_NAME}</p>
            <p className="mt-3 max-w-sm text-sm leading-6 text-[#cbd7cf]">
              Free grade and GPA calculators for university, college and high
              school students. Grading scales vary, so check your school policy.
            </p>
          </div>
          <FooterLinks title="Calculators" links={CALCULATORS} />
          <FooterLinks title="Company" links={COMPANY_PAGES} />
        </div>
        <p className="border-t border-white/15 px-4 py-5 text-center text-xs text-[#cbd7cf]">
          © {YEAR} {SITE_NAME}. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
`,

  'components/RelatedCalculators.js': `import Link from 'next/link';
import { CALCULATORS } from '../lib/site';

const TIPS = {
  grade: ['Final exam coming up? Use the ', 'final', ' to find the score you need.'],
  final: ['Not sure of your current average? Work it out with the ', 'grade', ' first.'],
  gpa: ['Need the grade for one course first? Use the ', 'grade', ' and add the result here.'],
  high: ['Moving on to university? Track your credits with the ', 'gpa', '.'],
};

export default function RelatedCalculators({ page }) {
  const [before, id, after] = TIPS[page];
  const tip = CALCULATORS.find((item) => item.id === id);

  return (
    <section className="mt-14 print:hidden">
      <h2 className="text-2xl font-bold tracking-tight">Related calculators</h2>
      <p className="mt-2 text-[#59675f]">
        {before}
        <Link href={tip.href} className="font-semibold text-[#1f5a43] underline">
          {tip.name}
        </Link>
        {after}
      </p>
      <ul className="mt-5 grid gap-4 md:grid-cols-3">
        {CALCULATORS.filter((item) => item.id !== page).map((item) => (
          <li key={item.id}>
            <Link
              href={item.href}
              className="block h-full rounded-2xl border border-[#e3e5dc] bg-white p-5 hover:border-[#1f5a43]"
            >
              <span className="font-bold text-[#1f5a43]">{item.name} →</span>
              <span className="mt-2 block text-sm text-[#66736c]">{item.text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
`,

  'components/SeoPage.js': `import CalculatorApp from './CalculatorApp';
import RelatedCalculators from './RelatedCalculators';
import SiteShell from './SiteShell';
import { SEO_PAGES } from '../lib/pages';
import { FAQS } from '../lib/faqs';

export default function SeoPage({ slug }) {
  const { page, heading, intro } = SEO_PAGES[slug];

  return (
    <SiteShell>
      <h1 className="text-4xl font-bold tracking-tighter sm:text-6xl">{heading}</h1>
      <p className="mb-6 mt-3 text-[#59675f] sm:mb-7 sm:mt-4">{intro}</p>

      <CalculatorApp page={page} />
      <RelatedCalculators page={page} />

      <section className="mt-14 grid gap-8 lg:grid-cols-[300px_minmax(0,1fr)] print:hidden">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Frequently asked questions</h2>
          <p className="mt-3 text-sm leading-6 text-[#59675f]">
            Quick answers about how this calculator works.
          </p>
        </div>
        <div className="divide-y divide-[#e3e5dc] rounded-2xl border border-[#e3e5dc] bg-white px-5 sm:px-6">
          {FAQS[page].map(([question, answer], i) => (
            <details key={question} open={i === 0} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-semibold [&::-webkit-details-marker]:hidden">
                {question}
                <span aria-hidden="true" className="text-2xl font-normal text-[#1f5a43] transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="pb-5 pr-8 leading-7 text-[#59675f]">{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
`,

  'components/TextPage.js': `import SiteShell from './SiteShell';

export default function TextPage({ title, intro, updated, sections, children }) {
  return (
    <SiteShell>
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl">{title}</h1>
        {updated && <p className="mt-3 text-sm text-[#66736c]">Last updated: {updated}</p>}
        <p className="mt-4 text-lg leading-8 text-[#59675f]">{intro}</p>
        {children}
        <div className="mt-8 space-y-7 rounded-2xl border border-[#e3e5dc] bg-white p-5 sm:p-8">
          {sections.map(([heading, text]) => (
            <section key={heading}>
              <h2 className="text-xl font-bold">{heading}</h2>
              <p className="mt-2 leading-7 text-[#59675f]">{text}</p>
            </section>
          ))}
        </div>
      </div>
    </SiteShell>
  );
}
`,

  'app/contact/page.js': `import TextPage from '../../components/TextPage';
import { CONTACT_EMAIL, pageMetadata } from '../../lib/site';

export const metadata = pageMetadata(
  '/contact',
  'Contact Us | gradebench',
  'Contact gradebench to report a calculation problem, ask a question or suggest a feature.'
);

const sections = [
  ['Report a problem', 'Tell us which calculator you used, the numbers you entered, the result you saw and the result you expected. A screenshot helps too.'],
  ['Suggest a feature', 'Tell us what you want to do and how it would help you plan your grades.'],
  ['Questions about your grades', 'We cannot see or change your official grades. Please contact your teacher or school about them.'],
  ['Protect your privacy', 'Please do not send passwords, student ID numbers or other sensitive information.'],
];

export default function ContactPage() {
  return (
    <TextPage
      title="Contact us"
      intro="Found a problem, have a question or want to suggest a feature? Send us an email."
      sections={sections}
    >
      <div className="mt-8 rounded-2xl bg-[#1b362d] p-6 text-white sm:p-8">
        <h2 className="text-sm font-semibold text-[#cbd7cf]">Email</h2>
        <a
          href={'mailto:' + CONTACT_EMAIL}
          className="mt-2 block break-words text-xl font-bold text-[#d9f7a1] underline sm:text-2xl"
        >
          {CONTACT_EMAIL}
        </a>
      </div>
    </TextPage>
  );
}
`,

  'app/about/page.js': `import TextPage from '../../components/TextPage';
import { pageMetadata } from '../../lib/site';

export const metadata = pageMetadata(
  '/about',
  'About Us | gradebench',
  'Learn about gradebench, a free set of grade and GPA calculators for students.'
);

const sections = [
  ['What we offer', 'You can calculate a weighted course grade, find the score you need on a final exam, and work out your college or high school GPA.'],
  ['Clear results', 'The grade calculator shows its formula and how much each assignment adds, so you can check the result yourself.'],
  ['No account needed', 'Your entries and calculation history are saved in your own browser.'],
  ['Know the limits', 'Schools use different grading scales and rounding rules. Our results are estimates and do not replace your official grades.'],
];

export default function AboutPage() {
  return (
    <TextPage
      title="About gradebench"
      intro="gradebench helps students understand where they stand and plan what comes next."
      sections={sections}
    />
  );
}
`,

  'app/privacy-policy/page.js': `import TextPage from '../../components/TextPage';
import { CONTACT_EMAIL, UPDATED, pageMetadata } from '../../lib/site';

export const metadata = pageMetadata(
  '/privacy-policy',
  'Privacy Policy | gradebench',
  'Read how gradebench handles your grades, browser storage, share links and contact emails.'
);

const sections = [
  ['Grades you enter', 'Calculations run in your browser. We do not send the grades you enter to our server.'],
  ['Browser storage', 'Your entries and up to 20 recent calculations per calculator are saved in local storage on your device. You can delete history on the page or remove everything by clearing your browser data. Other people using the same browser may be able to see them.'],
  ['Share links', 'A share link contains the grades and assignment names you entered. Anyone with the link can see them, so share it carefully.'],
  ['Technical data', 'Our hosting provider may process standard technical data, such as your IP address and browser type, to deliver and protect the site.'],
  ['Cookies, ads and analytics', 'We do not currently use advertising or analytics cookies. We will update this policy before that changes.'],
  ['Emails', 'If you email us, we receive your address and message and use them to respond.'],
  ['Changes', 'We may update this policy. The date at the top shows the latest version.'],
  ['Contact', 'For privacy questions, email ' + CONTACT_EMAIL + '.'],
];

export default function PrivacyPage() {
  return (
    <TextPage
      title="Privacy Policy"
      updated={UPDATED}
      intro="This policy explains what happens to your information when you use gradebench."
      sections={sections}
    />
  );
}
`,

  'app/terms/page.js': `import TextPage from '../../components/TextPage';
import { CONTACT_EMAIL, UPDATED, pageMetadata } from '../../lib/site';

export const metadata = pageMetadata(
  '/terms',
  'Terms and Conditions | gradebench',
  'Read the terms for using the gradebench grade and GPA calculators.'
);

const sections = [
  ['Using the site', 'You may use the calculators for personal and educational purposes. Do not misuse, disrupt or try to gain unauthorized access to the site.'],
  ['Results are estimates', 'Results depend on the numbers you enter and the scale used. They are not official grades. Confirm important results with your school.'],
  ['Your responsibility', 'You are responsible for checking your entries and for decisions you make using the results.'],
  ['Availability', 'We may change or stop any part of the site, and we do not promise that it will always be available or free of errors.'],
  ['Our content', 'The site design, text and code belong to gradebench or its licensors unless stated otherwise.'],
  ['Liability', 'To the extent allowed by law, gradebench is not liable for losses resulting from use of the site or its results.'],
  ['Changes', 'We may update these terms. The date at the top shows the latest version.'],
  ['Contact', 'For questions about these terms, email ' + CONTACT_EMAIL + '.'],
];

export default function TermsPage() {
  return (
    <TextPage
      title="Terms and Conditions"
      updated={UPDATED}
      intro="By using gradebench, you agree to these terms."
      sections={sections}
    />
  );
}
`,

  'app/layout.js': `import './globals.css';
import { SITE_URL } from '../lib/pages';
import { SITE_NAME } from '../lib/site';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: 'gradebench | Free Grade and GPA Calculators',
  description: 'Free grade, final exam and GPA calculators for students.',
};

export const viewport = { themeColor: '#1b362d' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
`,

  'app/sitemap.js': `import { SITE_URL } from '../lib/pages';
import { CALCULATORS, COMPANY_PAGES } from '../lib/site';

export default function sitemap() {
  return [...CALCULATORS, ...COMPANY_PAGES].map((item) => ({
    url: SITE_URL + item.href,
  }));
}
`,

  'app/icon.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#1b362d"/>
  <path d="M10 32h20M20 22v20M36 26h18M36 38h18" fill="none" stroke="#d9f7a1" stroke-width="6" stroke-linecap="round"/>
</svg>
`,
};

if (!existsSync('backup-before-setup')) {
  for (const folder of ['app', 'components', 'lib'])
    cpSync(folder, 'backup-before-setup/' + folder, { recursive: true });
}
for (const [file, content] of Object.entries(files)) {
  mkdirSync(file.slice(0, file.lastIndexOf('/')), { recursive: true });
  writeFileSync(file, content);
}
rmSync('app/favicon.ico', { force: true });
console.log('Done! Restart with: npm run dev');