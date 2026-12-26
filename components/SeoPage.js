import CalculatorApp from './CalculatorApp';
import { SEO_PAGES } from '../lib/pages';
import { FAQS } from '../lib/faqs';

export default function SeoPage({ slug }) {
  const { page, heading, intro } = SEO_PAGES[slug];

  return (
    <CalculatorApp page={page} heading={heading} intro={intro}>
      <section className="mt-16 grid gap-8 lg:grid-cols-[600px_minmax(0,1fr)]">
        
          <h2 className="mt-3x1 text-bold leading-6 text-[#000000]">
            FAQ
          </h2>
          <p className="mt-3 text-sm leading-6 text-[#59675f]">
        
          </p>
        

        <div className="divide-y divide-[#e3e5dc] rounded-2xl border border-[#e3e5dc] bg-white px-5 sm:px-6">
          {FAQS[page].map(([question, answer], i) => (
            <details key={question} open={i === 0} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-semibold [&::-webkit-details-marker]:hidden">
                {question}
                <span
                  aria-hidden="true"
                  className="text-2xl font-normal text-[#1f5a43] transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="pb-5 pr-8 leading-7 text-[#59675f]">{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </CalculatorApp>
  );
}