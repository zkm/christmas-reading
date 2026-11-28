# Christmas Bible Reading

An Advent-style reading plan for December 1–25. Each day opens one door on the calendar with a short Scripture passage, moving from the Old Testament prophecies, through the birth of Jesus and the gift of salvation, to the promise of His return. Christmas Day is the full nativity story from Luke 2.

- Today's door is highlighted in gold during December.
- Mark each day as read. Your progress is saved in your browser on that device.
- Link to a specific day with `#day-N`, for example `index.html#day-12`.
- Use the left and right arrow keys to move between days.
- Works in light and dark mode, on phones, and with a keyboard or screen reader. It is tested against WCAG 2.2 AA.

## Running locally

The page loads its readings with `fetch`, so it needs to be served over HTTP. Opening `index.html` directly from disk won't load the readings.

```sh
python3 -m http.server
```

Then open <http://localhost:8000>.

## Project layout

| Path                   | Contents                                        |
| ---------------------- | ----------------------------------------------- |
| `index.html`           | Page markup                                     |
| `css/style.css`        | Styles and light/dark colour tokens             |
| `js/app.js`            | Calendar, reading view and saved progress       |
| `data/readings.json`   | The 25 daily readings                           |
| `img/`                 | Favicon, app icons and the social preview image |
| `manifest.webmanifest` | Lets phones add the page to the home screen     |

The site itself has no build step and no runtime dependencies. Yarn (4, pinned in `package.json`) is only used for the development tools below.

## Checks

Install the tools once with `yarn install` and `yarn playwright install chromium`. Then:

| Command       | What it does                                                                                                                            |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `yarn format` | Formats everything with Prettier                                                                                                        |
| `yarn lint`   | ESLint for JS, Stylelint for CSS, html-validate for HTML                                                                                |
| `yarn test`   | Playwright tests: behaviour, keyboard focus, layout at phone to desktop widths, and an axe-core WCAG 2.2 AA scan in light and dark mode |
| `yarn check`  | All of the above, as CI runs them                                                                                                       |

Run a single test by name with `yarn playwright test -g "survives a reload"`. The tests start their own server on port 4173.

## Editing the readings

Each entry in `data/readings.json` looks like this:

```json
{
  "day": 1,
  "section": "The Prophecy",
  "ref": "Isaiah 7:14",
  "verses": [[14, "Therefore the Lord himself will give you a sign. ..."]]
}
```

The file must list days 1–25 in order, and every day needs a section, a reference and at least one verse. The tests check this.

## Deployment

Every push to `master` runs the checks and, if they pass, deploys the site to GitHub Pages through `.github/workflows/pages.yml`. Pull requests run the checks without deploying. You can also run it by hand from the Actions tab. To set it up the first time, go to **Settings → Pages** in the repository and set **Source** to **GitHub Actions**.

## License

The code is under the [MIT License](LICENSE). Scripture quotations are from the [World English Bible](https://worldenglish.bible/), which is in the public domain.
