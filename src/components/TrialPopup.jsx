import { useEffect, useState } from 'react'
import { isLoggedIn, fetchPlans } from '../services/dashboardApi.js'
import { goToPath } from '../router.js'

const FONT = "'Outfit', sans-serif"
const KEY = 'creasume_trial_popup_closed'

// Marketing pages (+ signup) only — never login, the dashboard, or a creator's
// public card (those visitors are brands, not prospective creators).
const SHOW_ON = new Set(['/', '/landing', '/pricing', '/how-it-works', '/contact', '/browse', '/instagram-lookup', '/waitlist', '/signup'])

const closedAlready = () => {
  try { return sessionStorage.getItem(KEY) === '1' } catch { return false }
}

// "1 month of Premium free" notification for logged-out visitors: a one-line bar
// fixed to the TOP of the screen, so it stays in view while the visitor scrolls
// and only goes away when they press the ×.
// Closed = hidden for the rest of this browser session. Reads the length from
// /billing/plans (newUserTrialDays) so it disappears if the trial is switched off.
export default function TrialPopup({ route }) {
  const [days, setDays] = useState(0)
  const [open, setOpen] = useState(false)
  const onPage = SHOW_ON.has(route)

  useEffect(() => {
    if (!onPage || isLoggedIn() || closedAlready()) return
    let live = true
    let timer
    fetchPlans()
      .then((r) => {
        if (!live || !(r.newUserTrialDays > 0)) return
        setDays(r.newUserTrialDays)
        timer = setTimeout(() => live && setOpen(true), 1000)
      })
      .catch(() => {})
    return () => { live = false; clearTimeout(timer) }
  }, [onPage])

  const close = () => {
    setOpen(false)
    try { sessionStorage.setItem(KEY, '1') } catch { /* private mode: just close */ }
  }

  if (!open || !onPage) return null

  const length = days === 30 ? '1 month' : `${days} days`
  return (
    <div
      className="fixed top-0 inset-x-0 z-[200] flex items-center justify-center gap-2 sm:gap-4 px-3 py-2 pr-12 text-white"
      style={{ fontFamily: FONT, background: '#14122b', borderBottom: '1px solid rgba(124,92,255,0.55)', boxShadow: '0 6px 24px rgba(0,0,0,0.5)' }}
      role="status"
      aria-label="Free Premium offer"
    >
      {/* One line at every width: the long copy shrinks on phones instead of wrapping. */}
      <span className="whitespace-nowrap text-[12px] sm:text-[14px] font-semibold">
        <span className="hidden sm:inline">New here? </span>Get {length} of Premium free<span className="hidden sm:inline">. No card needed.</span>
      </span>
      {route !== '/signup' && (
        <button
          type="button"
          onClick={() => { close(); goToPath('/signup') }}
          className="shrink-0 whitespace-nowrap rounded-lg border-0 bg-white px-3 py-1 text-[12px] sm:text-[13px] font-semibold text-black hover:bg-white/90 cursor-pointer"
        >
          Claim free {days === 30 ? 'month' : 'trial'}
        </button>
      )}
      <button
        type="button"
        onClick={close}
        aria-label="Close"
        className="absolute right-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full border-0 bg-white/10 text-lg leading-none text-white/80 hover:bg-white/20 hover:text-white cursor-pointer"
      >
        ×
      </button>
    </div>
  )
}
