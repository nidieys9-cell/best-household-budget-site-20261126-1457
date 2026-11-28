// Household Budget Atlas: hash router and page controls. Every control on
// every page really works: the month selector re-renders the figures, the
// chart-type selector swaps the chart, the 50/30/20 calculator splits any
// pay, the spending filter narrows the table, the savings calculator counts
// down to a goal, and bill checkboxes update the paid totals.
//
// Routes:
//   #/              overview
//   #/income        income
//   #/spending      spending
//   #/savings       savings goals
//   #/bills         bills
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { bills, income, missing, overview, savings, spending } from './views.js';

const app = document.getElementById('app');
const nav = document.getElementById('nav');

// Control state, kept across pages so a visitor's choices stick.
const state = {
  month: 0,
  chartType: 'bars',
  incomeView: 'yearly',
  pay: 12000,
  spendFilter: 'all',
  goal: 'emergency',
  extra: 0,
  paid: {},
  billSort: 'due',
};

const ROUTES = [
  { path: '/', title: 'Overview', render: () => overview(state) },
  { path: '/income', title: 'Income', render: () => income(state) },
  { path: '/spending', title: 'Spending', render: () => spending(state) },
  { path: '/savings', title: 'Savings goals', render: () => savings(state) },
  { path: '/bills', title: 'Bills', render: () => bills(state) },
];

function routeOf(hash) {
  const m = hash.match(/^#(\/[^?]*)/);
  const path = m ? m[1] : '/';
  return ROUTES.find((r) => r.path === path) || null;
}

function render() {
  window.__shotReady = false;
  const route = routeOf(location.hash);
  if (route) {
    document.title = `${route.title} | Household Budget Atlas`;
    app.innerHTML = route.render();
  } else {
    document.title = 'Not found | Household Budget Atlas';
    app.innerHTML = missing();
  }
  for (const link of nav.querySelectorAll('a')) {
    link.setAttribute('aria-current', route && link.getAttribute('href') === `#${route.path}` ? 'page' : 'false');
  }
  wireControls();
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function wireControls() {
  const bindSelect = (id, key, parse = (v) => v) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', () => { state[key] = parse(el.value); render(); });
  };
  // Two month selectors (overview and spending) share one state key.
  for (const el of document.querySelectorAll('#month-select')) {
    el.addEventListener('change', () => { state.month = Number(el.value); render(); });
  }
  bindSelect('chart-type', 'chartType');
  bindSelect('income-view', 'incomeView');
  bindSelect('spend-filter', 'spendFilter');
  bindSelect('goal-select', 'goal');
  bindSelect('bill-sort', 'billSort');

  const pay = document.getElementById('pay-input');
  if (pay) {
    pay.addEventListener('input', () => {
      state.pay = Math.max(0, Number(pay.value) || 0);
      render();
      const again = document.getElementById('pay-input');
      if (again) again.focus(); // number inputs do not support setSelectionRange
    });
  }
  const extra = document.getElementById('extra-input');
  if (extra) {
    extra.addEventListener('input', () => {
      state.extra = Math.max(0, Number(extra.value) || 0);
      render();
      const again = document.getElementById('extra-input');
      if (again) again.focus(); // number inputs do not support setSelectionRange
    });
  }
  for (const box of document.querySelectorAll('input[data-bill]')) {
    box.addEventListener('change', () => {
      state.paid[box.dataset.bill] = box.checked;
      render();
    });
  }
}

window.addEventListener('hashchange', render);
render();
