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

// Floating "1 month of Premium free" notification for logged-out visitors. It is
// fixed to the screen corner (not a banner, no backdrop), so it stays in view
// while the visitor scrolls the page and only goes away when they press the ×.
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
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 sm:w-[360px] z-[200] rounded-2xl p-5 text-white"
      style={{ fontFamily: FONT, background: '#0d0d18', border: '1px solid rgba(124,92,255,0.55)', boxShadow: '0 16px 48px rgba(0,0,0,0.6), 0 0 0 1px rgba(124,92,255,0.15)' }}
      role="status"
      aria-label="Free Premium offer"
    >
      <button
        type="button"
        onClick={close}
        aria-label="Close"
        className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border-0 bg-white/10 text-lg leading-none text-white/80 hover:bg-white/20 hover:text-white cursor-pointer"
      >
        ×
      </button>
      <p className="pr-8 text-[17px] font-semibold leading-snug">Get {length} of Premium free</p>
      <p className="mt-1 text-[13px] text-white/65">New here? Sign up today and unlock every Premium feature. No card needed.</p>
      {route !== '/signup' && (
        <button
          type="button"
          onClick={() => { close(); goToPath('/signup') }}
          className="mt-4 h-10 w-full rounded-lg border-0 bg-white text-[14px] font-semibold text-black hover:bg-white/90 cursor-pointer"
        >
          Claim free {days === 30 ? 'month' : 'trial'}
        </button>
      )}
    </div>
  )
}
