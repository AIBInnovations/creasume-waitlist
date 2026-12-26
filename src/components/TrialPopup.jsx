import { useEffect, useState } from 'react'
import { isLoggedIn, fetchPlans } from '../services/dashboardApi.js'
import { goToPath } from '../router.js'

const FONT = "'Outfit', sans-serif"
const KEY = 'creasume_trial_popup_dismissed'
const SNOOZE_MS = 24 * 3600 * 1000 // after the X, stay away for a day

// Marketing pages only — never the login/signup screens, the dashboard, or a
// creator's public card (those visitors are brands, not prospective creators).
const SHOW_ON = new Set(['/', '/landing', '/pricing', '/how-it-works', '/contact', '/browse', '/instagram-lookup', '/waitlist'])

const snoozed = () => {
  try { return Date.now() - Number(localStorage.getItem(KEY) || 0) < SNOOZE_MS } catch { return false }
}

// "1 month of Premium free" popup for logged-out visitors. Closed with the X, the
// Esc key, a backdrop click, or the claim button; then hidden for a day. Reads the
// length from /billing/plans (newUserTrialDays) so it vanishes if the trial is off.
export default function TrialPopup({ route }) {
  const [days, setDays] = useState(0)
  const [open, setOpen] = useState(false)
  const onMarketingPage = SHOW_ON.has(route)

  useEffect(() => {
    if (!onMarketingPage || isLoggedIn() || snoozed()) return
    let live = true
    let timer
    fetchPlans()
      .then((r) => {
        if (!live || !(r.newUserTrialDays > 0)) return
        setDays(r.newUserTrialDays)
        timer = setTimeout(() => live && setOpen(true), 1500) // let the page land first
      })
      .catch(() => {})
    return () => { live = false; clearTimeout(timer) }
  }, [onMarketingPage])

  const close = () => {
    setOpen(false)
    try { localStorage.setItem(KEY, String(Date.now())) } catch { /* private mode: just close */ }
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  if (!open || !onMarketingPage) return null

  const length = days === 30 ? '1 month' : `${days} days`
  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center px-4"
      style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)' }}
      onClick={close}
      role="dialog"
      aria-modal="true"
      aria-label="Free Premium offer"
    >
      <div
        className="relative w-full max-w-md rounded-2xl p-8 text-center text-white"
        style={{ fontFamily: FONT, background: '#0d0d18', border: '1px solid rgba(124,92,255,0.5)', boxShadow: '0 20px 60px rgba(124,92,255,0.25)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border-0 bg-white/10 text-xl leading-none text-white/80 hover:bg-white/20 hover:text-white cursor-pointer"
        >
          ×
        </button>
        <span className="inline-block rounded-full px-3 py-1 text-[11px] font-semibold" style={{ background: 'linear-gradient(90deg,#7C5CFF,#EC4899)' }}>
          NEW CREATORS
        </span>
        <h2 className="mt-4 text-3xl font-semibold leading-tight">Get {length} of Premium free</h2>
        <p className="mt-3 text-[15px] text-white/70">
          Sign up today and unlock every Premium feature. No card needed.
        </p>
        <button
          type="button"
          onClick={() => { close(); goToPath('/signup') }}
          className="mt-6 h-12 w-full rounded-xl border-0 bg-white text-[15px] font-semibold text-black hover:bg-white/90 cursor-pointer"
        >
          Claim free {days === 30 ? 'month' : 'trial'}
        </button>
      </div>
    </div>
  )
}
