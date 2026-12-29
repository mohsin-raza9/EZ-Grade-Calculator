import { readFileSync, writeFileSync } from 'node:fs';

const APP = 'components/CalculatorApp.js';
const TOOLS = 'components/Tools.js';
let app = readFileSync(APP, 'utf8');
let tools = readFileSync(TOOLS, 'utf8');
const missing = [];

function swap(text, name, pattern, replacement) {
  if (!pattern.test(text)) {
    missing.push(name);
    return text;
  }
  return text.replace(pattern, () => replacement);
}

if (!app.includes('const place =')) {
  app = swap(
    app,
    'layout',
    /const plan = planTarget\(freshResult, target, remaining\);/,
    `const plan = planTarget(freshResult, target, remaining);
  const place = !result
    ? { form: 'lg:row-span-2', report: '', planner: 'lg:col-start-2' }
    : result.weighted && result.total < 99.999
    ? { form: '', report: 'lg:row-span-2', planner: 'lg:col-start-1' }
    : { form: '', report: '', planner: 'lg:col-span-2' };`
  );
}

app = swap(
  app,
  'form',
  /<form\s+noValidate\s+onSubmit=\{submit\}\s+className=\{(?:card|`[^`]*`)\}\s*>/,
  '<form noValidate onSubmit={submit} className={`${card} lg:col-start-1 lg:row-start-1 ${place.form}`}>'
);
app = swap(
  app,
  'report',
  /className=(?:"min-w-0 scroll-mt-4 lg:col-start-2[^"]*"|\{`min-w-0 scroll-mt-4 lg:col-start-2[^`]*`\})/,
  'className={`min-w-0 scroll-mt-4 lg:col-start-2 lg:row-start-1 ${place.report}`}'
);
app = swap(
  app,
  'planner',
  /<section className=\{`\$\{card\} (?:flex flex-col )?lg:(?:col-start-1|row-start-2)[^`]*`\}>/,
  '<section className={`${card} flex flex-col lg:row-start-2 ${place.planner}`}>'
);
app = swap(
  app,
  'planner answer',
  /mt-4 flex (?:max-h-36 grow )?items-center justify-between gap-3 rounded-lg bg-\[#e8f0e7\] p-4/,
  'mt-4 flex max-h-36 grow items-center justify-between gap-3 rounded-lg bg-[#e8f0e7] p-4'
);

if (tools.includes('ScaleTiles')) {
  tools = swap(
    tools,
    'result tiles',
    /\) : \(\s*<div className="flex flex-1 flex-col">\s*<h3 className="text-sm font-bold">Your place on the grade scale<\/h3>[\s\S]*?<\/div>\s*\)\}/,
    ') : null}'
  );
  tools = swap(
    tools,
    'empty tiles',
    /<div className="flex flex-1 flex-col p-5">\s*<h3 className="font-bold">Grade scale<\/h3>[\s\S]*?<\/div>/,
    `<p className="p-5 text-center text-sm text-[#66736c]">
          Enter your grades and press Calculate to see your full report.
        </p>`
  );
  tools = swap(
    tools,
    'tile code',
    /\/\/ These tiles grow[\s\S]*?(?=function NeedRows)/,
    ''
  );
}

if (missing.length) {
  console.log('Nothing changed. Not found:', missing.join(', '));
} else {
  writeFileSync(APP, app);
  writeFileSync(TOOLS, tools);
  console.log('Done! Refresh the page.');
}