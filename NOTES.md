# NOTES — Household Budget Atlas (best-household-budget-site-20261126-1457)

Status: BUILT ONLY, NOT SUBMITTED. Staged in this directory; submission needs
the user's confirmation to use the kit (bundle/check/submit were never run, no
GitHub repository was created, nothing was pushed or uploaded).

## Family and figures chosen
One made-up example family: two working adults and one school-age child in a
Chinese city. Take-home pay ¥12,000 a month, steady all year, plus a ¥3,000
year-end bonus in December. Monthly spending is nine categories that add to
¥10,000 in a plain month (housing ¥3,000, food ¥2,400, transport ¥900,
education ¥1,200, healthcare ¥600, household goods ¥400, clothing ¥500,
entertainment ¥600, other ¥400); each month applies small seasonal
multipliers (Spring Festival food, September school costs, November shopping)
and every total shown is the exact sum of its categories. No real person's
data is used anywhere.

## Sources used (each figure cites one)
- National Bureau of Statistics of China, 2024 (per-capita disposable income:
  national ¥41,314, urban ¥54,188, rural ¥23,119; consumption expenditure:
  national ¥28,227, urban ¥34,557, rural approx. ¥19,200; food share of
  spending approx. 30% — Engel coefficient)
- Derived from the figures above (average person saves ¥13,087/yr, about
  31.7% of income; urban income 2.34× rural)
- Example household (all family figures, labelled as such on every page)

## Sections and charts
- Overview (#/): 4 headline cards for the selected month; income-vs-spending
  grouped bars or savings-balance trend line, with month and chart-type
  selectors; 50/30/20 summary against the month's real needs share.
- Income (#/income): national averages table with yearly/monthly toggle;
  the family's three pay sources; 50/30/20 calculator for any monthly pay.
- Spending (#/spending): category donut (9 slices), filterable table
  (all / needs / wants) with live count and total, share bars; month selector
  re-prices every figure.
- Savings (#/savings): 3 goals with progress bars (emergency fund
  ¥21,600/¥36,000, holiday ¥5,200/¥8,000, laptop ¥3,600/¥6,000); goal +
  extra-saving calculator counting down the months to done; savings-balance
  line chart for the year.
- Bills (#/bills): 10 recurring bills with due dates; checkboxes mark bills
  paid and update paid / still-to-pay totals live; sortable by due date or
  amount.
- Charts total: grouped bars (income vs spending), 2 line charts (savings
  balance, reused on overview and savings), 1 donut, share bars, goal
  progress bars — all hand-drawn SVG from data.js figures.
- Every control was driven in headless Chrome and verified to change the
  page (see below).

## Two rounds of local iteration
- v1: full site built; verified in headless Chrome (desktop 1280×860 and
  phone 390×844): all 5 pages rendered, no failed requests, no horizontal
  overflow. Self-review of the screenshots and the run found:
  (1) the two number inputs (50/30/20 pay, extra saving) threw
  `InvalidStateError` — `setSelectionRange` is not supported on
  `type="number"` inputs, 2 console exceptions per run;
  (2) the "— selected" suffix on a goal name wrapped onto its own line;
  (3) screenshots were taken with test-mutated state (November, trend chart)
  instead of the default January view.
- v2: number inputs now refocus without `setSelectionRange`; the selected-goal
  marker moved into the goal note line ("Selected goal — …"); screenshots are
  taken after a fresh reload so they show the default state. Re-verified:
  all 5 pages, controls re-tested, screenshots re-taken — 44/44 checks pass,
  zero console errors.

## Verification results
- Controls (CDP, /tmp/budget-verify.mjs): 44/44 PASS — month selector
  (Jan ¥10,520 → Sep ¥10,580 spending, saving ¥1,420), chart-type swap to
  savings-balance trend, 50/30/20 calculator (¥20,000 pay → ¥10,000 /
  ¥6,000 / ¥4,000), income yearly/monthly toggle, spending filter
  (needs 6 rows, wants 3 rows; November total ¥10,400), savings goal select
  (holiday, ¥2,800 more) + extra ¥500 → 2 months, bill checkboxes
  (rent paid ¥3,000, left ¥1,676; + school lunch → ¥3,300), bill sort by
  amount (rent first), all 5 nav links, bad route → Not found,
  0 failed resources, 0 console errors.
- Overflow: no horizontal overflow at 1280 px, 390 px or 360 px on any route.
- dossier: `MAKEFUN_OUTPUT_DIR` runs into two temp dirs produced byte-identical
  dossier.json, sha256 658494beb580bd9d2fe080e8286aac8497fdb2640cd112e603a875fc45d9ef0f
  (both runs). dossier.json 459,961 bytes (< 1.5 MiB cap).
- First load (dossier Totals): 6 files, app/ 43,663 bytes total
  (limit: 993 files, 16 MiB); 0 URLs in source; 0 files loaded later by import().
- Screenshots (4, all real headless-Chrome renders of this site's own code):
  1-overview.jpg 1280×860, 89,868 bytes (cover, January default)
  2-spending.jpg 1280×860, 86,296 bytes
  3-savings.jpg 1280×860, 85,127 bytes
  4-phone.jpg 390×844, 48,567 bytes
  All ≤ 256 KiB, long side ≤ 1280, short side ≥ 360.
- vendor/makefun-frontend.ts: byte-identical to the repo-national-stats-site
  copy (sha256 4c8da1c8e76490b3a847670f49137d3ec23953e3c988fe6a6cb320fce5739240).
  NOTE: this copy came from repo-national-stats-site/vendor/, not from this
  competition's kit (the kit was never downloaded, per the task). If this
  competition's kit ships a different makefun-frontend.ts, the submitter must
  re-copy vendor/ from that kit before submitting.
- Privacy grep: 22 patterns (real name in Chinese and pinyin split forms, both
  phone numbers, both emails, home address and fragments, related handles)
  over the whole repo directory — 0 hits. No API key / claim code / secret /
  password / token strings in app/, main.ts, README.md or NOTES.md (grep 0 hits;
  the only matches in the whole tree are the words "token"/"claim" inside the
  vendored library's own HTML-tokenizer code and the MIT LICENSE boilerplate).
- LICENSE: MIT at the repo root.

## Environment notes (for the submitter)
- Node v24.22.1 (≥ 22.18 required).
- No system Chrome was usable via the plain `--screenshot` flag: the Hatch
  build needs `--hatch-webgl-allowed-domains-file` + `--hatch-webgl-allowed-domains-sha256`
  switches, and localhost/127.0.0.1 navigation is blocked by the sandbox's
  local-network checks, so verification used CDP (port 9333) with
  `--no-proxy-server --allow-file-access-from-files` over file:// URLs — still
  real renders of the site's own code. Screenshot/verification scripts live in
  /tmp (budget-verify.mjs) and are not part of the entry.
- The site itself uses only relative paths and works over plain HTTP.

## Still needed before submission
Only one thing: the user's confirmation to use the kit (bundle/check/submit).
At submit time, re-copy vendor/makefun-frontend.ts from this competition's kit
if it differs from the copy staged here.
