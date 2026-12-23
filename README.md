# QA Health Monitor

Reusable scheduled UI/API smoke tests with real history and a lightweight dashboard.

[![Daily QA Health Monitor](https://github.com/Benzilya/qa-health-monitor/actions/workflows/monitor.yml/badge.svg)](https://github.com/Benzilya/qa-health-monitor/actions/workflows/monitor.yml)

**[Latest report](docs/latest.md) Р вЂ™Р’В· [Raw history](docs/history.json)**

## Checks

| UI (Playwright / Chromium) | API (read-only GET) |
|---|---|
| Page navigation and HTTP status | Expected HTTP status, including negative cases |
| Visible elements and text | Content-Type |
| Visible links and HTTP 2xx | JSON required fields and exact values |
| Uncaught JavaScript errors | Latency threshold |
| Horizontal overflow at desktop and mobile viewport | Response time history |

Failures include expected vs actual values for assertions, error messages, and screenshots when available. Run JSON and screenshots are Actions artifacts. The dashboard shows recent history and timings. No synthetic activity.

## Try locally

Node.js 22+ and npm are required.

    npm ci
    npx playwright install chromium
    npm test
    npm run monitor

The example uses a self-contained loopback web/API fixture (demo.mjs), not someone else's infrastructure. No external target or credentials required. Open docs/index.html for the dashboard. The monitor exits non-zero if any configured check fails, but records the run.

## Use it for your own project

1. Fork or clone this repository into your own repo.
2. Edit monitor.config.json: set startDemo to false, baseUrl to an authorized HTTP(S) origin and configure paths/selectors/statuses/JSON checks.
3. Enable Actions, allow the workflow to write repository contents, run **Daily QA Health Monitor Р Р†РІР‚В РІР‚в„ў Run workflow** once. It also runs daily at 05:23 UTC and on changes to checks. Your PC can be off.
4. Open docs/index.html locally or opt in to Pages: Settings в†’ Pages в†’ Source: GitHub Actions, then create the repository variable DEPLOY_PAGES=true. The dashboard deploys after each monitor run.

All checks are GET-only, paths must remain on the configured origin, and the sample is low traffic. Add checks only for services you own or are authorized to test. No auth or writes in this starter. Do not expose production credentials, sensitive URLs, response values, or screenshots in a public repo. Browser navigation is not a security sandbox; use trusted targets.

## Configuration

- timeoutMs: timeout per operation.
- UI: name, path, status, viewport width/height, selectors with optional text, optional links, noPageErrors, noHorizontalScroll.
- API: name, path, status, maxLatencyMs, contentType (media type only), requiredFields (dot-separated JSON paths), expected (field path Р Р†РІР‚В РІР‚в„ў exact JSON value).
- QA_CONFIG: alternate local configuration file; QA_REPORT_DIR: alternate report output directory.

Smoke monitoring, not performance or load testing. Network/runner variance affects timing. Local demo times are not production availability data. Scheduled runs may be delayed or disabled by GitHub (including inactivity); check Actions if updates stop. Only genuine measurements are added; bot-authored reports are not personal contribution claims.

MIT licensed. Feel free to adapt.
