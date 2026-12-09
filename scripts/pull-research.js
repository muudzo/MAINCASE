#!/usr/bin/env node
/**
 * Pull 4-hour research click CSVs from Vercel Blob into ./research-data/
 *
 * Usage:
 *   npm run pull-research
 *   node scripts/pull-research.js --window 2026-12-09_12-16
 *   node scripts/pull-research.js --url https://maincase.vercel.app
 *   node scripts/pull-research.js --list
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT_DIR, 'research-data');
const DEFAULT_BASE_URL = 'https://maincase.vercel.app';

function parseArgs(argv) {
  const opts = {
    url: process.env.RESEARCH_BASE_URL || DEFAULT_BASE_URL,
    windows: [],
    listOnly: false
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if ((arg === '--url' || arg === '-u') && argv[i + 1]) {
      opts.url = argv[++i].replace(/\/+$/, '');
    } else if ((arg === '--window' || arg === '-w') && argv[i + 1]) {
      opts.windows.push(...argv[++i].split(',').map((s) => s.trim()).filter(Boolean));
    } else if (arg === '--list' || arg === '-l') {
      opts.listOnly = true;
    }
  }
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const summaryUrl = `${opts.url}/api/export`;

  console.log(`\nFetching 4-hour research windows from ${summaryUrl}...`);
  const res = await fetch(summaryUrl, { headers: { Accept: 'application/json' } });
  if (!res.ok) {
    const text = await res.text();
    console.error(`Error (${res.status}): ${text.slice(0, 300)}`);
    process.exit(1);
  }

  const data = await res.json();
  const allWindows = Array.isArray(data.windows) ? data.windows : [];

  if (allWindows.length === 0) {
    console.log('No research click data found yet.');
    return;
  }

  console.log(`\nFound ${allWindows.length} 4-hour block(s) (${data.totalEvents} total events):`);
  for (const w of allWindows) {
    const pids = (w.participants || []).join(', ') || '-';
    console.log(
      `  • ${w.key}  (${w.label})  ->  ${w.actionClicks} clicks, ${w.deadClicks} dead clicks, ${w.screenViews} screens  [IDs: ${pids}]`
    );
  }

  if (opts.listOnly) return;

  const targetWindows =
    opts.windows.length > 0
      ? allWindows.filter((w) => opts.windows.includes(w.key))
      : allWindows;

  if (targetWindows.length === 0) {
    console.log(`\nNo matching 4-hour windows found for: ${opts.windows.join(', ')}`);
    return;
  }

  await fs.mkdir(OUT_DIR, { recursive: true });
  console.log(`\nSaving CSVs to ${OUT_DIR}/:`);

  for (const w of targetWindows) {
    const csvUrl = `${opts.url}/api/export?windows=${encodeURIComponent(w.key)}&format=csv`;
    const csvRes = await fetch(csvUrl);
    if (!csvRes.ok) {
      console.error(`  ✗ Failed to download ${w.key} (HTTP ${csvRes.status})`);
      continue;
    }
    const csvText = await csvRes.text();
    const outPath = path.join(OUT_DIR, `${w.key}.csv`);
    await fs.writeFile(outPath, csvText, 'utf8');
    console.log(`  ✓ research-data/${w.key}.csv  (${w.totalEvents} rows)`);
  }

  console.log('\nDone! Open any 4-hour CSV in Excel, Google Sheets, or Python/R.\n');
}

main().catch((err) => {
  console.error('Pull failed:', err);
  process.exit(1);
});
