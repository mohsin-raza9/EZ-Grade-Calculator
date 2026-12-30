import Link from 'next/link';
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
