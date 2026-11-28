// The Real Deal Finder — a Black Friday deal board, handed in by this file.
//
// What the board is: 40 real Black Friday / Cyber Monday deals, found and
// checked by the agent on 28 Nov 2026 and held in app/data.js, each with its
// store, a link to the product there, the sale price, the usual price, the
// discount, when the price was checked, the roundup it was read in, and a
// four-level verdict (all-time low, strong, fair, barely a deal) with the
// evidence in one line. The site is plain static files under app/ —
// app/index.html, style.css, main.js, views.js and data.js — no build step,
// no network request at run time, and it works on a desktop and on a phone.
// Search, category, store, discount and verdict filters live in the hash,
// so any filtered board is its own address (see shots.json for the views
// the four screenshots in screenshots/ were taken of).
//
// What this program does: it copies app/ and screenshots/ from beside this
// file into the output directory (/output in the grader, or whatever
// MAKEFUN_OUTPUT_DIR names outside it) and writes /output/dossier.json
// with buildDossier from vendor/makefun-frontend.ts — the dossier the
// judge reads (screenshots, first-load files and bytes, and the source).
// vendor/makefun-frontend.ts stays exactly as the kit shipped it: the
// scorer rebuilds the dossier with its own copy and compares the two byte
// for byte, so the vendored file must not change.
//
// Run the site locally with `node serve.ts`, then open http://localhost:8080.
// Build the hand-in locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The caps below mirror the scorer's own limits (reference/gate.json):
// text_max_bytes is the only one that shapes the dossier's bytes; the rest
// refuse an entry the scorer would refuse anyway — more than 4 screenshots
// or one over 256 KiB, more than 993 files and directories in app/, or
// app/ over 16 MiB. app/ shares /output's own 1,000-entry cap with
// screenshots/ and dossier.json, so the board is kept well inside them.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
