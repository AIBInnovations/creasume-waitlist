import { useEffect, useState } from 'react'
import { fetchPlans, fetchBillingStatus } from '../services/dashboardApi.js'
import { openBilling } from './influence-dashboard/upgradePrompt.js'
import { goToPath } from '../router.js'

const FONT = "'Outfit', sans-serif"

// The new-user "1 month of Premium free" offer.
//   mode="public"    — before login (landing, signup, pricing): reads the public
//                      /billing/plans → newUserTrialDays. Hidden when it's 0.
//   mode="dashboard" — logged in: reads /billing/status → trial. Shows days left
//                      while the trial runs, and a "trial ended" nudge after it
//                      (they've been moved to Free — renew with 40% off).
// Renders nothing for everyone else, so it's safe to mount unconditionally.
export default function TrialBanner({ mode = 'public', cta = true, className = '' }) {
  const [info, setInfo] = useState(null)

  useEffect(() => {
    let live = true
    const load = mode === 'dashboard' ? fetchBillingStatus() : fetchPlans()
    load.then((r) => { if (live) setInfo({ ...r, loadedAt: Date.now() }) }).catch(() => {})
    return () => { live = false }
  }, [mode])

  if (!info) return null

  let text, button, onClick
  if (mode === 'dashboard') {
    const t = info.trial || {}
    const daysLeft = info.currentEnd ? Math.max(1, Math.ceil((new Date(info.currentEnd) - info.loadedAt) / 86400000)) : null
    if (t.active) {
      text = `🎁 You're on your free Premium month${daysLeft ? ` — ${daysLeft} day${daysLeft === 1 ? '' : 's'} left` : ''}. Renew before it ends to keep Premium (40% off your first paid month).`
      button = 'Renew with 40% off'
    } else if (t.ended) {
      text = 'Your free Premium month has ended and you’re back on the Free plan. Get Premium again with 40% off your first paid month.'
      button = 'Get Premium — 40% off'
    } else return null
    onClick = openBilling
  } else {
    if (!(info.newUserTrialDays > 0)) return null
    text = `🎁 New here? Get ${info.newUserTrialDays === 30 ? '1 month' : `${info.newUserTrialDays} days`} of Premium free — no card needed. Then ${info.newUserDiscountPercent || 40}% off your first paid plan.`
    if (cta) { button = 'Claim free month'; onClick = () => goToPath('/signup') }
  }

  return (
    <div
      className={`mx-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-xl px-4 py-3 text-center text-[13px] sm:text-[14px] font-medium text-white ${className}`}
      style={{ fontFamily: FONT, background: 'rgba(124,92,255,0.14)', border: '1px solid rgba(124,92,255,0.45)' }}
    >
      <span>{text}</span>
      {button && (
        <button type="button" onClick={onClick} className="shrink-0 rounded-lg bg-white px-3.5 py-1.5 text-[13px] font-semibold text-black hover:bg-white/90">
          {button}
        </button>
      )}
    </div>
  )
}
