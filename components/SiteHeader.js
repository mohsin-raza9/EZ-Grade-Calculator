'use client';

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
