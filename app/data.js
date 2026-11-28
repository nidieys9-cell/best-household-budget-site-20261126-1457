// Household Budget Atlas — figures and the example household.
//
// NATIONAL FIGURES: National Bureau of Statistics of China, 2024 annual
// figures (per capita, yuan per year). Monthly equivalents are the annual
// figure divided by 12, rounded to the nearest yuan. Anything marked
// "approx." is a rounded public figure; derived rows say so.
//   - Disposable income: national 41,314; urban 54,188; rural 23,119.
//   - Consumption expenditure: national 28,227; urban 34,557;
//     rural approx. 19,200.
//   - Food share of spending (Engel coefficient): approx. 30% in 2024.
//
// EXAMPLE HOUSEHOLD: a made-up, internally consistent example — two working
// adults and one school-age child in a Chinese city. Take-home pay is
// ¥12,000 a month, steady all year, plus a ¥3,000 year-end bonus in
// December. No real person's data is used anywhere on this site.

export const NBS = 'National Bureau of Statistics of China, 2024';

export const NATIONAL = [
  { label: 'Disposable income per person', value: '¥41,314 / yr', monthly: '¥3,443 / mo', note: 'National average, all residents', source: NBS },
  { label: 'Disposable income, urban', value: '¥54,188 / yr', monthly: '¥4,516 / mo', note: 'Urban residents', source: NBS },
  { label: 'Disposable income, rural', value: '¥23,119 / yr', monthly: '¥1,927 / mo', note: 'Rural residents', source: NBS },
  { label: 'Consumption spending per person', value: '¥28,227 / yr', monthly: '¥2,352 / mo', note: 'National average, all residents', source: NBS },
  { label: 'Consumption spending, urban', value: '¥34,557 / yr', monthly: '¥2,880 / mo', note: 'Urban residents', source: NBS },
  { label: 'Consumption spending, rural', value: 'approx. ¥19,200 / yr', monthly: 'approx. ¥1,600 / mo', note: 'Rural residents, rounded', source: NBS },
  { label: 'Food share of spending', value: 'approx. 30%', monthly: '—', note: 'Engel coefficient, national, 2024', source: NBS },
  { label: 'What the average person saves', value: '¥13,087 / yr', monthly: '¥1,091 / mo', note: 'Derived: 41,314 − 28,227, about 31.7% of income', source: 'Derived from the figures above' },
  { label: 'Urban vs rural income', value: '2.34×', monthly: '—', note: 'Derived: 54,188 ÷ 23,119', source: 'Derived from the figures above' },
];

// Example household income sources (monthly take-home pay).
export const INCOME_SOURCES = [
  { label: 'Salary, adult 1 (office job)', amount: 6800, note: 'Take-home pay after tax and social insurance' },
  { label: 'Salary, adult 2 (retail supervisor)', amount: 4700, note: 'Take-home pay after tax and social insurance' },
  { label: 'Weekend tutoring (adult 1)', amount: 500, note: 'Approx., varies by month' },
];

// Base monthly spending for the example household (a plain January-style
// month). Categories are needs or wants under the 50/30/20 rule.
export const CATEGORIES = [
  { id: 'housing', name: 'Housing (rent)', base: 3000, kind: 'needs', note: 'Two-bedroom flat, city outskirts' },
  { id: 'food', name: 'Food & groceries', base: 2400, kind: 'needs', note: 'Cooking at home most nights' },
  { id: 'transport', name: 'Transport', base: 900, kind: 'needs', note: 'Two metro cards + occasional taxi' },
  { id: 'education', name: 'Education & childcare', base: 1200, kind: 'needs', note: 'After-school classes for one child' },
  { id: 'health', name: 'Healthcare', base: 600, kind: 'needs', note: 'Medicine, check-ups, dental' },
  { id: 'household', name: 'Household goods', base: 400, kind: 'needs', note: 'Cleaning, toiletries, small repairs' },
  { id: 'clothing', name: 'Clothing', base: 500, kind: 'wants', note: 'Seasonal clothes for three people' },
  { id: 'entertainment', name: 'Entertainment', base: 600, kind: 'wants', note: 'Streaming, one film night a month' },
  { id: 'other', name: 'Other spending', base: 400, kind: 'wants', note: 'Gifts, pocket money, odds and ends' },
];

// Month-by-month multipliers (only the categories that move; the rest stay
// at 1.0). Amounts are rounded to the nearest ¥10 so every month adds up
// exactly to the total the site shows.
export const MONTHS = [
  { label: 'January 2025', income: 12000, factors: { food: 1.15, entertainment: 1.2, other: 1.1 } },
  { label: 'February 2025', income: 12000, factors: { food: 0.9, transport: 0.8, clothing: 0.8 } },
  { label: 'March 2025', income: 12000, factors: {} },
  { label: 'April 2025', income: 12000, factors: { clothing: 1.2, household: 1.25 } },
  { label: 'May 2025', income: 12000, factors: { entertainment: 1.3, transport: 1.1 } },
  { label: 'June 2025', income: 12000, factors: { education: 1.25, food: 1.05 } },
  { label: 'July 2025', income: 12000, factors: { education: 1.3, transport: 1.2, entertainment: 1.2 } },
  { label: 'August 2025', income: 12000, factors: { education: 1.3, food: 1.05 } },
  { label: 'September 2025', income: 12000, factors: { education: 1.4, clothing: 1.2 } },
  { label: 'October 2025', income: 12000, factors: { entertainment: 1.1, other: 1.25 } },
  { label: 'November 2025', income: 12000, factors: { clothing: 1.4, household: 1.5 } },
  { label: 'December 2025', income: 15000, factors: { food: 1.1, other: 1.5, entertainment: 1.3 } },
];

export function monthData(i) {
  const m = MONTHS[i];
  const cats = CATEGORIES.map((c) => {
    const f = m.factors[c.id] ?? 1;
    return { ...c, amount: Math.round((c.base * f) / 10) * 10 };
  });
  const spending = cats.reduce((s, c) => s + c.amount, 0);
  const needs = cats.filter((c) => c.kind === 'needs').reduce((s, c) => s + c.amount, 0);
  const wants = cats.filter((c) => c.kind === 'wants').reduce((s, c) => s + c.amount, 0);
  return { ...m, index: i, cats, spending, needs, wants, saved: m.income - spending };
}

// Savings goals for the example household.
export const GOALS = [
  { id: 'emergency', name: 'Emergency fund', target: 36000, saved: 21600, note: 'Three months of take-home pay, for job loss or a big repair' },
  { id: 'holiday', name: 'Family holiday', target: 8000, saved: 5200, note: 'A week by the sea next summer' },
  { id: 'laptop', name: 'New laptop', target: 6000, saved: 3600, note: 'Replacing a six-year-old machine for work' },
];

// Recurring monthly bills for the example household.
export const BILLS = [
  { id: 'rent', name: 'Rent', amount: 3000, due: '5th', note: 'Two-bedroom flat' },
  { id: 'school-lunch', name: "Child's school lunch", amount: 300, due: '1st', note: 'Paid to the school each month' },
  { id: 'streaming', name: 'Streaming services', amount: 45, due: '8th', note: 'Video + music, one family plan each' },
  { id: 'insurance', name: 'Health insurance top-up', amount: 450, due: '10th', note: 'Commercial top-up over public cover' },
  { id: 'gym', name: 'Gym membership', amount: 199, due: '12th', note: 'One adult, off-peak' },
  { id: 'electricity', name: 'Electricity', amount: 220, due: '15th', note: 'Approx., varies with the season' },
  { id: 'water', name: 'Water', amount: 80, due: '15th', note: 'Approx., varies with the season' },
  { id: 'gas', name: 'Gas', amount: 95, due: '15th', note: 'Cooking + water heating' },
  { id: 'mobile', name: 'Mobile phones (2 lines)', amount: 158, due: '20th', note: 'Two lines, shared data' },
  { id: 'broadband', name: 'Broadband', amount: 129, due: '20th', note: '300 Mbps fibre' },
];

export const fmt = (n) => `¥${n.toLocaleString('en-US')}`;
