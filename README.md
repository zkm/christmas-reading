# Christmas Bible Reading

An Advent-style reading plan for December 1–25. Each day opens one door on the calendar with a short Scripture passage, moving from the Old Testament prophecies, through the birth of Jesus and the gift of salvation, to the promise of His return. Christmas Day is the full nativity story from Luke 2.

- Today's door is highlighted in gold during December.
- Mark each day as read. Your progress is saved in your browser on that device.
- Link to a specific day with `#day-N`, for example `index.html#day-12`.
- Use the left and right arrow keys to move between days.
- Works in light and dark mode and on phones.

## Running locally

The page loads its readings with `fetch`, so it needs to be served over HTTP. Opening `index.html` directly from disk won't load the readings.

```sh
python3 -m http.server
```

Then open <http://localhost:8000>.

## Project layout

| Path | Contents |
| --- | --- |
| `index.html` | Page markup |
| `css/style.css` | Styles and light/dark colour tokens |
| `js/app.js` | Calendar, reading view and saved progress |
| `data/readings.json` | The 25 daily readings |

There is no build step and there are no dependencies.

## Editing the readings

Each entry in `data/readings.json` looks like this:

```json
{"day": 1, "section": "The Prophecy", "ref": "Isaiah 7:14", "verses": [[14, "Therefore the Lord himself will give you a sign. ..."]]}
```

The file must list days 1–25 in order. The deploy workflow checks this and stops if it doesn't.

## Deployment

Every push to `master` deploys the site to GitHub Pages through `.github/workflows/pages.yml`. You can also run it by hand from the Actions tab. To set it up the first time, go to **Settings → Pages** in the repository and set **Source** to **GitHub Actions**.

## License

The code is under the [MIT License](LICENSE). Scripture quotations are from the [World English Bible](https://worldenglish.bible/), which is in the public domain.
