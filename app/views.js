// HTML for each page, built from the figures in data.js and the charts in
// charts.js. Every value is escaped before it goes into the page.

import { BILLS, CATEGORIES, GOALS, INCOME_SOURCES, MONTHS, NATIONAL, NBS, fmt, monthData } from './data.js';
import { donutChart, groupedBarChart, lineChart, shareBars } from './charts.js';

const escape = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const EXAMPLE_SRC = 'Example household (see About the numbers)';

function monthOptions(selected) {
  return MONTHS.map((m, i) => `<option value="${i}"${i === selected ? ' selected' : ''}>${escape(m.label)}</option>`).join('');
}

function sourceLine(source) {
  return `<p class="src">Source: ${escape(source)}</p>`;
}

function factCards(facts) {
  return `<ul class="cards">${facts
    .map(
      (f) =>
        `<li class="card"><span class="card-value">${escape(f.value)}</span><span class="card-label">${escape(f.label)}</span><span class="card-note">${escape(f.note)}</span></li>`,
    )
    .join('')}</ul>`;
}

function monthBalances() {
  // Cumulative savings balance across the year, starting from ¥18,000 saved
  // before January. Each month adds that month's saving.
  let bal = 18000;
  const pts = MONTHS.map((m, i) => {
    const d = monthData(i);
    bal += d.saved;
    return [m.label.slice(0, 3), bal];
  });
  return { title: 'Savings balance', unit: 'yuan', source: EXAMPLE_SRC, points: pts };
}

// --- Overview -------------------------------------------------------------
export function overview(state) {
  const d = monthData(state.month);
  const rate = Math.round((d.saved / d.income) * 1000) / 10;
  const incomePts = MONTHS.map((m) => [m.label.slice(0, 3), m.income]);
  const spendPts = MONTHS.map((m, i) => [m.label.slice(0, 3), monthData(i).spending]);
  const chart =
    state.chartType === 'trend'
      ? lineChart(monthBalances(), { height: 240 })
      : groupedBarChart(
          { title: 'Income', unit: 'yuan / month', source: EXAMPLE_SRC, points: incomePts },
          { title: 'Spending', unit: 'yuan / month', source: EXAMPLE_SRC, points: spendPts },
          { height: 240 },
        );
  return `<h1>Household Budget Atlas</h1>
<p class="lede">One example family's whole year of money, month by month — what
comes in, what goes out, what gets saved — next to the national averages for
China, so you can see how an ordinary budget compares. Every figure names its
source and year; approximate values say so.</p>
${factCards([
  { value: fmt(d.income), label: `Take-home pay · ${d.label}`, note: 'Steady salary + tutoring; December adds a ¥3,000 bonus' },
  { value: fmt(d.spending), label: `Spending · ${d.label}`, note: 'All nine categories added up' },
  { value: fmt(d.saved), label: `Saved · ${d.label}`, note: `${rate}% of take-home pay this month` },
  { value: '¥3,443 / mo', label: 'Average disposable income', note: 'National, per person, 2024 · National Bureau of Statistics of China' },
])}
<section class="panel">
<h2>Income vs spending, 2025</h2>
<div class="controls" role="group" aria-label="Chart controls">
<label>Month
<select id="month-select">${monthOptions(state.month)}</select></label>
<label>Chart
<select id="chart-type">
<option value="bars"${state.chartType === 'bars' ? ' selected' : ''}>Income vs spending</option>
<option value="trend"${state.chartType === 'trend' ? ' selected' : ''}>Savings balance</option>
</select></label>
</div>
${chart}
<p>The household spends about ¥10,000 in a plain month and saves the rest.
Spending peaks in July and September (school costs) and in November
(shopping season), and the December bonus is the year's biggest saving month.</p>
${sourceLine(EXAMPLE_SRC)}
</section>
<section class="panel">
<h2>The 50/30/20 rule, at a glance</h2>
<p>Needs 50% · wants 30% · savings 20%. This household runs at about
${Math.round((d.needs / d.income) * 100)}% needs in ${d.label} — above the 50%
guideline, mostly because of city rent. Try your own pay on the
<a href="#/income">income page</a> calculator.</p>
</section>
<section class="panel">
<h2>Where to look next</h2>
<ul class="next">
<li><a href="#/income">Income</a> — national averages and where this family's pay comes from.</li>
<li><a href="#/spending">Spending</a> — every category, with a filter for needs and wants.</li>
<li><a href="#/savings">Savings goals</a> — three goals, how far along they are, and what extra saving does.</li>
<li><a href="#/bills">Bills</a> — the monthly bills, tick them off as they are paid.</li>
</ul>
</section>`;
}

// --- Income ---------------------------------------------------------------
export function income(state) {
  const pay = state.pay;
  const needs = Math.round(pay * 0.5);
  const wants = Math.round(pay * 0.3);
  const saves = pay - needs - wants;
  const d = monthData(state.month);
  const rows = NATIONAL.map((f) => {
    const shown = state.incomeView === 'monthly' ? f.monthly : f.value;
    return `<tr><td>${escape(f.label)}</td><td class="num">${escape(shown)}</td><td>${escape(f.note)}</td><td>${escape(f.source)}</td></tr>`;
  }).join('');
  const sources = INCOME_SOURCES.map(
    (s) => `<tr><td>${escape(s.label)}</td><td class="num">${fmt(s.amount)}</td><td>${escape(s.note)}</td></tr>`,
  ).join('');
  const totalPay = INCOME_SOURCES.reduce((s, x) => s + x.amount, 0);
  return `<h1>Income</h1>
<p class="lede">What the average person in China earns, and what this example
family actually takes home. The national figures are per person; the family
has two earners, so its household income is higher than the per-person
average.</p>
<section class="panel">
<h2>National averages, 2024</h2>
<div class="controls" role="group" aria-label="Table controls">
<label>Show figures
<select id="income-view">
<option value="yearly"${state.incomeView === 'yearly' ? ' selected' : ''}>Per year</option>
<option value="monthly"${state.incomeView === 'monthly' ? ' selected' : ''}>Per month</option>
</select></label>
</div>
<table class="data">
<thead><tr><th>Indicator</th><th>Value</th><th>Note</th><th>Source</th></tr></thead>
<tbody>${rows}</tbody>
</table>
<p>Monthly figures are the annual figure divided by 12. Urban residents earn
about 2.34 times rural residents, and the average person spends about 68% of
what they earn — the other 32% is saved, on average.</p>
${sourceLine(NBS)}
</section>
<section class="panel">
<h2>Where the example family's pay comes from</h2>
<table class="data">
<thead><tr><th>Source</th><th>Amount / month</th><th>Note</th></tr></thead>
<tbody>${sources}
<tr><td><strong>Total take-home pay</strong></td><td class="num"><strong>${fmt(totalPay)}</strong></td><td>Before the December bonus</td></tr></tbody>
</table>
${sourceLine(EXAMPLE_SRC)}
</section>
<section class="panel">
<h2>50/30/20 calculator</h2>
<p>Type in a monthly take-home pay and see the classic split: 50% for needs,
30% for wants, 20% for savings.</p>
<div class="controls" role="group" aria-label="Calculator">
<label>Monthly take-home pay (¥)
<input id="pay-input" type="number" min="0" step="100" value="${pay}">
</label>
</div>
<ul class="split">
<li><span class="split-label">Needs (50%)</span><span class="split-val" id="split-needs">${fmt(needs)}</span></li>
<li><span class="split-label">Wants (30%)</span><span class="split-val" id="split-wants">${fmt(wants)}</span></li>
<li><span class="split-label">Savings (20%)</span><span class="split-val" id="split-saves">${fmt(saves)}</span></li>
</ul>
<p id="split-compare">This family spends ${fmt(d.needs)} on needs in ${d.label} —
${Math.round((d.needs / d.income) * 100)}% of its pay, above the 50% guideline.
Rent is the reason: ${fmt(3000)} of ${fmt(d.income)} goes to housing alone.</p>
</section>`;
}

// --- Spending -------------------------------------------------------------
export function spending(state) {
  const d = monthData(state.month);
  const shown = state.spendFilter === 'all' ? d.cats : d.cats.filter((c) => c.kind === state.spendFilter);
  const total = shown.reduce((s, c) => s + c.amount, 0);
  const donutItems = d.cats.map((c) => ({
    name: c.name,
    share: Math.round((c.amount / d.spending) * 1000) / 10,
    source: EXAMPLE_SRC,
  }));
  const rows = shown
    .map(
      (c) =>
        `<tr><td>${escape(c.name)}</td><td class="num">${fmt(c.amount)}</td><td>${Math.round((c.amount / d.spending) * 1000) / 10}%</td><td>${c.kind === 'needs' ? 'Need' : 'Want'}</td><td>${escape(c.note)}</td></tr>`,
    )
    .join('');
  const bars = shareBars(
    d.cats.map((c) => ({ name: c.name, share: Math.round((c.amount / d.spending) * 100), note: fmt(c.amount) })),
  );
  return `<h1>Spending</h1>
<p class="lede">Where the money goes. Housing and food take about half the
budget; the rest is split across transport, school, health and the small
things. Pick a month to see how the mix changes — September school costs and
November shopping both show up clearly.</p>
<section class="panel">
<h2>By category · ${d.label}</h2>
<div class="controls" role="group" aria-label="Spending controls">
<label>Month
<select id="month-select">${monthOptions(state.month)}</select></label>
<label>Show
<select id="spend-filter">
<option value="all"${state.spendFilter === 'all' ? ' selected' : ''}>All categories</option>
<option value="needs"${state.spendFilter === 'needs' ? ' selected' : ''}>Needs only</option>
<option value="wants"${state.spendFilter === 'wants' ? ' selected' : ''}>Wants only</option>
</select></label>
<span class="count" id="spend-count">${shown.length} of ${d.cats.length} categories · ${fmt(total)}</span>
</div>
${donutChart(donutItems, { centreTop: fmt(d.spending), centreBottom: d.label })}
<table class="data">
<thead><tr><th>Category</th><th>Amount</th><th>Share</th><th>Kind</th><th>Note</th></tr></thead>
<tbody>${rows}</tbody>
</table>
${sourceLine(EXAMPLE_SRC)}
</section>
<section class="panel">
<h2>Category shares, ${d.label}</h2>
${bars}
<p>Housing is the single biggest line at ${Math.round((3000 / d.spending) * 100)}% of
spending in a plain month. Food is next — about 30% of spending, close to the
national Engel coefficient of approx. 30% (2024).</p>
${sourceLine(`${EXAMPLE_SRC} · ${NBS}, 2024`)}
</section>`;
}

// --- Savings --------------------------------------------------------------
export function savings(state) {
  const goal = GOALS.find((g) => g.id === state.goal) || GOALS[0];
  const extra = state.extra;
  const remaining = goal.target - goal.saved;
  const monthlySave = 2000 + extra;
  const monthsLeft = monthlySave > 0 ? Math.ceil(remaining / monthlySave) : null;
  const done = remaining <= 0;
  const balance = monthBalances();
  const goalRows = GOALS.map((g) => {
    const pct = Math.round((g.saved / g.target) * 100);
    const isCurrent = g.id === goal.id;
    return `<li class="goal${isCurrent ? ' goal-current' : ''}">
<span class="goal-name">${escape(g.name)}</span>
<span class="goal-track"><span class="goal-fill" style="width:${pct}%"></span></span>
<span class="goal-val">${fmt(g.saved)} of ${fmt(g.target)} · ${pct}%</span>
<span class="goal-note">${isCurrent ? 'Selected goal — ' : ''}${escape(g.note)}</span></li>`;
  }).join('');
  return `<h1>Savings goals</h1>
<p class="lede">Three goals, one habit: this family saves about ¥2,000 in a plain
month. Pick a goal, add extra monthly saving, and see how many months sooner
it gets done.</p>
<section class="panel">
<h2>The three goals</h2>
<ul class="goals">${goalRows}</ul>
<p>The emergency fund is the priority: three months of pay, for a job loss or
a big repair. The holiday and the laptop come after it.</p>
${sourceLine(EXAMPLE_SRC)}
</section>
<section class="panel">
<h2>How fast will it get done?</h2>
<div class="controls" role="group" aria-label="Goal calculator">
<label>Goal
<select id="goal-select">${GOALS.map((g) => `<option value="${g.id}"${g.id === goal.id ? ' selected' : ''}>${escape(g.name)}</option>`).join('')}</select></label>
<label>Extra saving per month (¥)
<input id="extra-input" type="number" min="0" step="100" value="${extra}">
</label>
</div>
<p id="goal-result">${done
    ? `${escape(goal.name)} is fully funded.`
    : `${escape(goal.name)} needs ${fmt(remaining)} more. Saving ${fmt(monthlySave)} a month, that takes <strong>${monthsLeft} month${monthsLeft === 1 ? '' : 's'}</strong> — done around ${monthNameFromNow(monthsLeft)}.`}</p>
<p>Base saving is ¥2,000 a month (the plain-month surplus). Every extra ¥500 a
month cuts roughly a quarter off the wait on the emergency fund.</p>
</section>
<section class="panel">
<h2>Savings balance through the year</h2>
${lineChart(balance, { height: 240 })}
<p>The balance starts the year at ¥18,000 and grows by each month's saving.
December's bonus makes the year's biggest jump.</p>
${sourceLine(EXAMPLE_SRC)}
</section>`;
}

function monthNameFromNow(n) {
  const names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  // The example year ends in December 2025; count forward from there.
  const total = 11 + n; // 11 = December (0-based)
  const year = 2025 + Math.floor(total / 12);
  return `${names[total % 12]} ${year}`;
}

// --- Bills ----------------------------------------------------------------
export function bills(state) {
  const rows = [...BILLS];
  if (state.billSort === 'amount') rows.sort((a, b) => b.amount - a.amount);
  else rows.sort((a, b) => parseInt(a.due, 10) - parseInt(b.due, 10));
  const paidTotal = BILLS.filter((b) => state.paid[b.id]).reduce((s, b) => s + b.amount, 0);
  const total = BILLS.reduce((s, b) => s + b.amount, 0);
  const paidCount = BILLS.filter((b) => state.paid[b.id]).length;
  const list = rows
    .map(
      (b) => `<tr class="${state.paid[b.id] ? 'paid' : ''}">
<td><label class="bill-check"><input type="checkbox" data-bill="${b.id}"${state.paid[b.id] ? ' checked' : ''}> ${escape(b.name)}</label></td>
<td class="num">${fmt(b.amount)}</td><td>Due ${escape(b.due)}</td><td>${escape(b.note)}</td></tr>`,
    )
    .join('');
  return `<h1>Bills</h1>
<p class="lede">The bills that come every month, with their due dates. Tick a
bill off when it is paid — the totals below update as you go. Nothing here is
a real bill for a real person: amounts are the example household's.</p>
<section class="panel">
<h2>This month's bills</h2>
<div class="controls" role="group" aria-label="Bill controls">
<label>Sort bills
<select id="bill-sort">
<option value="due"${state.billSort === 'due' ? ' selected' : ''}>By due date</option>
<option value="amount"${state.billSort === 'amount' ? ' selected' : ''}>By amount (largest first)</option>
</select></label>
<span class="count" id="bill-count">${paidCount} of ${BILLS.length} paid</span>
</div>
<table class="data">
<thead><tr><th>Bill</th><th>Amount</th><th>Due</th><th>Note</th></tr></thead>
<tbody>${list}</tbody>
</table>
<p id="bill-totals">Total bills: <strong>${fmt(total)}</strong> · Paid: <strong id="bill-paid">${fmt(paidTotal)}</strong> · Still to pay: <strong id="bill-left">${fmt(total - paidTotal)}</strong></p>
<p>Rent is due first after school lunch, and it is the big one — ${fmt(3000)}
of the ${fmt(total)} total. The rest are small: the five utility and phone
bills together come to ${fmt(220 + 80 + 95 + 158 + 129)}.</p>
${sourceLine(EXAMPLE_SRC)}
</section>
<section class="panel">
<h2>How the bills are timed</h2>
<ul class="notes">
<li>School lunch is due on the 1st — the first money out each month.</li>
<li>Rent follows on the 5th, insurance on the 10th, gym on the 12th.</li>
<li>Utilities cluster on the 15th; phones and broadband close the month on the 20th.</li>
<li>Nothing is due after the 20th, so the last ten days of the month are bill-free.</li>
</ul>
</section>`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no page at this address. Try the <a href="#/">overview</a>,
<a href="#/income">income</a>, <a href="#/spending">spending</a>,
<a href="#/savings">savings goals</a> or <a href="#/bills">bills</a> pages.</p>`;
}
