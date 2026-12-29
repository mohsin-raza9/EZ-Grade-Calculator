'use client';

import { useEffect, useRef, useState } from 'react';

const card = 'min-w-0 rounded-2xl border border-[#e3e5dc] bg-white p-4 sm:p-6';
const fmt = (n, digits = 1) => String(Number(n.toFixed(digits)));
const num = (v) => (v === '' ? null : Number(v));
const letterFor = (scale, n) => scale.find(([, min]) => n >= min)?.[0] ?? 'F';
const nameFor = (rows, id) => {
  const i = rows.findIndex((r) => r.id === id);
  return rows[i]?.name || `Assignment ${i + 1}`;
};

const BANDS = [
  ['F', 0, 60],
  ['D', 60, 70],
  ['C', 70, 80],
  ['B', 80, 90],
  ['A', 90, 100],
];
const SOFT = {
  A: 'bg-emerald-200 text-emerald-900',
  B: 'bg-lime-200 text-lime-900',
  C: 'bg-yellow-200 text-yellow-900',
  D: 'bg-orange-200 text-orange-900',
  F: 'bg-red-200 text-red-900',
};
const BAR = {
  A: 'bg-emerald-600',
  B: 'bg-lime-600',
  C: 'bg-yellow-500',
  D: 'bg-orange-500',
  F: 'bg-red-500',
};

/* ---------- Shared parts ---------- */

function Field({ label, value, onChange }) {
  return (
    <label className="flex min-w-0 flex-col justify-end text-sm font-semibold">
      {label}
      <input
        type="number"
        min="0"
        step="any"
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 h-12 w-full rounded-lg border border-[#e0e3db] bg-[#fafaf7] px-3 text-base font-normal focus:outline-none focus:ring-2 focus:ring-[#1f5a43]/30 sm:text-sm"
      />
    </label>
  );
}

function Tool({ title, text, children }) {
  return (
    <section className={`${card} flex flex-col`}>
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="mb-4 mt-1 text-sm text-[#66736c]">{text}</p>
      {children}
    </section>
  );
}

function Answer({ label, value }) {
  return (
    <div className="mt-auto pt-4">
      <p
        aria-live="polite"
        className="flex items-center justify-between gap-3 rounded-lg bg-[#e8f0e7] p-4 text-sm text-[#1f5a43]"
      >
        <span className="min-w-0 break-words">{label}</span>
        <strong className="shrink-0 text-xl">{value}</strong>
      </p>
    </div>
  );
}

function Badge({ letter }) {
  return (
    <span
      className={`inline-block min-w-9 rounded-full px-2 py-0.5 text-center text-xs font-bold [print-color-adjust:exact] ${SOFT[letter[0]]}`}
    >
      {letter}
    </span>
  );
}

function ActionButton({ label, path, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-white/10 text-sm font-semibold text-white hover:bg-white/20"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={path} />
      </svg>
      {label}
    </button>
  );
}

/* ---------- Result card ---------- */

function ScaleGraph({ value }) {
  const position = value === null ? 0 : Math.min(100, Math.max(0, value));
  return (
    <div
      role="img"
      aria-label={
        value === null
          ? 'Grade scale from F to A'
          : `${fmt(value, 2)}% on a grade scale from F to A`
      }
      className="relative mt-5 pt-3"
    >
      {value !== null && (
        <span
          className="absolute top-0 z-10 h-12 w-1 -translate-x-1/2 rounded-full bg-white ring-2 ring-[#1b362d] transition-all"
          style={{ left: `${position}%` }}
        />
      )}
      <div className="flex gap-0.5 overflow-hidden rounded-lg text-xs font-bold">
        {BANDS.map(([name, from, to]) => (
          <span
            key={name}
            style={{ width: `${to - from}%` }}
            className={`py-2 text-center ${SOFT[name]}`}
          >
            {name}
          </span>
        ))}
      </div>
      <div className="relative mt-2 h-4 text-[10px] text-[#cbd7cf]">
        <span className="absolute left-0">0</span>
        {[60, 70, 80, 90].map((n) => (
          <span
            key={n}
            className="absolute -translate-x-1/2"
            style={{ left: `${n}%` }}
          >
            {n}
          </span>
        ))}
        <span className="absolute right-0">100</span>
      </div>
    </div>
  );
}

export function GradeReport({ result, rows, mode, scale, stale }) {
  const [message, setMessage] = useState('');
  const letter = result ? letterFor(scale, result.average) : null;

  const copy = async (text, success) => {
    try {
      await navigator.clipboard.writeText(text);
      setMessage(success);
    } catch {
      window.prompt('Copy this:', text);
    }
  };

  const copyResult = () =>
    copy(`My grade: ${fmt(result.average, 2)}% (${letter})`, 'Result copied.');

  const share = () => {
    const list = rows.map((r) => [
      r.on === false ? 0 : 1, r.name, r.grade, r.letter, r.score, r.max, r.weight,
    ]);
    const data = encodeURIComponent(JSON.stringify([mode, list]));
    copy(
      `${window.location.origin}${window.location.pathname}#g=${data}`,
      'Link copied. Anyone with it can see these grades.'
    );
  };

  return (
    <section className="rounded-2xl bg-[#1b362d] p-5 text-white [print-color-adjust:exact] sm:p-6">
      <div aria-live="polite">
        <h2 className="text-[11px] font-semibold uppercase tracking-widest text-[#d5dfd8]">
          {result?.weighted ? 'Weighted average grade' : 'Average grade'}
        </h2>
        <p
          className={`mt-3 flex flex-wrap items-center gap-3 text-[#d9f7a1] ${
            stale ? 'opacity-50' : ''
          }`}
        >
          <span className="text-5xl font-bold tracking-tighter sm:text-6xl">
            {result ? `${fmt(result.average, 2)}%` : '–'}
          </span>
          {letter && (
            <span className="rounded-full bg-[#d9f7a1] px-4 py-1 text-2xl font-bold text-[#1b362d]">
              {letter}
            </span>
          )}
        </p>
        {!result && (
          <p className="mt-3 text-sm text-[#cbd7cf]">
            Enter your grades, then press Calculate.
          </p>
        )}
        {stale && (
          <p className="mt-3 rounded-lg bg-[#d9f7a1] px-3 py-2 text-sm font-semibold text-[#1b362d]">
            Values changed. Press Calculate to update.
          </p>
        )}
      </div>

      <ScaleGraph value={result ? result.average : null} />

      {result?.weighted && (
        <p className="mt-4 flex justify-between gap-3 border-t border-white/15 pt-4 text-sm">
          <span>Total weight</span>
          <strong className="text-right">
            {fmt(result.total, 2)}% (
            {result.total > 100
              ? `${fmt(result.total - 100, 2)}% over`
              : `${fmt(100 - result.total, 2)}% remaining`}
            )
          </strong>
        </p>
      )}

      {result && !stale && (
        <div className="mt-4 print:hidden">
          <div className="flex gap-2">
            <ActionButton
              label="Copy"
              path="M9 9h11v11H9zM5 15H4V4h11v1"
              onClick={copyResult}
            />
            <ActionButton
              label="Share"
              path="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8"
              onClick={share}
            />
            <ActionButton
              label="Print"
              path="M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z"
              onClick={() => window.print()}
            />
          </div>
          <p role="status" className="mt-2 text-xs text-[#d9f7a1]">
            {message}
          </p>
        </div>
      )}
    </section>
  );
}

/* ---------- Full-width details ---------- */

function LetterTargets({ result, scale }) {
  const remaining = result.weighted ? 100 - result.total : 0;
  if (remaining <= 0.001) return null;
  const sum = result.average * result.total;

  return (
    <section className={card}>
      <h2 className="text-lg font-bold">What each letter needs</h2>
      <p className="mt-1 text-sm text-[#66736c]">
        Average needed on the remaining {fmt(remaining, 2)}% of the class.
      </p>
      <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
        {scale
          .filter(([, min]) => min > 0)
          .map(([letter, min]) => {
            const need = (min * 100 - sum) / remaining;
            const reached = need <= 0;
            return (
              <li
                key={letter}
                className={`rounded-xl border p-3 ${
                  reached
                    ? 'border-[#cfe0cf] bg-[#e8f0e7]'
                    : 'border-[#e3e5dc] bg-[#fafaf7]'
                }`}
              >
                <p className="flex items-center justify-between text-xs text-[#66736c]">
                  <Badge letter={letter} /> {min}%+
                </p>
                <p className="mt-3 text-sm font-bold">
                  {reached ? (
                    <span className="text-[#1f5a43]">✓ Reached</span>
                  ) : need > 100 ? (
                    <span className="text-red-700">Out of reach</span>
                  ) : (
                    <span className="flex items-center justify-between gap-1">
                      <span className="text-lg">{fmt(need, 2)}%</span>
                      <Badge letter={letterFor(scale, need)} />
                    </span>
                  )}
                </p>
              </li>
            );
          })}
      </ul>
    </section>
  );
}

function Breakdown({ result, rows, scale }) {
  const { items, total, average, weighted } = result;
  const sum = average * total;
  const simple = items.every((item) => item.used === 1);
  const top = items
    .map((item) =>
      simple
        ? fmt(item.grade, 2)
        : `${fmt(item.used, 2)}×${fmt(item.grade, 2)}`
    )
    .join(' + ');
  const bottom = simple
    ? String(items.length)
    : items.map((item) => fmt(item.used, 2)).join(' + ');

  return (
    <section className={card}>
      <h2 className="text-lg font-bold">Breakdown by grade</h2>
      <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <table className="w-full table-fixed self-start text-xs sm:text-sm">
          <thead className="bg-[#edf0e6] text-xs text-[#59675f]">
            <tr>
              <th className="w-[37%] p-2 text-left sm:w-1/2">Assignment</th>
              <th className="p-2 text-right">Grade</th>
              <th className="p-2 text-right">Weight</th>
              <th className="p-2 text-right">Adds</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-b border-[#e3e5dc]">
                <td className="p-2">
                  <span className="block break-words font-medium">
                    {nameFor(rows, item.id)}
                  </span>
                  <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-[#e6eae2]">
                    <span
                      className={`block h-full rounded-full [print-color-adjust:exact] ${
                        BAR[letterFor(scale, item.grade)[0]]
                      }`}
                      style={{ width: `${Math.min(100, item.grade)}%` }}
                    />
                  </span>
                </td>
                <td className="p-2 text-right">{fmt(item.grade, 2)}%</td>
                <td className="p-2 text-right">
                  {fmt((item.used / total) * 100, 2)}%
                </td>
                <td className="p-2 text-right">
                  {fmt((item.grade * item.used) / total, 2)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="font-bold">
            <tr>
              <td className="p-2" colSpan={2}>Total</td>
              <td className="p-2 text-right">100%</td>
              <td className="p-2 text-right">{fmt(average, 2)}</td>
            </tr>
          </tfoot>
        </table>

        <div className="flex min-w-0 flex-col justify-center rounded-xl bg-[#f8f6ed] p-4 text-center text-sm">
          <p className="font-semibold">
            {weighted ? 'Weighted average' : 'Average'} =
          </p>
          <p className="mt-2 break-words border-b border-[#1a2b24] pb-1">{top}</p>
          <p className="break-words pt-1">{bottom}</p>
          <p className="mt-3">
            = {fmt(sum, 2)} ÷ {fmt(total, 2)} ={' '}
            <strong className="text-lg text-[#1f5a43]">
              {fmt(average, 2)}%
            </strong>
          </p>
        </div>
      </div>
    </section>
  );
}

/* ---------- Grade tools ---------- */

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
  const loadRef = useRef(onLoad);

  useEffect(() => {
    loadRef.current = onLoad;
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      const data = readShared();
      if (
        data &&
        window.confirm(
          'Open shared grades? They will replace your current entries.'
        )
      )
        loadRef.current(data);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  if (!result)
    return (
      <p className={`${card} mt-5 text-sm text-[#66736c]`}>
        Press Calculate to see your full breakdown, what-if and drop lowest
        tools.
      </p>
    );

  const show = (n) => `${fmt(n, 2)}% (${letterFor(scale, n)})`;
  const sum = result.average * result.total;
  const needsWeight = result.weighted || mode === 'points';
  const g = num(grade);
  const w = needsWeight ? num(weight) : 1;
  const whatIf =
    g !== null && g >= 0 && w > 0
      ? show((sum + g * w) / (result.total + w))
      : '–';

  const lowest = result.items.reduce((a, b) => (b.grade < a.grade ? b : a));
  const left = result.total - lowest.used;
  const canDrop = result.items.length > 1 && left > 0;

  return (
    <div className="mt-5 space-y-5">
      <LetterTargets result={result} scale={scale} />
      <Breakdown result={result} rows={rows} scale={scale} />

      <div className="grid gap-5 md:grid-cols-2">
        <Tool
          title="What if?"
          text="See how one more grade would change your average."
        >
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

        <Tool
          title="Drop lowest grade"
          text="See your average without your lowest grade."
        >
          {canDrop ? (
            <>
              <p className="text-sm">
                Lowest: <strong>{nameFor(rows, lowest.id)}</strong> (
                {fmt(lowest.grade, 2)}%)
              </p>
              <Answer
                label="Average without it"
                value={show((sum - lowest.grade * lowest.used) / left)}
              />
            </>
          ) : (
            <p className="text-sm">Add at least two grades to use this tool.</p>
          )}
        </Tool>
      </div>
    </div>
  );
}

/* ---------- GPA tools ---------- */

export function GpaTools({ result }) {
  const [data, setData] = useState({
    gpa: '', credits: '', target: '', left: '',
  });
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
    <div className="mt-5 grid gap-5 md:grid-cols-2">
      <Tool
        title="Cumulative GPA"
        text="Combine earlier semesters with this one (unweighted, 4.0 scale)."
      >
        <div className="grid grid-cols-2 gap-3">
          <Field label="Previous GPA" value={data.gpa} onChange={set('gpa')} />
          <Field
            label="Previous credits"
            value={data.credits}
            onChange={set('credits')}
          />
        </div>
        <Answer
          label="Cumulative GPA"
          value={valid ? (points / total).toFixed(2) : '–'}
        />
      </Tool>

      <Tool
        title="Target GPA planner"
        text="Find the GPA you need in your remaining credits."
      >
        <div className="grid grid-cols-2 gap-3">
          <Field label="Target GPA" value={data.target} onChange={set('target')} />
          <Field
            label="Remaining credits"
            value={data.left}
            onChange={set('left')}
          />
        </div>
        <Answer label="GPA needed" value={need} />
      </Tool>
    </div>
  );
}