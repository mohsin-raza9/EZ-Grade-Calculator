'use client';

import { useEffect, useRef, useState } from 'react';

const card = 'min-w-0 rounded-2xl border border-[#e3e5dc] bg-white p-5 sm:p-6';
const button =
  'rounded-lg bg-[#e8f0e7] px-4 py-2.5 text-sm font-semibold text-[#1f5a43] hover:bg-[#dce9db]';
const fmt = (n, digits = 1) => String(Number(n.toFixed(digits)));
const num = (v) => (v === '' ? null : Number(v));

function Field({ label, value, onChange }) {
  return (
    <label className="block min-w-0 text-sm font-semibold">
      {label}
      <input
        type="number"
        min="0"
        step="any"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 h-12 w-full rounded-lg border border-[#e0e3db] bg-[#fafaf7] px-3 font-normal focus:outline-none focus:ring-2 focus:ring-[#1f5a43]/30"
      />
    </label>
  );
}

function Tool({ title, text, children }) {
  return (
    <section className={card}>
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="mb-4 mt-1 text-sm text-[#66736c]">{text}</p>
      {children}
    </section>
  );
}

function Answer({ label, value }) {
  return (
    <p
      aria-live="polite"
      className="mt-4 flex items-center justify-between gap-3 rounded-lg bg-[#e8f0e7] p-4 text-sm text-[#1f5a43]"
    >
      <span>{label}</span>
      <strong className="text-xl">{value}</strong>
    </p>
  );
}

function readShared() {
  if (!window.location.hash.startsWith('#g=')) return null;
  const hash = window.location.hash.slice(3);
  window.history.replaceState(null, '', window.location.pathname);
  try {
    const [mode, list] = JSON.parse(decodeURIComponent(hash));
    if (!['percent', 'letters', 'points'].includes(mode)) return null;
    if (!Array.isArray(list) || !list.length || list.length > 100) return null;
    const number = (v) =>
      v !== '' && v != null && Number.isFinite(Number(v)) ? String(v) : '';
    const rows = list.map((r, i) => ({
      id: i + 1,
      on: r[0] !== 0,
      name: String(r[1] ?? '').slice(0, 100),
      grade: number(r[2]),
      letter: /^([A-D][+-]?|F)$/.test(r[3]) ? r[3] : '',
      score: number(r[4]),
      max: number(r[5]),
      weight: number(r[6]),
    }));
    return { rows, mode };
  } catch {
    return null;
  }
}

export function GradeTools({ result, rows, mode, scale, onLoad }) {
  const [grade, setGrade] = useState('');
  const [weight, setWeight] = useState('');
  const [message, setMessage] = useState('');
  const loadRef = useRef(onLoad);

  useEffect(() => {
    loadRef.current = onLoad;
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      const data = readShared();
      if (data && window.confirm('Open shared grades? They will replace your current entries.'))
        loadRef.current(data);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const share = async () => {
    const list = rows.map((r) => [
      r.on === false ? 0 : 1, r.name, r.grade, r.letter, r.score, r.max, r.weight,
    ]);
    const url = `${window.location.origin}${window.location.pathname}#g=${encodeURIComponent(
      JSON.stringify([mode, list])
    )}`;
    try {
      await navigator.clipboard.writeText(url);
      setMessage('Link copied. Anyone with it can see these grades.');
    } catch {
      window.prompt('Copy this link:', url);
    }
  };

  const letterOf = (n) => scale.find(([, min]) => n >= min)?.[0] ?? 'F';
  const show = (n) => `${fmt(n)}% (${letterOf(n)})`;
  const nameOf = (id) => {
    const i = rows.findIndex((r) => r.id === id);
    return rows[i]?.name || `Assignment ${i + 1}`;
  };

  let whatIf = '–';
  let dropped = null;
  let lowest = null;
  let sum = 0;
  const needsWeight = result && (result.weighted || mode === 'points');

  if (result) {
    sum = result.average * result.total;
    const g = num(grade);
    const w = needsWeight ? num(weight) : 1;
    if (g !== null && g >= 0 && w > 0)
      whatIf = show((sum + g * w) / (result.total + w));

    lowest = result.items.reduce((a, b) => (b.grade < a.grade ? b : a));
    const left = result.total - lowest.used;
    if (result.items.length > 1 && left > 0)
      dropped = (sum - lowest.grade * lowest.used) / left;
  }

  const remaining = result?.weighted ? 100 - result.total : 0;

  return (
    <>
      <div className="mt-5 flex flex-wrap items-center gap-3 print:hidden">
        <button type="button" onClick={share} className={button}>
          Copy share link
        </button>
        <button type="button" onClick={() => window.print()} className={button}>
          Print / Save as PDF
        </button>
        <span role="status" className="text-sm text-[#59675f]">{message}</span>
      </div>

      {!result ? (
        <p className={`${card} mt-5 text-sm text-[#66736c]`}>
          Press Calculate to unlock what-if, letter targets, drop lowest and
          calculation steps.
        </p>
      ) : (
        <div className="mt-5 grid items-start gap-5 lg:grid-cols-2">
          <Tool title="What if?" text="See how one more grade would change your average.">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Next grade (%)" value={grade} onChange={setGrade} />
              {needsWeight && (
                <Field
                  label={result.weighted ? 'Weight (%)' : 'Max points'}
                  value={weight}
                  onChange={setWeight}
                />
              )}
            </div>
            <Answer label="New average" value={whatIf} />
          </Tool>

          <Tool title="Drop lowest grade" text="See your average without your lowest grade.">
            {dropped === null ? (
              <p className="text-sm">Add at least two grades with weight.</p>
            ) : (
              <Answer label={`Without ${nameOf(lowest.id)}`} value={show(dropped)} />
            )}
          </Tool>

          <Tool title="What each letter needs" text="Average needed on your remaining course work.">
            {remaining > 0.001 ? (
              <ul className="grid grid-cols-2 gap-x-6 text-sm">
                {scale.filter(([, min]) => min > 0).map(([letter, min]) => {
                  const need = (min * 100 - sum) / remaining;
                  return (
                    <li key={letter} className="flex justify-between border-b border-[#e3e5dc] py-2">
                      <strong>{letter}</strong>
                      <span>
                        {need <= 0 ? 'Secured' : need > 100 ? 'Out of reach' : `${fmt(need)}%`}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm">Enter weights that total less than 100%.</p>
            )}
          </Tool>

          <Tool title="Calculation steps" text="How your average was calculated.">
            <ul className="space-y-2 text-sm">
              {result.items.map((item) => (
                <li key={item.id} className="flex justify-between gap-4">
                  <span className="min-w-0 break-words">{nameOf(item.id)}</span>
                  <span className="shrink-0">
                    {fmt(item.grade, 2)} × {fmt(item.used, 2)} = {fmt(item.grade * item.used, 2)}
                  </span>
                </li>
              ))}
            </ul>
            <Answer
              label={`${fmt(sum, 2)} ÷ ${fmt(result.total, 2)}`}
              value={`${fmt(result.average, 2)}%`}
            />
          </Tool>
        </div>
      )}
    </>
  );
}

export function GpaTools({ result }) {
  const [data, setData] = useState({ gpa: '', credits: '', target: '', left: '' });
  const set = (key) => (value) => setData({ ...data, [key]: value });

  if (!result?.credits)
    return (
      <p className={`${card} mt-5 text-sm text-[#66736c]`}>
        Enter course credits and press Calculate to use the cumulative and
        target GPA tools.
      </p>
    );

  const gpa = num(data.gpa);
  const credits = num(data.credits);
  const target = num(data.target);
  const left = num(data.left);
  const valid = gpa !== null && gpa >= 0 && gpa <= 4 && credits > 0;
  const total = result.credits + (valid ? credits : 0);
  const points = result.plain * result.credits + (valid ? gpa * credits : 0);

  let need = '–';
  if (target !== null && target >= 0 && target <= 4 && left > 0) {
    const n = (target * (total + left) - points) / left;
    need = n <= 0 ? 'Secured' : n > 4 ? 'Out of reach' : n.toFixed(2);
  }

  return (
    <div className="mt-5 grid items-start gap-5 lg:grid-cols-2">
      <Tool title="Cumulative GPA" text="Combine earlier semesters with this one (unweighted, 4.0 scale).">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Previous GPA" value={data.gpa} onChange={set('gpa')} />
          <Field label="Previous credits" value={data.credits} onChange={set('credits')} />
        </div>
        <Answer label="Cumulative GPA" value={valid ? (points / total).toFixed(2) : '–'} />
      </Tool>

      <Tool title="Target GPA planner" text="Find the GPA you need in your remaining credits.">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Target GPA" value={data.target} onChange={set('target')} />
          <Field label="Remaining credits" value={data.left} onChange={set('left')} />
        </div>
        <Answer label="GPA needed" value={need} />
      </Tool>
    </div>
  );
}