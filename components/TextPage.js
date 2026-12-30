import SiteShell from './SiteShell';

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
