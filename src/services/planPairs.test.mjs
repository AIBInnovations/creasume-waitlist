// Run: node src/services/planPairs.test.mjs
import assert from 'node:assert'
import { isAnnualPlan, annualTwin, monthlyOf, hasAnnual, pickInterval, newUserPrice, savesVsMonthly } from './planPairs.js'

const P = (slug, priceInr, durationDays) => ({ slug, priceInr, pricePaise: priceInr * 100, durationDays })
const free = P('free', 0, 0), starter = P('starter', 299, 30), core = P('core', 1000, 30)
const starterA = P('starter-annual', 2999, 365), coreA = P('core-annual', 9000, 365)
const stray = P('starterr', 2999, 365) // what a hand-typed slug looks like: never pairs

assert.ok(isAnnualPlan(coreA) && !isAnnualPlan(core))
const all = [free, starter, core, starterA, coreA]
assert.strictEqual(annualTwin(all, core), coreA)
assert.strictEqual(annualTwin(all, coreA), null)                 // an annual plan has no twin of its own
assert.strictEqual(annualTwin([free, starter, core, stray], starter), null) // unpaired slug => no twin
assert.strictEqual(monthlyOf(all, coreA), core)
assert.strictEqual(monthlyOf([starterA], starterA), null)        // orphan annual plan
assert.strictEqual(hasAnnual(all), true)
assert.strictEqual(hasAnnual([free, starter, core, stray]), false) // toggle hidden until something is paired
assert.strictEqual(hasAnnual([free, starterA]), false)           // annual with no monthly base is not a pair

assert.strictEqual(pickInterval(all, core, false), core)         // Monthly selected
assert.strictEqual(pickInterval(all, core, true), coreA)         // Annual selected + twin exists
assert.strictEqual(pickInterval([free, core], core, true), core) // Annual selected but no twin: stay monthly
assert.strictEqual(pickInterval(all, free, true), free)

assert.strictEqual(newUserPrice(499, 40), 299)
assert.strictEqual(newUserPrice(749, 40), 449)
assert.strictEqual(newUserPrice(4999, 40), 2999)
assert.strictEqual(newUserPrice(7999, 40), 4799)
assert.strictEqual(newUserPrice(1, 40), 1)                       // Razorpay minimum
assert.strictEqual(newUserPrice(2999, 0), 2999)                  // offer off
assert.strictEqual(savesVsMonthly(starter, starterA), 589)       // 299*12 - 2999
assert.strictEqual(savesVsMonthly(core, coreA), 3000)
assert.strictEqual(savesVsMonthly({ priceInr: 1 }, { priceInr: 5999 }), 0) // annual dearer than 12x monthly

console.log('planPairs tests passed')
