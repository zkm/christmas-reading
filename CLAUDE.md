# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A static Advent-style Bible reading page: 25 "doors" for December 1–25. Each door opens one Scripture passage, and readers can mark it as read. The site has no build step and no runtime dependencies. Yarn 4 (pinned via `packageManager`, `node-modules` linker in `.yarnrc.yml`) is only for dev tooling. Use Yarn, not npm: there is no `package-lock.json`. Google Fonts (Playfair Display, Lora) is the only external resource.

- `index.html`: markup and meta/Open Graph tags
- `css/style.css`: all styles
- `js/app.js`: all behaviour, wrapped in an async IIFE (a classic script, not a module)
- `data/readings.json`: the 25 readings, fetched at startup
- `img/`, `manifest.webmanifest`: favicon, app icons and the 1200×630 social preview (`og.png`). The Open Graph tags use absolute `zkm.github.io` URLs, so update them if the site moves.

## Commands

- `yarn serve` (or `python3 -m http.server`), then open `http://localhost:8000/#day-5`. Opening the file from disk (`file://`) breaks the `fetch`, and the page shows an error message instead of the readings.
- `yarn check` runs everything CI runs: `format:check`, `lint` (ESLint + Stylelint + html-validate) and `test` (Playwright).
- `yarn format` runs Prettier on the repo. Stylelint's `--fix` can also clear most CSS lint errors.
- `yarn playwright test -g "<name>"` runs a single test. The tests start their own `python3 -m http.server` on port 4173. First-time setup needs `yarn playwright install chromium`.

html-validate's `doctype-style` and `void-style` rules are off because they conflict with Prettier's output.

## CI and deploy

`.github/workflows/pages.yml` has a `check` job (format, lint, tests) that runs on every push and PR. The `deploy` job runs only on `master` and only after `check` passes. It copies `index.html manifest.webmanifest css js data img` into `_site` and publishes that folder to GitHub Pages. **If you add a top-level file or folder the site needs, add it to that `cp` line.**

## How it works

- **Data:** `readings.json` is an array of `{day, section, ref, verses:[[verseNum, text], ...]}`. The code reads it as `PLAN[day-1]`, so the order matters. A test enforces this. The verse text is the World English Bible (public domain), and the footer and README credit it. If you add or edit passages, use WEB text only. Day 25 (Luke 2:1–20) intentionally repeats the passages from days 11–13. Sections are just the `section` string on each day.
- **Rendering:** `go(day, {push, focus, announce})` sets `sel` and rebuilds both the door grid (`drawCal`) and the reading pane (`drawRead`) with `innerHTML`. Every data string goes through `esc()`.
- **Focus handling (accessibility):** because of the `innerHTML` rebuild, the focused element is destroyed on every update. The `focus` option (`"door"`, `"heading"`, or an element id such as `"next"`) says where focus lands afterwards, and it falls back to the `h2` (`tabindex="-1"`) when the target is disabled. Any new control inside `#cal` or `#read` needs the same treatment, or keyboard users get thrown back to the top of the page. The tests in "keyboard focus is kept" cover this.
- **Announcements:** `#read` is _not_ a live region. Short messages go to the visually hidden `#status` (`role="status"`) instead.
- **"Today"** is taken from the device clock: in December, days 1–25 count. The year is not checked. On load, the page picks the day in this order: `#day-N` hash, then today, then the first unread day. Tests pin the clock to December 10 with `page.clock.setFixedTime`.
- **Progress** is stored in `localStorage` under `KEY = 'xmas-reading-2026'`, as an array of day numbers. All storage access is wrapped in try/catch. If you change the key for a new year, everyone's saved check marks are lost.
- **Layout:** the page is a single stacked column. At `width >= 1000px`, `body` becomes a two-column grid with the header and calendar sticky on the left and the reading on the right.
- **Theming:** colour tokens on `:root` use `light-dark()`. `--red` is for text and is lighter in dark mode so it meets 4.5:1. `--red-fill` is for backgrounds with white text on top. Don't merge them: a single red can't pass both. The design brief (voice, palette, layout) is the comment at the top of `style.css`.

Yarn's age gate refuses package versions published too recently ("quarantined"). If an install fails with YN0016, keep the gate and loosen or lower the version range instead of turning it off.
