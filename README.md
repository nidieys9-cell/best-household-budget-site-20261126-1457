# Household Budget Atlas

A static household-budget site for the make.fun competition
“Make the best household budget site” (best-household-budget-site-20261126-1457).

**Status: BUILT ONLY, NOT SUBMITTED.** Staged here; submission needs the user's
confirmation to use the kit (bundle/check/submit were never run, no GitHub
repository was created, nothing was pushed or uploaded).

## What it is

One made-up example family (two working adults, one school-age child, a
Chinese city) tracked month by month through 2025: take-home pay ¥12,000 a
month plus a ¥3,000 December bonus, nine spending categories, three savings
goals, and ten recurring bills. Next to it, the national averages for China
from the National Bureau of Statistics (2024). Every figure names its source
and year; approximate values say so. No real person's data anywhere.

## Pages

- **Overview** — headline cards for the selected month, income-vs-spending
  chart (or savings-balance trend), 50/30/20 summary.
- **Income** — national averages table (yearly/monthly toggle), the family's
  pay sources, and a 50/30/20 calculator for any monthly pay.
- **Spending** — category donut, filterable table (all / needs / wants),
  share bars; month selector changes every figure.
- **Savings goals** — three goals with progress bars, a goal + extra-saving
  calculator that counts down the months to done, and the year's balance trend.
- **Bills** — ten recurring bills with due dates; checkboxes mark bills paid
  and update the totals live; sortable by due date or amount.

## Layout

- `app/` — the static site (index.html, style.css, data.js, charts.js,
  views.js, main.js). No build step, zero network requests, hand-drawn SVG.
- `screenshots/` — 4 real renders (desktop 1280×860 + phone 390×844).
- `main.ts` — hand-in program: copies app/ + screenshots/ to /output and
  writes dossier.json via `vendor/makefun-frontend.ts` (byte-identical to the
  kit starter copy).
- `NOTES.md` — sources, iteration log, verification results.

## Verify locally

```sh
mkdir -p /tmp/budget-out1 /tmp/budget-out2
MAKEFUN_OUTPUT_DIR=/tmp/budget-out1 node main.ts
MAKEFUN_OUTPUT_DIR=/tmp/budget-out2 node main.ts
diff -r /tmp/budget-out1 /tmp/budget-out2   # dossier.json byte-identical
```

Serve `app/` over plain HTTP (or open `app/index.html` with
`--allow-file-access-from-files`) — the site uses only relative paths.
