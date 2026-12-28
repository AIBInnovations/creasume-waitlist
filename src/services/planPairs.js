// Annual plans are separate DB plans whose slug is "<monthly-slug>-annual"
// (admin Plans page -> "Annual version of"). These helpers pair them up so the
// landing cards, the pricing page and the dashboard all agree on one rule.
// `plans` is the list from GET /billing/plans.

const SUFFIX = '-annual'

export const isAnnualPlan = (p) => String(p?.slug || '').endsWith(SUFFIX)

/** The annual twin of a monthly plan, or null. */
export const annualTwin = (plans, p) =>
  (p && !isAnnualPlan(p) && plans.find((x) => x.slug === `${p.slug}${SUFFIX}`)) || null

/** The monthly plan an annual plan belongs to, or null. */
export const monthlyOf = (plans, p) =>
  (p && isAnnualPlan(p) && plans.find((x) => x.slug === String(p.slug).slice(0, -SUFFIX.length))) || null

/** True when at least one paid plan has an annual twin (=> show the toggle). */
export const hasAnnual = (plans) => plans.some((p) => p.pricePaise > 0 && annualTwin(plans, p))

/** Which plan to show/buy for a monthly plan: its annual twin when Annual is on and one exists. */
export const pickInterval = (plans, monthly, annual) => (annual && annualTwin(plans, monthly)) || monthly

/** What a never-paid user is charged: pct off, rounded DOWN to whole rupees (as checkout does), never below Rs 1. */
export const newUserPrice = (priceInr, pct) => Math.max(1, Math.floor((priceInr * (100 - pct)) / 100))

/** How much cheaper the annual plan is than paying the monthly plan 12 times (0 if it isn't). */
export const savesVsMonthly = (monthly, annualPlan) =>
  Math.max(0, Math.round((monthly.priceInr * 12 - annualPlan.priceInr) * 100) / 100)
