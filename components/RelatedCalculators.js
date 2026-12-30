import Link from 'next/link';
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
