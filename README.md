# NSE Tracker

A phone-first web app for following Kenyan (NSE) shares: live prices, your portfolio, dividends, news, price alerts and notifications.
It is plain HTML and JavaScript hosted on GitHub Pages. Nothing needs to be installed, and every file can be edited from a phone in the GitHub app or browser.

## How it works (the short version)

1. **A bot collects the data.** The workflow `.github/workflows/prices.yml` runs `scripts/fetch-data.mjs`, which writes `prices.json` (and `prices.txt` as a backup) and `news.json`, and saves every news story to `news-archive-YYYY.json`. `scripts/fetch-dividends.mjs` writes `dividends.json`.
2. **cron-job.org starts the bot** during market hours (every 10 minutes, plus a close run). GitHub's own schedule is a backup.
3. **The app reads those files** from its own site and falls back to `raw.githubusercontent.com` if needed.
4. **Your trades are saved on your phone and in your Firebase account** (project `nse-tracker`). Rules let each signed-in user read and write only their own `users/{uid}` data.
5. **`scripts/send-alerts.mjs`** (run by the same workflow) sends phone notifications through Firebase Cloud Messaging.

## Files

| File | What it does |
|---|---|
| `index.html` | The app shell, the original screens and the main logic |
| `ui.js` | The dark glass look, plus shared helpers |
| `trade.js`, `watchlist.js`, `insights.js`, `graphs.js`, `divcheck.js` | Features added on top of `index.html` |
| `search.js` | "Search saved news" on the News tab |
| `safety.js` | Safer Delete all data and backup restore |
| `cloud.js`, `push.js` | Sign-in, sync and phone alerts (these load as modules) |
| `sw.js` | Offline support and notification display |
| `tickers.json` | **The one list of companies** (code, name, sector, suspended/warning/hidden flags) |
| `companies.json` | About text and financial history per company |
| `holidays.json` | Moving holidays (Good Friday, Idd-ul-Fitr, election day...) |
| `prices.json`, `prices.txt`, `news.json`, `news-archive-*.json`, `dividends.json` | Written by the bot: do not edit by hand |
| `push-config.json` | The public push key |

## Everyday jobs

- **Add or change a holiday:** edit `holidays.json` (format `"2027-03-10": "Idd-ul-Fitr"`).
- **Add a new listing or mark a company suspended:** edit `tickers.json`. Add `"suspended": true`, `"warn": "text"` or `"hide": true` as needed.
- **Update a company's figures:** edit its entry in `companies.json`. Add `"checked": "YYYY-MM-DD"` only after you have checked the numbers against published results.
- **After changing a script such as `ui.js`:** raise its number in `index.html` (for example `ui.js?v=9` to `ui.js?v=10`) so phones load the new file. To make every phone refresh everything, raise `CACHE` in `sw.js`.
- **Trading hours:** the NSE closes at 4:00 PM from 4 January 2027 (3:00 PM before). The app and notifications switch by date. The cron-job.org jobs need updating separately.

## Secrets and keys

- `FIREBASE_SERVICE_ACCOUNT` is a GitHub Actions secret (Settings, then Secrets and variables, then Actions). Never put it in a file or a chat.
- The Firebase browser key in `cloud.js` is public by design. It is restricted to this site's addresses and to five APIs (Firestore, Identity Toolkit, Token Service, FCM Registration, Installations).

## If something looks wrong

- Open the **Actions** tab, then **Update NSE data**, and read the log of "Fetch prices and news". Feeds that fail say `FAILED` and the run carries on.
- A green run with an old price usually means the source had no new data (weekend, holiday or suspended company).
- Run the workflow by hand with **test** ticked to send a test notification, or **demo** ticked to send one sample of each notification type.

Headlines and figures come from public sources and can be late or wrong. Check anything important on the company's or the NSE's own site. This is not financial advice.
