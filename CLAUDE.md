# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A static Advent-style Bible reading page: 25 "doors" for December 1–25. Each door opens one Scripture passage, and readers can mark it as read. There is no build step, no dependencies and no tests. Google Fonts (Playfair Display, Lora) is the only external resource.

- `index.html`: markup only
- `css/style.css`: all styles
- `js/app.js`: all behaviour, wrapped in an async IIFE
- `data/readings.json`: the 25 readings, fetched at startup

To run it, use `python3 -m http.server` and open `http://localhost:8000/#day-5`. Opening the file from disk (`file://`) breaks the `fetch`, and the page shows an error message instead of the readings.

Deployment is `.github/workflows/pages.yml`, which runs on push to `master`. It checks that `readings.json` lists days 1–25 in order, then copies only `index.html css js data` into `_site` and deploys that folder to GitHub Pages. **If you add a new top-level folder the site needs, add it to the `cp` line in the workflow.**

## How it works

- **Data:** `readings.json` is an array of `{day, section, ref, verses:[[verseNum, text], ...]}`. The code reads it as `PLAN[day-1]`, so the order matters. The verse text is the World English Bible (public domain), and the footer and README credit it. If you add or edit passages, use WEB text only. Day 25 (Luke 2:1–20) intentionally repeats the passages from days 11–13. Sections are just the `section` string on each day, so renaming a section means changing it on every day.
- **Rendering:** `go(day, push)` sets `sel`, then redraws the door grid (`drawCal`) and the reading pane (`drawRead`) with `innerHTML`. Every data string goes through `esc()`. Event handling is delegated on `#cal` and `#read`, and arrow keys move between days.
- **"Today"** is taken from the device clock: in December, days 1–25 count. The year is not checked. On load, the page picks the day in this order: `#day-N` hash, then today, then the first unread day.
- **Progress** is stored in `localStorage` under `KEY = 'xmas-reading-2026'`, as an array of day numbers. All storage access is wrapped in try/catch. If you change the key for a new year, everyone's saved check marks are lost.
- **Theming:** colour tokens on `:root` use `light-dark()`, and `[data-theme=light|dark]` overrides the system setting. The design brief (voice, palette, layout) is the comment at the top of `style.css`. Follow it when you change the look.
