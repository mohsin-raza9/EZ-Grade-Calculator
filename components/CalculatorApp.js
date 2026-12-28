'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Inter } from 'next/font/google';
import { GradeTools, GpaTools } from './Tools';

const inter = Inter({ subsets: ['latin'] });

const NAV = [
  ['grade', '/', 'Grade'],
  ['final', '/final-grade-calculator', 'Final exam'],
  ['gpa', '/gpa-calculator', 'College GPA'],
  ['high', '/high-school-gpa-calculator', 'High school GPA'],
];

const LETTERS = {
  'A+': [98, 4.0], A: [95, 4.0], 'A-': [91, 3.7],
  'B+': [88, 3.3], B: [85, 3.0], 'B-': [81, 2.7],
  'C+': [78, 2.3], C: [75, 2.0], 'C-': [71, 1.7],
  'D+': [68, 1.3], D: [65, 1.0], 'D-': [61, 0.7],
  F: [50, 0],
};

const GRADE_SCALE = [
  ['A', 93, '93+'],
  ['A-', 90, '90+'],
  ['B+', 87, '87+'],
  ['B', 83, '83+'],
  ['B-', 80, '80+'],
  ['C+', 77, '77+'],
  ['C', 73, '73+'],
  ['C-', 70, '70+'],
  ['D+', 67, '67+'],
  ['D', 63, '63+'],
  ['D-', 60, '60+'],
  ['F', 0, '<60'],
];

const num = (v) => (v === '' || v == null ? null : Number(v));
const fmt = (n, digits = 1) => String(Number(n.toFixed(digits)));
const nextId = (list) => Math.max(0, ...list.map((x) => x.id)) + 1;
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const letterOf = (average) =>
  GRADE_SCALE.find(([, min]) => average >= min)[0];

const newRow = (id) => ({
  id, on: true, name: '', grade: '', letter: '', score: '', max: '', weight: '',
});
const blankRows = () => [1, 2, 3, 4].map(newRow);
const exampleRows = () =>
  [
    ['Weekly quizzes', '92', 'A-', '20'],
    ['Midterm exam', '86', 'B', '25'],
    ['Research project', '94', 'A', '20'],
    ['Homework', '88', 'B+', '15'],
  ].map(([name, grade, letter, weight], i) => ({
    ...newRow(i + 1), name, grade, letter, score: grade, max: '100', weight,
  }));

const newCourse = (id) => ({
  id, name: '', letter: '', credits: '', type: 'regular',
});
const blankCourses = () => [1, 2, 3, 4].map(newCourse);

/* ---------- Styles ---------- */

const card =
  'min-w-0 rounded-2xl border border-[#e3e5dc] bg-white p-5 sm:p-6';
const field =
  'h-12 w-full min-w-0 rounded-lg border bg-[#fafaf7] px-3 text-sm text-[#1a2b24] placeholder:text-[#7b867f] focus:border-[#1f5a43] focus:outline-none focus:ring-2 focus:ring-[#1f5a43]/20';
const normalBorder = 'border-[#e0e3db]';
const errorBorder = 'border-red-600';
const outlineBtn =
  'inline-flex h-11 items-center gap-2 rounded-lg border border-[#e0e3db] bg-white px-4 text-sm font-medium text-[#1a2b24] hover:bg-[#fafaf7]';
const softBtn =
  'inline-flex h-9 items-center gap-2 rounded-lg bg-[#e8f0e7] px-3 text-sm font-semibold text-[#1f5a43] hover:bg-[#dce9db]';
const columnLabel =
  'text-[11px] font-semibold uppercase tracking-wider text-[#59675f]';
const twoColumns =
  'grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_390px]';

/* ---------- Hooks ---------- */

function useSaved(key, initial) {
  const [value, setValue] = useState(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved) setValue(JSON.parse(saved));
    } catch {}
    setReady(true);
  }, [key]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [key, value, ready]);

  return [value, setValue];
}

// Results come from "shown", a copy of the inputs made when Calculate is pressed.
function useCalculator(key, data, calculate, summarize) {
  const [shown, setShown] = useState(null);
  const [history, setHistory] = useSaved(`history-${key}`, []);
  const resultRef = useRef(null);

  const output = shown ? calculate(shown) : null;
  const current = shown !== null && same(shown, data);
  const result = output && !output.error ? output : null;
  const problem = current && output?.error ? output : null;

  const submit = (e) => {
    e.preventDefault();
    setShown(data);
    const next = calculate(data);
    if (next.error) return;

    const item = {
      id: Date.now(),
      date: new Date().toISOString(),
      data,
      ...summarize(next, data),
    };
    setHistory((old) =>
      old[0] && same(old[0].data, data) ? old : [item, ...old].slice(0, 20)
    );
    resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  return {
    result,
    problem,
    stale: Boolean(result) && !current,
    submit,
    setShown,
    history,
    setHistory,
    resultRef,
  };
}

/* ---------- Shared components ---------- */

const ICONS = {
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
  plus: 'M12 5v14M5 12h14',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  reset: 'M4 4v6h6M4.5 10a8 8 0 1 1-.5 5',
  chart: 'M5 20h14M8 16v-5M12 16V6M16 16v-8',
  target:
    'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2z',
};

function Icon({ name, size = 16 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}

function NumberField({ value, onChange, label, suffix, placeholder, invalid }) {
  return (
    <div className="relative min-w-0">
      <input
        type="number"
        min="0"
        step="any"
        inputMode="decimal"
        aria-label={label}
        aria-invalid={invalid || undefined}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${field} ${
          invalid ? errorBorder : normalBorder
        } [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none ${
          suffix ? 'pr-8' : ''
        }`}
      />
      {suffix && (
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#66736c]">
          {suffix}
        </span>
      )}
    </div>
  );
}

function LetterField({ value, onChange }) {
  return (
    <select
      aria-label="Letter grade"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`${field} ${normalBorder}`}
    >
      <option value="">Grade</option>
      {Object.keys(LETTERS).map((letter) => (
        <option key={letter} value={letter}>
          {letter}
        </option>
      ))}
    </select>
  );
}

function Segmented({ label, options, value, onChange }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-sm font-semibold">{label}</span>
      <div className="flex rounded-lg bg-[#e6eae2] p-1">
        {options.map(([id, text]) => (
          <button
            key={id}
            type="button"
            aria-pressed={value === id}
            onClick={() => onChange(id)}
            className={`rounded-md px-3 py-1.5 text-sm ${
              value === id
                ? 'bg-white font-semibold text-[#1f5a43] shadow-sm'
                : 'text-[#59675f]'
            }`}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

function DeleteButton({ label, onClick, disabled }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="flex h-12 items-center justify-center text-[#59675f] hover:text-red-700 disabled:opacity-30"
    >
      <Icon name="trash" />
    </button>
  );
}

function CalculateButton({ children, problem }) {
  return (
    <>
      <button
        type="submit"
        className="mt-4 flex h-12 w-full items-center justify-center gap-3 rounded-lg bg-[#1f5a43] px-4 font-semibold text-white hover:bg-[#174634]"
      >
        {children} <Icon name="arrow" />
      </button>
      {problem && (
        <p role="alert" className="mt-3 text-sm font-medium text-red-700">
          {problem.error}
        </p>
      )}
    </>
  );
}

function ResultPanel({ title, value, suffix, text, stale, children }) {
  return (
    <div aria-live="polite" className="rounded-2xl bg-[#1b362d] p-6 text-white">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[11px] font-semibold uppercase tracking-widest text-[#d5dfd8]">
          {title}
        </h2>
        <span className="rounded-lg bg-white/10 p-2 text-[#d9f7a1]">
          <Icon name="chart" />
        </span>
      </div>
      <div className={stale ? 'opacity-50' : ''}>
        <p className="mt-4 flex items-baseline gap-2 text-[#d9f7a1]">
          <span className="text-6xl font-bold tracking-tighter sm:text-7xl">
            {value}
          </span>
          {suffix && <span className="text-3xl">{suffix}</span>}
        </p>
        <p className="mt-3 text-sm text-[#cbd7cf]">{text}</p>
      </div>
      {stale && (
        <p className="mt-3 rounded-lg bg-[#d9f7a1] px-3 py-2 text-sm font-semibold text-[#1b362d]">
          Values changed. Press Calculate to update.
        </p>
      )}
      {children}
    </div>
  );
}

function History({ items, setItems, onOpen }) {
  return (
    <section className={`${card} mt-5`}>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold">Calculation history</h2>
          <p className="mt-1 text-sm text-[#66736c]">
            Your last 20 calculations, saved only in this browser.
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Delete all saved calculations?')) setItems([]);
            }}
            className="shrink-0 text-sm font-semibold text-red-700 hover:underline"
          >
            Clear all
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <p className="mt-4 rounded-lg bg-[#fafaf7] p-4 text-sm text-[#66736c]">
          No calculations yet. Press Calculate to save your first one.
        </p>
      ) : (
        <ul className="mt-4 max-h-96 divide-y divide-[#e3e5dc] overflow-y-auto">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-4 py-3">
              <strong className="min-w-20 text-xl text-[#1f5a43]">
                {item.value}
              </strong>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{item.note}</p>
                <p className="text-xs text-[#66736c]">
                  {new Date(item.date).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpen(item.data)}
                className={softBtn}
              >
                Open
              </button>
              <DeleteButton
                label={`Delete calculation ${item.value}`}
                onClick={() => setItems(items.filter((x) => x.id !== item.id))}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/* ---------- Grade calculator ---------- */

function calculateGrade({ rows, mode }) {
  const items = [];
  const fail = (error, id, key) => ({ error, id, key });

  for (const row of rows) {
    if (row.on === false) continue;

    let grade = null;
    if (mode === 'percent') grade = num(row.grade);
    if (mode === 'letters' && row.letter) grade = LETTERS[row.letter][0];
    if (mode === 'points' && num(row.score) !== null) {
      if (!(num(row.max) > 0))
        return fail('Enter a maximum above 0 for every score.', row.id, 'max');
      grade = (num(row.score) / num(row.max)) * 100;
    }
    if (grade === null) continue;

    const weight = num(row.weight);
    if (grade < 0)
      return fail(
        'Grades cannot be negative.',
        row.id,
        mode === 'points' ? 'score' : 'grade'
      );
    if (weight !== null && weight < 0)
      return fail('Weights cannot be negative.', row.id, 'weight');
    items.push({ id: row.id, grade, weight, max: num(row.max) });
  }

  if (!items.length)
    return fail('Enter at least one grade in a checked row.');

  const weighted = items.some((item) => item.weight !== null);
  const missing = items.find((item) => item.weight === null);
  if (weighted && missing)
    return fail(
      'Add a weight to every graded assignment, or leave all weights empty.',
      missing.id,
      'weight'
    );

  const weightOf = (item) =>
    weighted ? item.weight : mode === 'points' ? item.max : 1;
  const total = items.reduce((sum, item) => sum + weightOf(item), 0);
  if (total <= 0) return fail('Total weight must be above 0.');

  const sum = items.reduce((s, item) => s + item.grade * weightOf(item), 0);
  return {
    average: sum / total,
    count: items.length,
    weighted,
    total,
    items: items.map((item) => ({ ...item, used: weightOf(item) })),
  };
}

const summarizeGrade = (result) => ({
  value: `${fmt(result.average)}%`,
  note: `Grade ${letterOf(result.average)} · ${plural(
    result.count,
    'assignment'
  )}`,
});

function planTarget(result, target, remainingInput) {
  const empty = (text) => ({ label: 'Average needed', value: '–', text });
  const goal = num(target);

  if (!result) return empty('Press Calculate first');
  if (goal === null) return empty('Enter a target grade');
  if (goal < 0) return empty('Target cannot be negative');
  if (result.weighted && result.total > 100.001)
    return empty('Weights add up to more than 100%');

  if (result.weighted && result.total > 99.999) {
    const difference = result.average - goal;
    return difference >= 0
      ? { label: 'Target reached', value: '✓', text: 'All course work is graded' }
      : {
          label: 'Below target',
          value: `−${fmt(-difference)}%`,
          text: 'No course weight remains',
          high: true,
        };
  }

  const remaining = result.weighted ? 100 - result.total : num(remainingInput);
  if (remaining === null) return empty('Enter the remaining course weight');
  if (remaining <= 0 || remaining > 100)
    return empty('Remaining weight must be above 0 and at most 100');

  const need =
    (goal * 100 - result.average * (100 - remaining)) / remaining;
  if (need <= 0)
    return { label: 'Average needed', value: '0%', text: 'Target already secured' };
  return {
    label: 'Average needed',
    value: `${fmt(need)}%`,
    text:
      need > 100
        ? 'Not reachable without extra credit'
        : `On the remaining ${fmt(remaining)}%`,
    high: need > 100,
  };
}

function GradeCalculator() {
  const [rows, setRows] = useSaved('grade-rows', blankRows);
  const [mode, setMode] = useSaved('grade-mode', 'percent');
  const [target, setTarget] = useSaved('grade-target', '');
  const [remaining, setRemaining] = useSaved('grade-remaining', '');
  const [previous, setPrevious] = useState(null);

  const {
    result, problem, stale, submit, setShown, history, setHistory, resultRef,
  } = useCalculator('grade', { rows, mode }, calculateGrade, summarizeGrade);

  const editRows = (next) => {
    setRows(next);
    setPrevious(null);
  };
  const setRow = (id, patch) =>
    editRows(rows.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  const remember = () => setPrevious({ rows, mode, target, remaining });

  const loadExample = () => {
    remember();
    setRows(exampleRows());
    setTarget('90');
    setShown(null);
  };
  const reset = () => {
    remember();
    setRows(blankRows());
    setTarget('');
    setRemaining('');
    setShown(null);
  };
  const undo = () => {
    setRows(previous.rows);
    setMode(previous.mode);
    setTarget(previous.target);
    setRemaining(previous.remaining);
    setPrevious(null);
  };
  const openSaved = (data) => {
    remember();
    setRows(data.rows);
    setMode(data.mode);
    setShown(data);
    resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const isBad = (row, key) => problem?.id === row.id && problem.key === key;
  const allOn = rows.every((row) => row.on !== false);
  const plan = planTarget(stale ? null : result, target, remaining);
  const letter = result ? letterOf(result.average) : null;

  const columns =
    mode === 'points'
      ? 'grid-cols-[28px_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_28px] sm:grid-cols-[28px_minmax(0,1fr)_76px_76px_84px_28px]'
      : 'grid-cols-[28px_minmax(0,1fr)_minmax(0,1fr)_28px] sm:grid-cols-[28px_minmax(0,1fr)_96px_96px_28px]';
  const nameSpan = mode === 'points' ? 'col-span-4' : 'col-span-3';

  return (
    <>
      <div className={twoColumns}>
        <form noValidate onSubmit={submit} className={card}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Assignments</h2>
              <p className="mt-1 text-sm text-[#66736c]">
                Uncheck a row to leave it out of your average.
              </p>
            </div>
            <button
              type="button"
              onClick={loadExample}
              className="shrink-0 rounded-md bg-[#e8f0e7] px-3 py-2 text-xs font-semibold text-[#1f5a43] hover:bg-[#dce9db]"
            >
              Try an example
            </button>
          </div>

          <div className="mt-5">
            <Segmented
              label="Grade format"
              options={[
                ['percent', 'Percent'],
                ['letters', 'Letters'],
                ['points', 'Points'],
              ]}
              value={mode}
              onChange={(value) => {
                setMode(value);
                setPrevious(null);
              }}
            />
          </div>

          <div
            className={`mt-5 hidden items-center gap-2 sm:grid ${columns} ${columnLabel}`}
          >
            <input
              type="checkbox"
              aria-label="Include all assignments"
              checked={allOn}
              onChange={() =>
                editRows(rows.map((row) => ({ ...row, on: !allOn })))
              }
              className="mx-auto h-4 w-4 accent-[#1f5a43]"
            />
            <span className="pl-3">Assignment</span>
            <span>{mode === 'points' ? 'Score' : 'Grade'}</span>
            {mode === 'points' && <span>Max</span>}
            <span>Weight</span>
            <span />
          </div>

          <div className="mt-3 space-y-4 sm:space-y-2">
            {rows.map((row, i) => (
              <div
                key={row.id}
                className={`grid items-center gap-2 ${columns} ${
                  row.on === false ? 'opacity-50' : ''
                }`}
              >
                <input
                  type="checkbox"
                  aria-label={`Include assignment ${i + 1}`}
                  checked={row.on !== false}
                  onChange={(e) => setRow(row.id, { on: e.target.checked })}
                  className="mx-auto h-4 w-4 accent-[#1f5a43]"
                />
                <input
                  aria-label={`Assignment ${i + 1} name`}
                  placeholder={`Assignment ${i + 1}`}
                  value={row.name}
                  onChange={(e) => setRow(row.id, { name: e.target.value })}
                  className={`${field} ${normalBorder} ${nameSpan} sm:col-span-1`}
                />
                <span className="sm:hidden" />
                {mode === 'percent' && (
                  <NumberField
                    label="Grade"
                    placeholder="Grade"
                    suffix="%"
                    invalid={isBad(row, 'grade')}
                    value={row.grade}
                    onChange={(grade) => setRow(row.id, { grade })}
                  />
                )}
                {mode === 'letters' && (
                  <LetterField
                    value={row.letter}
                    onChange={(value) => setRow(row.id, { letter: value })}
                  />
                )}
                {mode === 'points' && (
                  <>
                    <NumberField
                      label="Score"
                      placeholder="Score"
                      invalid={isBad(row, 'score')}
                      value={row.score}
                      onChange={(score) => setRow(row.id, { score })}
                    />
                    <NumberField
                      label="Maximum score"
                      placeholder="Max"
                      invalid={isBad(row, 'max')}
                      value={row.max}
                      onChange={(max) => setRow(row.id, { max })}
                    />
                  </>
                )}
                <NumberField
                  label="Weight"
                  placeholder="Weight"
                  suffix="%"
                  invalid={isBad(row, 'weight')}
                  value={row.weight}
                  onChange={(weight) => setRow(row.id, { weight })}
                />
                <DeleteButton
                  label={`Delete assignment ${i + 1}`}
                  disabled={rows.length === 1}
                  onClick={() => editRows(rows.filter((x) => x.id !== row.id))}
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => editRows([...rows, newRow(nextId(rows))])}
            className={`${softBtn} mt-3`}
          >
            <Icon name="plus" size={14} /> Add assignment
          </button>

          <CalculateButton problem={problem}>Calculate grade</CalculateButton>

          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#e3e5dc] pt-5">
            <button type="button" onClick={reset} className={outlineBtn}>
              <Icon name="reset" size={14} /> Reset
            </button>
            {previous && (
              <button type="button" onClick={undo} className={softBtn}>
                Undo
              </button>
            )}
            <span className="text-xs text-[#66736c]">
              Saved automatically on this device
            </span>
          </div>
        </form>

        <div ref={resultRef} className="flex min-w-0 flex-col gap-5">
          <ResultPanel
            title={
              result?.weighted ? 'Current weighted grade' : 'Current average grade'
            }
            value={result ? fmt(result.average) : '–'}
            suffix={result ? '%' : ''}
            stale={stale}
            text={
              result
                ? `Based on ${plural(result.count, 'graded assignment')}`
                : 'Enter your grades, then press Calculate.'
            }
          >
            <div className="mt-5 border-t border-white/15 pt-4">
              <p className="flex items-center justify-between text-sm font-semibold">
                Letter grade
                <span className="text-2xl text-[#d9f7a1]">{letter ?? '–'}</span>
              </p>
              <div className="mt-3 grid grid-cols-4 gap-1.5 text-center">
                {GRADE_SCALE.map(([name, , range]) => (
                  <div
                    key={name}
                    className={`rounded-lg py-2 ${
                      letter === name
                        ? 'bg-[#d9f7a1] text-[#1b362d]'
                        : 'bg-white/10 text-[#cbd7cf]'
                    }`}
                  >
                    <strong className="block text-sm">{name}</strong>
                    <span className="text-[10px]">{range}</span>
                  </div>
                ))}
              </div>
            </div>

            {result?.weighted && (
              <div className="mt-5 border-t border-white/15 pt-4">
                <p className="text-sm font-semibold">Course weight</p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full rounded-full bg-[#d9f7a1] transition-all"
                    style={{ width: `${Math.min(100, result.total)}%` }}
                  />
                </div>
                <div className="mt-3 flex justify-between text-xs">
                  <span className="font-semibold text-[#d9f7a1]">
                    {fmt(result.total)}% graded
                  </span>
                  <span className="text-[#cbd7cf]">
                    {result.total > 100
                      ? `${fmt(result.total - 100)}% over`
                      : `${fmt(100 - result.total)}% remaining`}
                  </span>
                </div>
              </div>
            )}
          </ResultPanel>

          <section className={card}>
            <div className="flex items-center gap-3">
              <span className="rounded-lg bg-[#e8f0e7] p-2 text-[#1f5a43]">
                <Icon name="target" />
              </span>
              <h2 className="text-lg font-bold">Target planner</h2>
            </div>
            <p className="mt-3 text-sm text-[#66736c]">
              See what you need on your remaining work.
            </p>
            <div className="mt-3 flex items-center justify-between gap-4">
              <span className="text-sm font-semibold">Target final grade</span>
              <div className="w-24 shrink-0">
                <NumberField
                  label="Target final grade"
                  suffix="%"
                  value={target}
                  onChange={(value) => {
                    setTarget(value);
                    setPrevious(null);
                  }}
                />
              </div>
            </div>
            {result && !result.weighted && (
              <div className="mt-3 flex items-center justify-between gap-4">
                <span className="text-sm font-semibold">
                  Remaining course weight
                </span>
                <div className="w-24 shrink-0">
                  <NumberField
                    label="Remaining course weight"
                    placeholder="40"
                    suffix="%"
                    value={remaining}
                    onChange={(value) => {
                      setRemaining(value);
                      setPrevious(null);
                    }}
                  />
                </div>
              </div>
            )}
            <div
              aria-live="polite"
              className="mt-4 flex items-center justify-between gap-3 rounded-lg bg-[#e8f0e7] p-4"
            >
              <div>
                <p className="text-sm font-semibold text-[#1f5a43]">
                  {plan.label}
                </p>
                <p className="mt-1 text-xs text-[#59675f]">{plan.text}</p>
              </div>
              <strong
                className={`shrink-0 text-2xl ${
                  plan.high ? 'text-red-700' : 'text-[#1f5a43]'
                }`}
              >
                {plan.value}
              </strong>
            </div>
          </section>
        </div>
      </div>

      <GradeTools
        result={stale ? null : result}
        rows={rows}
        mode={mode}
        scale={GRADE_SCALE}
        onLoad={openSaved}
      />
      <History items={history} setItems={setHistory} onOpen={openSaved} />
    </>
  );
}

/* ---------- Final exam calculator ---------- */

const EMPTY_FINAL = { current: '', target: '', weight: '' };

function calculateFinal({ mode, values }) {
  const current = num(values.current);
  const target = num(values.target);
  const weight = num(values.weight);

  const missing = ['current', 'target', 'weight'].find(
    (key) => num(values[key]) === null
  );
  if (missing) return { error: 'Fill in all three fields.', key: missing };
  if (weight <= 0 || weight > 100)
    return {
      error: 'Exam weight must be above 0 and at most 100.',
      key: 'weight',
    };
  if (current < 0 || target < 0)
    return {
      error: 'Grades cannot be negative.',
      key: current < 0 ? 'current' : 'target',
    };

  const before = 100 - weight;
  if (mode === 'points' && current > before)
    return {
      error: `Only ${fmt(before)} points were available before the final. For an average, choose "Average %".`,
      key: 'current',
    };

  const earned = mode === 'points' ? current : (current * before) / 100;
  const points = target - earned;
  return { points, weight, earned, target, need: (points / weight) * 100 };
}

const summarizeFinal = (result) => ({
  value: `${fmt(Math.max(0, result.points), 2)} / ${fmt(result.weight)}`,
  note: `${fmt(Math.max(0, result.need))}% needed to reach ${fmt(
    result.target
  )}%`,
});

function FinalCalculator() {
  const [mode, setMode] = useSaved('final-mode', 'points');
  const [values, setValues] = useSaved('final-data', EMPTY_FINAL);

  const {
    result, problem, stale, submit, setShown, history, setHistory, resultRef,
  } = useCalculator('final', { mode, values }, calculateFinal, summarizeFinal);

  const fields = [
    [
      'current',
      mode === 'points' ? 'Points earned so far' : 'Current average',
      'e.g. 40',
    ],
    ['target', 'Target final grade', 'e.g. 65'],
    ['weight', 'Final exam weight', 'e.g. 40'],
  ];

  let text = 'Fill in the three fields, then press Calculate.';
  if (result) {
    if (result.need <= 0) text = 'You have already secured your target.';
    else if (result.need > 100)
      text = `Not reachable without extra credit. Your highest possible grade is ${fmt(
        result.earned + result.weight
      )}%.`;
    else
      text = `Score ${fmt(result.points, 2)} out of ${fmt(
        result.weight
      )} on the final to reach ${fmt(result.target)}%.`;
  }

  return (
    <>
      <div className={twoColumns}>
        <form noValidate onSubmit={submit} className={card}>
          <h2 className="text-2xl font-bold tracking-tight">Your grades</h2>
          <p className="mb-5 mt-1 text-sm text-[#66736c]">
            Enter what you have now and the grade you want.
          </p>
          <Segmented
            label="Current grade"
            options={[
              ['points', 'Points earned'],
              ['average', 'Average %'],
            ]}
            value={mode}
            onChange={setMode}
          />
          <div className="mt-5 space-y-4">
            {fields.map(([key, label, placeholder]) => (
              <div key={key}>
                <p className="mb-2 text-sm font-semibold">{label}</p>
                <NumberField
                  label={label}
                  placeholder={placeholder}
                  suffix={key === 'current' && mode === 'points' ? '' : '%'}
                  invalid={problem?.key === key}
                  value={values[key]}
                  onChange={(value) => setValues({ ...values, [key]: value })}
                />
              </div>
            ))}
          </div>

          <CalculateButton problem={problem}>
            Calculate final score
          </CalculateButton>

          <button
            type="button"
            onClick={() => {
              setValues(EMPTY_FINAL);
              setShown(null);
            }}
            className={`${outlineBtn} mt-4`}
          >
            <Icon name="reset" size={14} /> Reset
          </button>
        </form>

        <div ref={resultRef}>
          <ResultPanel
            title="Score needed on final"
            value={result ? fmt(Math.max(0, result.points), 2) : '–'}
            suffix={result ? `/ ${fmt(result.weight)}` : ''}
            stale={stale}
            text={text}
          >
            {result && (
              <p className="mt-5 flex justify-between border-t border-white/15 pt-4 text-sm">
                <span>As a percentage</span>
                <strong className="text-[#d9f7a1]">
                  {fmt(Math.max(0, result.need))}%
                </strong>
              </p>
            )}
          </ResultPanel>
        </div>
      </div>

      <History
        items={history}
        setItems={setHistory}
        onOpen={(data) => {
          setMode(data.mode);
          setValues(data.values);
          setShown(data);
        }}
      />
    </>
  );
}

/* ---------- GPA calculator ---------- */

function calculateGpa({ courses }) {
  const used = courses.filter((course) => course.letter);
  if (!used.length) return { error: 'Choose at least one grade.' };

  const hasCredits = used.some((course) => num(course.credits) !== null);
  const bad = used.find((course) => !(num(course.credits) > 0));
  if (hasCredits && bad)
    return {
      error:
        'Enter credits above 0 for every graded course, or leave all credits empty.',
      id: bad.id,
    };

  let total = 0;
  let plain = 0;
  let weighted = 0;
  for (const course of used) {
    const credits = hasCredits ? num(course.credits) : 1;
    const points = LETTERS[course.letter][1];
    const extra = { regular: 0, honors: 0.5, ap: 1 }[course.type];
    total += credits;
    plain += points * credits;
    weighted += (points + (course.letter === 'F' ? 0 : extra)) * credits;
  }
  return {
    plain: plain / total,
    weighted: weighted / total,
    count: used.length,
    credits: hasCredits ? total : null,
  };
}

const summarizeGpa = (result, data) => ({
  value: result.plain.toFixed(2),
  note:
    plural(result.count, 'course') +
    (data.level === 'high' ? ` · Weighted ${result.weighted.toFixed(2)}` : ''),
});

function GpaCalculator({ initialLevel = 'college' }) {
  const [level, setLevel] = useState(initialLevel);
  const [courses, setCourses] = useSaved(`gpa-${initialLevel}`, blankCourses);
  const highSchool = level === 'high';

  const {
    result, problem, stale, submit, setShown, history, setHistory, resultRef,
  } = useCalculator(
    `gpa-${initialLevel}`,
    { level, courses },
    calculateGpa,
    summarizeGpa
  );

  const setCourse = (id, patch) =>
    setCourses(courses.map((c) => (c.id === id ? { ...c, ...patch } : c)));

  const columns = highSchool
    ? 'grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_28px] sm:grid-cols-[28px_minmax(0,1fr)_84px_80px_104px_28px]'
    : 'grid-cols-[minmax(0,1fr)_minmax(0,1fr)_28px] sm:grid-cols-[28px_minmax(0,1fr)_96px_96px_28px]';

  return (
    <>
      <div className={twoColumns}>
        <form noValidate onSubmit={submit} className={card}>
          <h2 className="text-2xl font-bold tracking-tight">Courses</h2>
          <p className="mb-5 mt-1 text-sm text-[#66736c]">
            Add the courses you want included in your GPA.
          </p>
          <Segmented
            label="Level"
            options={[
              ['college', 'College'],
              ['high', 'High school'],
            ]}
            value={level}
            onChange={setLevel}
          />

          <div className={`mt-5 hidden gap-2 sm:grid ${columns} ${columnLabel}`}>
            <span className="text-center">#</span>
            <span className="pl-3">Course</span>
            <span>Grade</span>
            <span>Credits</span>
            {highSchool && <span>Type</span>}
            <span />
          </div>

          <div className="mt-3 space-y-4 sm:space-y-2">
            {courses.map((course, i) => (
              <div
                key={course.id}
                className={`grid items-center gap-2 ${columns}`}
              >
                <span className="hidden text-center text-xs text-[#66736c] sm:block">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <input
                  aria-label={`Course ${i + 1} name`}
                  placeholder={`Course ${i + 1}`}
                  value={course.name}
                  onChange={(e) =>
                    setCourse(course.id, { name: e.target.value })
                  }
                  className={`${field} ${normalBorder} col-span-full sm:col-span-1`}
                />
                <LetterField
                  value={course.letter}
                  onChange={(letter) => setCourse(course.id, { letter })}
                />
                <NumberField
                  label="Credits"
                  placeholder="Credits"
                  invalid={problem?.id === course.id}
                  value={course.credits}
                  onChange={(credits) => setCourse(course.id, { credits })}
                />
                {highSchool && (
                  <select
                    aria-label="Course type"
                    value={course.type}
                    onChange={(e) =>
                      setCourse(course.id, { type: e.target.value })
                    }
                    className={`${field} ${normalBorder}`}
                  >
                    <option value="regular">Regular</option>
                    <option value="honors">Honors</option>
                    <option value="ap">AP / IB</option>
                  </select>
                )}
                <DeleteButton
                  label={`Delete course ${i + 1}`}
                  disabled={courses.length === 1}
                  onClick={() =>
                    setCourses(courses.filter((c) => c.id !== course.id))
                  }
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setCourses([...courses, newCourse(nextId(courses))])}
            className={`${softBtn} mt-3`}
          >
            <Icon name="plus" size={14} /> Add course
          </button>

          <CalculateButton problem={problem}>Calculate GPA</CalculateButton>

          <button
            type="button"
            onClick={() => {
              setCourses(blankCourses());
              setShown(null);
            }}
            className={`${outlineBtn} mt-4`}
          >
            <Icon name="reset" size={14} /> Reset
          </button>
        </form>

        <div ref={resultRef}>
          <ResultPanel
            title={highSchool ? 'Unweighted GPA' : 'Your GPA'}
            value={result ? result.plain.toFixed(2) : '–'}
            stale={stale}
            text={
              result
                ? `Based on ${plural(result.count, 'course')}`
                : 'Choose your grades, then press Calculate.'
            }
          >
            {highSchool && result && (
              <p className="mt-5 flex justify-between border-t border-white/15 pt-4 text-sm">
                <span>Weighted GPA</span>
                <strong className="text-[#d9f7a1]">
                  {result.weighted.toFixed(2)}
                </strong>
              </p>
            )}
          </ResultPanel>
        </div>
      </div>

      <GpaTools result={stale ? null : result} />
      <History
        items={history}
        setItems={setHistory}
        onOpen={(data) => {
          setLevel(data.level);
          setCourses(data.courses);
          setShown(data);
        }}
      />
    </>
  );
}

/* ---------- Page ---------- */

export default function CalculatorApp({ page, heading, intro, children }) {
  const container = 'mx-auto w-full max-w-[1120px] px-4 sm:px-6';

  return (
    <div
      className={`${inter.className} min-h-screen bg-[#f8f6ed] text-[#1a2b24] antialiased`}
    >
      <header className="border-b border-[#e3e5dc]">
        <div
          className={`${container} flex flex-wrap items-center justify-between gap-3 py-3`}
        >
          <Link href="/" className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1b362d] text-sm font-bold text-[#d9f7a1]"
            >
              +=
            </span>
            <span className="text-lg font-bold tracking-tight">gradebench</span>
          </Link>
          <nav aria-label="Calculators" className="flex flex-wrap gap-1 text-sm">
            {NAV.map(([id, href, label]) => (
              <Link
                key={id}
                href={href}
                aria-current={page === id ? 'page' : undefined}
                className={`rounded-md px-3 py-2 ${
                  page === id
                    ? 'bg-[#e8f0e7] font-semibold text-[#1f5a43]'
                    : 'text-[#59675f] hover:text-[#1a2b24]'
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className={`${container} py-10`}>
        <h1 className="text-4xl font-bold tracking-tighter sm:text-6xl">
          {heading}
        </h1>
        <p className="mb-7 mt-4 text-[#59675f]">{intro}</p>

        {page === 'grade' && <GradeCalculator />}
        {page === 'final' && <FinalCalculator />}
        {page === 'gpa' && <GpaCalculator key="college" />}
        {page === 'high' && <GpaCalculator key="high" initialLevel="high" />}

        {children}
      </main>

      <footer className="border-t border-[#e3e5dc]">
        <div
          className={`${container} flex flex-wrap justify-between gap-2 py-5 text-xs text-[#59675f]`}
        >
          <strong className="text-[#1f5a43]">gradebench</strong>
          <span>Grading scales vary by school. Check your course syllabus.</span>
        </div>
      </footer>
    </div>
  );
}