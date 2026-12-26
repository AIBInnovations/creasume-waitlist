import { useEffect, useRef, useState } from 'react'
import { motion, MotionConfig, useScroll } from 'framer-motion'
import { goToPath } from '../router.js'
import { isLoggedIn, getStoredUsername, dashboardBase, clearAuth } from '../services/dashboardApi.js'
import { fetchLandingContent } from '../services/influenceApi.js'
import { fadeUp, outlineDraw, staggerParent } from '../motion-variants.js'
import { CountUp, Typewriter } from '../anim.jsx'
import SensesSection from '../SensesSection.jsx'
import LiveDemoCard from '../LiveDemoCard.jsx'
import Footer from '../components/Footer.jsx'
import SiteNav from '../components/SiteNav.jsx'
import { useIsMobile } from '../shared/useIsMobile.js'
import { ScrubCard } from '../shared/ScrubCard.jsx'
import { PERKS } from '../shared/perks.jsx'
import { FeatureCards } from '../shared/FeatureCards.jsx'
import ScrollCue from '../shared/ScrollCue.jsx'
import Seo from '../shared/Seo.jsx'
import Testimonials from './Testimonials.jsx'
import Pricing from './Pricing.jsx'
import Application from './Application.jsx'
import Faq, { FAQS_PLAIN } from './Faq.jsx'
import '../App.css'

// Reusable Creasume × Meta white pill (security/trust badge).
function MetaBadge() {
  return (
    <div
      className="inline-flex items-center justify-center gap-4 rounded-full bg-white"
      style={{ width: '230px', maxWidth: '100%', height: '50px' }}
    >
      <img src="/Group%201707480613.png" alt="Creasume" width="96" height="26"
        style={{ display: 'block', width: '96px', height: '26px', objectFit: 'contain' }} />
      <span className="text-[#9EA5E2] text-base">×</span>
      <img src="/image%202%20(1).png" alt="Meta" width="75" height="21"
        style={{ display: 'block', width: '75px', height: '21px', objectFit: 'contain' }} />
    </div>
  )
}

// One seamless horizontal marquee. The CSS loop translates the track -50%, so it
// only reads as gapless if EACH half is at least as wide as the viewport. For
// short content (a few words) one copy is narrower than a wide screen, which
// leaves a blank gap in the loop — so `repeat` tiles the children per half until
// the half overflows. Leave it low for already-wide content (rows of cards).
function Marquee({ children, duration = 22, className = '', reverse = false, repeat = 2 }) {
  const half = (aria) => (
    <div className="flex shrink-0" aria-hidden={aria}>
      {Array.from({ length: repeat }).map((_, r) => (
        <div key={r} className="flex shrink-0">{children}</div>
      ))}
    </div>
  )
  return (
    <div className={`lp-marquee-group flex w-full overflow-hidden ${className}`}>
      <div
        className="lp-marquee"
        style={{ animationDuration: `${duration}s`, animationDirection: reverse ? 'reverse' : 'normal' }}
      >
        {half(undefined)}
        {half(true)}
      </div>
    </div>
  )
}

function StatChip({ icon, label, value, className }) {
  return (
    <div className={`relative order-2 lg:absolute flex flex-col lg:flex-row items-center justify-center text-center lg:text-left gap-1.5 lg:gap-3 rounded-2xl border border-white/30 bg-[#14142E]/70 backdrop-blur-md px-2 py-3 lg:px-5 ${className}`}>
      <svg viewBox="0 0 24 24" className="w-6 h-6 lg:w-9 lg:h-9 text-[#B9A6FF]" aria-hidden="true">{icon}</svg>
      <div className="leading-tight lg:border-l lg:border-white/30 lg:pl-3" style={{ fontFamily: "'Outfit', sans-serif" }}>
        <div className="text-[11px] md:text-sm text-white/80">{label}</div>
        <div className="text-lg md:text-2xl font-bold">{value}</div>
      </div>
    </div>
  )
}

export default function LandingPage() {
  const isMobile = useIsMobile()

  // If a token is saved ("Remember me"), the visitor is already signed in — send
  // them to their dashboard instead of asking them to sign in / sign up again.
  // Falls back to /connect when we don't yet have a username (e.g. account made
  // but Instagram not linked). Logged-out visitors keep the Start Now → signup
  // flow unchanged.
  // Held in state (seeded from storage) so signing out re-renders the nav from
  // the signed-in set of items to the signed-out one without a page reload.
  const [loggedIn, setLoggedIn] = useState(isLoggedIn)
  const dashHref = loggedIn ? (getStoredUsername() ? dashboardBase(getStoredUsername()) : '/connect') : '/signup'

  // Sign out from the landing page: drop the stored token/username (same helper
  // the dashboard's logout uses), then stay here — the nav swaps back to
  // "Sign In" + "Get Your Free Media Kit" and the CTAs point at /signup again.
  const handleLogout = () => {
    clearAuth()
    setLoggedIn(false)
    window.scrollTo({ top: 0 })
  }
  const primaryLabel = loggedIn ? 'Go to Dashboard' : 'Start Now'

  // The PRICING cards are a buying intent, not a "get to my dashboard" intent —
  // so they don't reuse dashHref. Logged out → sign up first; logged in → the
  // pricing page, where "Choose This Plan" opens Razorpay.
  const pricingHref = loggedIn ? '/pricing' : '/signup'

  // Testimonials + brand logos managed from Admin → Landing page. Both lists
  // start empty and fall back to placeholder cards, so a slow or failed fetch
  // just leaves the page looking exactly as it did before.
  const [landing, setLanding] = useState({ creators: [], testimonials: [], brands: [] })
  useEffect(() => { fetchLandingContent().then(setLanding) }, [])

  // Arrived from a footer section link on another page (e.g. /#testimonial,
  // set by FooterCard.goToLandingSection). Scroll to that section once it has
  // laid out — the small delay lets the below-the-fold sections mount first.
  useEffect(() => {
    const id = window.location.hash.replace(/^#/, '')
    if (!id) return
    const t = setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 350)
    return () => clearTimeout(t)
  }, [])

  // Founding Creator perks: cards unstack from a centre pile, scrubbed by scroll.
  const perksHeadingRef = useRef(null)
  const { scrollYProgress: perksProgress } = useScroll({
    target: perksHeadingRef,
    offset: ['start end', 'end start'],
  })

  return (
    <MotionConfig reducedMotion="user">
    <div className="relative min-h-screen flex flex-col overflow-x-clip bg-black text-white">
      <Seo
        title="Verified Dynamic Media Kits & Brand Deals — Creasume"
        description="Build a verified dynamic media kit with live social insights, audience analytics, past collaborations and transparent pricing. Connect with brands and close deals."
        keywords="dynamic media kit, verified media kit, creator media kit, influencer media kit, brand deals, creator marketplace, Instagram analytics, influencer marketing"
        path="/"
        jsonLd={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Organization',
              '@id': 'https://creasume.com/#organization',
              name: 'Creasume',
              url: 'https://creasume.com',
              logo: 'https://creasume.com/creasumelogo.png',
              description: 'Creasume helps creators build verified dynamic media kits with live social insights and connect with brands for paid collaborations.',
              // Not "disambiguatingDescription" as a fuzzy hint — it's a real schema.org
              // property on Thing, made for exactly this: telling search engines Creasume
              // is a distinct brand, not a misspelling of "resume".
              disambiguatingDescription: 'Creasume is a creator media-kit platform. It is a distinct brand name and is not a resume, CV, or job-search tool.',
              sameAs: ['https://instagram.com/creasume/'],
            },
            {
              '@type': 'FAQPage',
              '@id': 'https://creasume.com/#faq',
              mainEntity: FAQS_PLAIN.map(({ q, a }) => ({
                '@type': 'Question',
                name: q,
                acceptedAnswer: { '@type': 'Answer', text: a },
              })),
            },
          ],
        }}
      />
      {/* "Scroll down for more" hint on the hero (fades out once they scroll) */}
      <div className="hidden lg:block"><ScrollCue /></div>

      {/* Starfield */}
      <div className="starfield" />

      {/* Hero decorative background texture */}
      <img
        src="/image/Group%201707480435.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none"
        style={{ position: 'absolute', top: '-380px', right: '-25%', width: '85%', height: '1800px', zIndex: 0, opacity: 0.85, clipPath: 'inset(40% 0 0 0)' }}
      />

      {/* ============ NAVIGATION ============ */}
      <SiteNav
        active="home"
        login={false}
        links={[
          { id: 'home', label: 'Home', href: '#home' },
          { id: 'about', label: 'About', href: '#vision' },
          { id: 'pricing', label: 'Pricing', href: '#/pricing' },
          { id: 'dashboard', label: 'Dashboard', href: '#apply' },
          { id: 'how-it-works', label: 'How it Works', href: '#/how-it-works' },
          // Logged out → "Sign In". Logged in → no extra nav item (the
          // "Go to Dashboard" CTA already handles it).
          ...(loggedIn ? [] : [{ id: 'signin', label: 'Sign In', href: '/login' }]),
        ]}
        cta={loggedIn
          ? { label: 'Go to Dashboard', href: dashHref }
          : { label: 'Get Your Free Media Kit', href: '/signup' }}
        onLogout={loggedIn ? handleLogout : undefined}
        ctaVariant="gradient"
      />

      {/* ============ HERO ============ */}
      <section className="relative z-10 px-8 sm:px-12 md:px-20 lg:px-28 pt-6 pb-12 md:pt-20 md:pb-20 lg:pt-6 lg:pb-6">
       <div className="w-full max-w-[1280px] mx-auto">
        <motion.div
          className="flex flex-nowrap items-center gap-1.5 sm:gap-9 mb-12 md:mb-10 lg:mb-6"
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.15 } } }}
        >
          <motion.div
            variants={outlineDraw}
            className="shine-border shine-border--tint shine-animate-mobile inline-flex items-center justify-center shrink-0 gap-2 sm:gap-3 rounded-full bg-white px-3 sm:px-0 h-[30px] sm:h-[35.46px] w-auto sm:w-[244.95px]"
          >
            <img src="/creasumelogo.png" alt="Creasume" className="h-[15px] sm:h-[23px] w-auto" style={{ objectFit: 'contain', filter: 'brightness(0)' }} />
            <span className="text-[#9EA5E2] text-[10px] sm:text-sm">×</span>
            <span className="inline-flex items-center gap-1 sm:gap-1.5">
              <svg viewBox="0 0 287.56 191" className="h-[13px] sm:h-[19px] w-auto" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <defs>
                  <linearGradient id="lpMetaGrad1" x1="62.34" y1="101.45" x2="260.34" y2="91.45" gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor="#0064e1" /><stop offset="0.4" stopColor="#0064e1" /><stop offset="0.83" stopColor="#0073ee" /><stop offset="1" stopColor="#0082fb" />
                  </linearGradient>
                  <linearGradient id="lpMetaGrad2" x1="41.42" y1="53" x2="41.42" y2="126" gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor="#0082fb" /><stop offset="1" stopColor="#0064e0" />
                  </linearGradient>
                </defs>
                <path fill="#0081fb" d="M31.06,126c0,11,2.41,19.41,5.56,24.51A19,19,0,0,0,53.19,160c8.1,0,15.51-2,29.79-21.76,11.44-15.83,24.92-38,34-52l15.36-23.6c10.67-16.39,23-34.61,37.18-47C181.07,5.6,193.54,0,206.09,0c21.07,0,41.14,12.21,56.5,35.11,16.81,25.08,25,56.67,25,89.27,0,19.38-3.82,33.62-10.32,44.87C271,180.13,258.72,191,238.13,191V160c17.63,0,22-16.2,22-34.74,0-26.42-6.16-55.74-19.73-76.69-9.63-14.86-22.11-23.94-35.84-23.94-14.85,0-26.8,11.2-40.23,31.17-7.14,10.61-14.47,23.54-22.7,38.13l-9.06,16.05c-18.2,32.27-22.81,39.62-31.91,51.75C84.74,183,71.12,191,53.19,191c-21.27,0-34.72-9.21-43-23.09C3.34,156.6,0,141.76,0,124.85Z" />
                <path fill="url(#lpMetaGrad2)" d="M24.49,37.3C38.73,15.35,59.28,0,82.85,0c13.65,0,27.22,4,41.39,15.61,15.5,12.65,32,33.48,52.63,67.81l7.39,12.32c17.84,29.72,28,45,33.93,52.22,7.64,9.26,13,12,19.94,12,17.63,0,22-16.2,22-34.74l27.4-.86c0,19.38-3.82,33.62-10.32,44.87C271,180.13,258.72,191,238.13,191c-12.8,0-24.14-2.78-36.68-14.61-9.64-9.08-20.91-25.21-29.58-39.71L146.08,93.6c-12.94-21.62-24.81-37.74-31.68-45C107,40.71,97.51,31.23,82.35,31.23c-12.27,0-22.69,8.61-31.41,21.78Z" />
                <path fill="url(#lpMetaGrad1)" d="M82.35,31.23c-12.27,0-22.69,8.61-31.41,21.78C38.61,71.62,31.06,99.34,31.06,126c0,11,2.41,19.41,5.56,24.51L10.14,167.91C3.34,156.6,0,141.76,0,124.85,0,94.1,8.44,62.05,24.49,37.3Z" />
              </svg>
              <span className="font-bold leading-none text-[#1c1e21] text-[13px] sm:text-[20px]" style={{ fontFamily: "'Outfit', sans-serif", letterSpacing: '-0.02em' }}>Meta</span>
            </span>
          </motion.div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-10 lg:gap-10 items-center">
          <motion.div className="relative" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.12 } } }}>
            <motion.h1
              className="mb-6 relative z-10 whitespace-normal md:whitespace-nowrap"
              variants={fadeUp}
              style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 600, fontSize: 'clamp(52px, min(13vw, 11.5vh), 102.329px)', lineHeight: '97.63%', width: '747px', maxWidth: '100%' }}
            >
              Your Influence<br />
              <span style={{ color: '#9D97F5' }}>Structured &<br />Verified.</span>
            </motion.h1>
            <motion.p variants={fadeUp} className="text-white font-semibold text-2xl md:text-3xl mb-3 relative z-10" style={{ fontFamily: "'Outfit', sans-serif" }}>
              Ditch the outdated PDFs.
            </motion.p>
            <motion.p variants={fadeUp} className="text-white/80 text-lg md:text-xl max-w-xl mb-12 md:mb-10 lg:mb-7 leading-snug relative z-10" style={{ fontFamily: "'Gelion', sans-serif" }}>
              Turn your live social analytics into a dynamic professional identity with Creasume in minutes.
            </motion.p>
            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row sm:flex-nowrap gap-6 sm:gap-8 relative z-10">
              <motion.a
                href={dashHref}
                onClick={(e) => { e.preventDefault(); goToPath(dashHref) }}
                className="hover-shine no-underline cursor-pointer rounded-full flex items-center justify-center shrink-0 whitespace-nowrap w-full sm:w-[260px]"
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.2, ease: 'easeInOut' }}
                style={{ height: '59px', fontWeight: 600, fontSize: 'clamp(16px, 4.5vw, 22px)', fontFamily: "'Gelion', 'Outfit', sans-serif", background: '#9D97F5', color: '#0B0B27' }}
              >
                {primaryLabel}
              </motion.a>
              <motion.a
                href="/browse"
                onClick={(e) => { e.preventDefault(); goToPath('/browse') }}
                className="no-underline cursor-pointer shine-border shine-animate-mobile rounded-full text-white flex items-center justify-center px-7 shrink-0 whitespace-nowrap w-full sm:w-auto"
                whileHover={{ backgroundColor: '#FFFFFF', color: '#000000' }}
                transition={{ duration: 0.2, ease: 'easeInOut' }}
                style={{ height: '59px', fontWeight: 600, fontSize: 'clamp(16px, 4.5vw, 22px)', fontFamily: "'Gelion', 'Outfit', sans-serif", backgroundColor: 'rgba(11, 11, 39, 0.4)' }}
              >
                Browse Creators
              </motion.a>
            </motion.div>
          </motion.div>

          {/* Hero portrait with floating stat chips (sample numbers) */}
          <div className="relative w-full max-w-[640px] mx-auto grid grid-cols-3 gap-2 sm:gap-3 lg:block lg:aspect-square lg:w-[min(100%,calc(100svh-230px))] lg:mr-0">
            <div aria-hidden="true" className="absolute inset-0" style={{ background: 'radial-gradient(closest-side, rgba(70,72,160,0.45), transparent)' }} />
            <img src="/hero-creator.webp" alt="Creator silhouette" width="1100" height="1100" fetchPriority="high"
              className="relative col-span-3 w-full aspect-square lg:h-full object-contain select-none pointer-events-none"
              style={{ maskImage: 'linear-gradient(to bottom, #000 82%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to bottom, #000 82%, transparent 100%)' }} />
            <StatChip className="lg:top-[10%] lg:-right-[3%]" label="Followers" value="48.2K"
              icon={<path d="M16 11a3 3 0 100-6 3 3 0 000 6zM8 11a3 3 0 100-6 3 3 0 000 6zm0 2c-2.700 0-6 1.300-6 4v2h12v-2c0-2.700-3.300-4-6-4zm8 0c-.400 0-.900 0-1.400.100 1.400 1 2.400 2.200 2.400 3.900v2h5v-2c0-2.700-3.300-4-6-4z" fill="currentColor" />} />
            <StatChip className="lg:top-[54%] lg:-left-[14%]" label="Engagement" value="6.4%"
              icon={<path d="M3 17l6-6 4 4 8-8m-6 0h6v6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />} />
            <StatChip className="lg:top-[70%] lg:-right-[3%]" label="Reel views" value="112K"
              icon={<path d="M4 4h16a1 1 0 011 1v14a1 1 0 01-1 1H4a1 1 0 01-1-1V5a1 1 0 011-1zm-1 5h18M8 4l3 5m3-5l3 5m-7 3v5l4-2.500z" fill="none" stroke="currentColor" strokeWidth="1.700" strokeLinejoin="round" />} />
            <span className="animate-pulse motion-reduce:animate-none relative order-1 col-span-3 justify-self-center lg:absolute lg:top-[calc(10%+92px)] lg:-right-[3%] inline-flex items-center gap-2 rounded-full border border-white/40 bg-[#0B0B1F]/80 px-3 py-1 text-xs md:text-sm font-semibold">
              @yourhandle
              <svg width="16" height="16" viewBox="0 0 24 24" aria-label="Verified"><circle cx="12" cy="12" r="11" fill="#1D9BF0" /><path d="M7 12.500l3.200 3.200L17 9" fill="none" stroke="#fff" strokeWidth="2.500" /></svg>
            </span>
          </div>
        </div>
       </div>
      </section>

      {/* ============ FEATURE MARQUEE BAR ============ */}
      <div className="relative z-10 border-y border-white/12 py-5 md:py-6 bg-[#070710]">
        {/* Edge fade so the words dissolve into the bar at both sides instead of
            hard-cutting. Masks only the scrolling content, not the bar bg. */}
        <div
          style={{
            maskImage: 'linear-gradient(to right, transparent 0%, #000 10%, #000 90%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to right, transparent 0%, #000 10%, #000 90%, transparent 100%)',
          }}
        >
          <Marquee duration={26} repeat={4}>
            {['Real Metrics', 'One Link', 'Professional Identity', 'Verified Accounts'].map((w, i) => (
              <span key={i} className="inline-flex items-center text-white/85 text-xl md:text-2xl font-medium whitespace-nowrap" style={{ fontFamily: "'Outfit', sans-serif" }}>
                <span className="mx-6 md:mx-9 w-2 h-2 rounded-full bg-[#5D65DC]" />
                {w}
              </span>
            ))}
          </Marquee>
        </div>
      </div>

      {/* ============ STATS BAR ============ */}
      <section className="relative z-10 px-8 sm:px-12 md:px-20 lg:px-28 pt-12 md:pt-24 pb-12 md:pb-24 flex justify-center">
        <div
          className="rounded-2xl px-4 py-6 md:px-0 md:py-0 grid grid-cols-2 md:grid-cols-4 gap-x-0 gap-y-8 md:gap-y-0 items-stretch"
          style={{ width: '1070.05px', maxWidth: '100%', minHeight: '129.24px', backgroundColor: 'rgba(16, 31, 70, 0.59)', border: '1px solid rgba(255, 255, 255, 0.18)' }}
        >
          {[
            { title: 'Dynamic', sub: 'PROFESSIONAL LINK' },
            { title: '$250 Billion', sub: 'CREATOR ECONOMY' },
            { title: '3 Min', sub: 'SETUP' },
            { title: 'Verified', sub: 'CREATOR PROFILES' },
          ].map((stat, idx) => (
            <div key={idx} className="text-center relative flex flex-col items-center justify-center">
              {idx !== 0 && (
                <span className="hidden md:block absolute left-0 top-1/2 -translate-y-1/2" style={{ width: '1px', height: '100%', backgroundColor: 'rgba(255, 255, 255, 0.25)' }} />
              )}
              <div className="mb-1" style={{ color: '#FFFFFF', fontFamily: "'Outfit', sans-serif", fontWeight: 600, fontSize: 'clamp(20px, 5vw, 33.26px)', lineHeight: '97.6%' }}>
                {stat.title === '3 Min' ? (
                  <CountUp value={3} suffix=" Min" />
                ) : stat.title === '$250 Billion' ? (
                  <CountUp value={250} prefix="$" suffix=" Billion" />
                ) : (
                  <Typewriter text={stat.title} startDelay={idx * 0.2} />
                )}
              </div>
              <Typewriter
                text={stat.sub}
                perChar={0.035}
                startDelay={idx * 0.2 + 0.1}
                className="block text-[10px] tracking-[0.2em] font-medium"
                charStyle={{ background: 'linear-gradient(90deg, #A35CE1 0%, #C04DCC 50%, #E731A2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}
              />
            </div>
          ))}
        </div>
      </section>

      {/* ============ TESTIMONIALS ============ */}
      {/* id anchors the footer's "Testimonial" link (see FooterCard). */}
      <div id="testimonial" className="scroll-mt-24">
        <Testimonials items={landing.creators} />
      </div>

      {/* ============ LIVE DEMO ============ */}
      <section className="relative z-10 overflow-hidden px-8 sm:px-12 md:px-20 lg:px-28 py-10 md:py-16">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_1.3fr] gap-10 lg:gap-16 items-center">
          <div style={{ fontFamily: "'Outfit', sans-serif" }}>
            <p className="text-base md:text-lg font-semibold tracking-[0.18em] uppercase text-[#9EA5E2] mb-4">Check out a live demo</p>
            <h2 className="text-5xl md:text-6xl font-bold leading-tight mb-8">
              One link.<br />Real metrics.<br /><span style={{ color: '#9EA5E2' }}>Verified.</span>
            </h2>
            <ul className="space-y-5">
              {[
                { title: 'Verified accounts', desc: 'Confirm real identity with Instagram.', icon: <><circle cx="12" cy="12" r="9" /><path d="m8.5 12 2.5 2.5 4.5-5" /></> },
                { title: 'Live insights', desc: 'Pull real-time, verified performance.', icon: <path d="M5 20v-6M12 20V4M19 20v-10" /> },
                { title: 'One shareable link', desc: 'Your dynamic media kit, always up to date.', icon: <path d="M10 13a5 5 0 007.5.5l3-3a5 5 0 00-7-7l-1.7 1.7M14 11a5 5 0 00-7.5-.5l-3 3a5 5 0 007 7l1.7-1.7" /> },
              ].map((f) => (
                <li key={f.title} className="flex items-start gap-4">
                  <svg aria-hidden="true" className="shrink-0 mt-0.5" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#9EA5E2" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{f.icon}</svg>
                  <div>
                    <p className="text-lg md:text-xl font-semibold">{f.title}</p>
                    <p className="text-base md:text-lg text-white/65">{f.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative w-full max-w-[480px] mx-auto">
            {/* Two faint diagonal strips behind the card */}
            {['35%', '55%'].map((top) => (
              <div key={top} aria-hidden="true" className="absolute -z-10 left-1/2 -translate-x-1/2 w-[1000px] h-5 rotate-[40deg] pointer-events-none bg-gradient-to-r from-transparent via-[#9EA5E2]/30 to-transparent" style={{ top }} />
            ))}
            <div className="shine-border rounded-xl overflow-hidden">
              {/* Browser chrome bar above the card */}
              <div className="flex items-center gap-3 px-4 h-10 bg-[#181B4A] border-b border-white/10">
                <span className="flex items-center gap-2 shrink-0">
                  {['#28C840', '#FEBC2E', '#FF5F57'].map((c) => (
                    <span key={c} className="block w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c }} />
                  ))}
                </span>
                <span className="mx-auto px-4 h-6 flex items-center rounded-full bg-black/35 border border-white/10 text-white/85 text-[12px] font-medium whitespace-nowrap">
                  creasume.com/connect
                </span>
              </div>
              <LiveDemoCard />
            </div>
          </div>
        </div>
      </section>

      {/* ============ CONSENT BADGE ============ */}
      <section className="relative z-10 px-8 sm:px-12 md:px-20 lg:px-28 py-10 md:py-16 text-center">
        <p className="text-2xl md:text-3xl font-bold text-white mb-6">
          <svg aria-hidden="true" className="inline-block mr-3 align-middle" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9" /><path d="m8.5 12 2.5 2.5 4.5-5" />
          </svg>
          Your consent matters to us
        </p>
        <motion.div
          className="shine-border shine-border--instagram inline-flex items-center gap-4 px-7 py-3 rounded-full bg-white mb-7"
          initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} transition={{ duration: 0.5, ease: 'easeOut' }} viewport={{ once: true, margin: '-60px' }}
        >
          <img src="/creasumelogo.png" alt="Creasume" style={{ height: '24px', width: 'auto', objectFit: 'contain', filter: 'brightness(0)' }} />
          <span className="text-[#9EA5E2] text-lg">×</span>
          <span className="inline-flex items-center gap-2">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <defs>
                <linearGradient id="lpIgGrad" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="#FEDA75" /><stop offset="0.25" stopColor="#FA7E1E" /><stop offset="0.5" stopColor="#D62976" /><stop offset="0.75" stopColor="#962FBF" /><stop offset="1" stopColor="#4F5BD5" />
                </linearGradient>
              </defs>
              <rect x="2" y="2" width="20" height="20" rx="6" stroke="url(#lpIgGrad)" strokeWidth="2" />
              <circle cx="12" cy="12" r="5" stroke="url(#lpIgGrad)" strokeWidth="2" />
              <circle cx="17.4" cy="6.6" r="1.4" fill="url(#lpIgGrad)" />
            </svg>
            <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 600, fontSize: '20px', color: '#262626', letterSpacing: '-0.01em' }}>Instagram</span>
          </span>
        </motion.div>
        <p className="text-base md:text-xl text-white/85 font-normal mx-auto max-w-3xl">
          We fetch your verified statistics with your consent directly through Instagram permissions.
        </p>
      </section>

      {/* ============ THREE STEPS ============ */}
      <section id="how-it-works" className="relative z-10 px-8 sm:px-12 md:px-20 lg:px-28 py-12 md:py-24 overflow-hidden">
        <img src="/image/Group%2039850.png" alt="" aria-hidden="true" className="absolute pointer-events-none select-none left-1/2 -translate-x-1/2" style={{ top: '-100px', width: '100%', maxWidth: 'none', height: 'auto', opacity: 0.7, zIndex: 0 }} />
        <img src="/Ellipse%20883.png" alt="" aria-hidden="true" className="absolute pointer-events-none select-none" style={{ left: '-10px', top: '42%', transform: 'translateY(-50%)', opacity: 0.8, zIndex: 0 }} />

        <div className="text-center mb-12 md:mb-20 relative z-10">
          <h2 className="text-4xl md:text-5xl font-medium" style={{ color: '#FFFFFF' }}>
            Three steps to your<br />
            <span style={{ color: '#9EA5E2' }}>verified creator identity</span>
          </h2>
        </div>

        <div className="max-w-5xl mx-auto">
          <motion.div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-6 relative pl-4 md:pl-8" initial="hidden" whileInView="show" viewport={{ once: true, margin: '-80px' }}>
            <motion.div className="hidden md:block absolute top-10 left-[16.66%] right-[50%] step-line" style={{ transformOrigin: 'left center' }} variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1, transition: { duration: 0.25, ease: 'easeInOut', delay: 0.2 } } }} />
            <motion.div className="hidden md:block absolute top-10 left-[50%] right-[16.66%] step-line" style={{ transformOrigin: 'left center' }} variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1, transition: { duration: 0.25, ease: 'easeInOut', delay: 0.65 } } }} />

            {[
              {
                icon: (<svg width="32" height="32" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18" rx="5" stroke="#FFFFFF" strokeWidth="1.5" /><circle cx="12" cy="12" r="4" stroke="#FFFFFF" strokeWidth="1.5" /><circle cx="17.5" cy="6.5" r="1" fill="#FFFFFF" /></svg>),
                title: 'Connect Instagram',
                desc: 'Securely link your Instagram or YouTube to pull live data.',
              },
              {
                icon: (<svg width="32" height="32" viewBox="0 0 24 24" fill="none"><path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="#FFFFFF" strokeWidth="1.5" strokeLinejoin="round" /><path d="M2 17L12 22L22 17" stroke="#FFFFFF" strokeWidth="1.5" strokeLinejoin="round" /><path d="M2 12L12 17L22 12" stroke="#FFFFFF" strokeWidth="1.5" strokeLinejoin="round" /></svg>),
                title: 'Auto-Generate Identity',
                desc: 'Creasume pulls your stats into a structured, beautiful portfolio.',
              },
              {
                icon: (<svg width="32" height="32" viewBox="0 0 24 24" fill="none"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" /><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" /></svg>),
                title: 'Share With Brands',
                desc: 'Send your verifiable link to close deals faster and look professional.',
              },
            ].map((step, idx) => (
              <motion.div key={idx} className="text-center relative" variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.25, ease: 'easeOut', delay: [0, 0.45, 0.9][idx] } } }}>
                <div className="w-20 h-20 rounded-full border border-[#36377A] flex items-center justify-center mx-auto mb-5 relative z-10" style={{ background: 'linear-gradient(135deg, #272969 0%, #10113A 100%)' }}>
                  {step.icon}
                </div>
                <h3 className="mb-2" style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '25px', color: '#FFFFFF' }}>{step.title}</h3>
                <p className="leading-relaxed max-w-[280px] mx-auto" style={{ fontFamily: "'Gelion', sans-serif", fontSize: '17px', color: '#FFFFFF' }}>{step.desc}</p>
              </motion.div>
            ))}
          </motion.div>

          {/* Start Now CTA + security trust */}
          <div className="mt-24 md:mt-36 text-center relative z-10">
            <a href={dashHref} onClick={(e) => { e.preventDefault(); goToPath(dashHref) }} className="hover-shine inline-flex items-center justify-center rounded-full px-12 h-11 font-semibold text-white mb-16" style={{ background: 'linear-gradient(180deg, #2116B9 0%, #1a1f72 100%)', fontSize: '18px', fontFamily: "'Gelion', 'Outfit', sans-serif" }}>
              {primaryLabel}
            </a>
            <p className="text-2xl md:text-3xl font-bold text-white mb-6">
              <svg aria-hidden="true" className="inline-block mr-3 align-middle" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" /><path d="m8.5 12 2.5 2.5 4.5-5" />
              </svg>
              Security of your data is our utmost priority
            </p>
            <div className="mb-6 flex justify-center"><MetaBadge /></div>
            <p className="text-base md:text-lg text-white/75 mx-auto max-w-3xl leading-relaxed">
              Your data is secure and provided directly by Meta APIs. Creasume is a Meta-verified business with view-only access to your profile statistics. No third party or even us can access your personal data.
            </p>
          </div>
        </div>
      </section>

      {/* ============ MADE FOR NEXT GENERATION ============ */}
      {/* id anchors the footer's "Insights" link (see FooterCard). */}
      <div id="insights" className="scroll-mt-24">
        <SensesSection />
      </div>

        {/* ============ BUILT FOR EMERGING CREATORS ============ */}
      <section id="vision" className="relative z-10 px-8 sm:px-12 md:px-20 lg:px-28 py-12 md:py-24 overflow-hidden scroll-mt-24">
        <img src="/Ellipse%20883.png" alt="" aria-hidden="true" className="absolute pointer-events-none select-none" style={{ left: '-10px', top: '35%', transform: 'translateY(-50%)', height: '500px', width: '230px', opacity: 0.8, zIndex: 0 }} />

        <motion.div className="text-center mb-10 md:mb-16" variants={staggerParent} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-80px' }}>
          <motion.h2 variants={fadeUp} className="text-5xl md:text-7xl font-medium mb-16 md:mb-24" style={{ fontFamily: "'Gelion', 'Outfit', sans-serif" }}>
            Built for <span style={{ color: '#9EA5E2' }}>Emerging Creators.</span>
          </motion.h2>
          <motion.p variants={fadeUp} className="text-left md:text-center text-white/90 font-semibold md:font-normal max-w-6xl mx-auto text-xl md:text-xl leading-relaxed mb-10 md:mb-12" style={{ fontFamily: "'Gelion', 'Outfit', sans-serif", letterSpacing: '0.01em' }}>
            Content creation has become one of the most powerful marketing tool for modern brands.<br className="hidden md:inline" />
            The creator economy is a $250+ billion industry with more than 80+ million emerging content creators.<br className="hidden md:inline" />
            But most emerging creators still lack the professional identity needed to position themselves effectively.
          </motion.p>
          <motion.p variants={fadeUp} className="text-center text-white font-semibold max-w-none mx-auto text-xl md:text-2xl leading-snug mb-10 md:mb-12 md:whitespace-nowrap" style={{ fontFamily: "'Gelion', sans-serif" }}>
            No media kit. No credibility layer. No way to show brands why they matter.<br className="hidden md:inline" />
            Creasume changes that.
          </motion.p>
          <motion.p variants={fadeUp} className="text-white max-w-none mx-auto text-xl md:text-2xl leading-snug" style={{ fontFamily: "'Gelion', sans-serif" }}>
            Build credibility, improve discoverability, and become<br />
            <span className="font-medium" style={{ background: 'linear-gradient(90deg, #5D65DC 0%, #9CA2E1 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>brand-ready from day one</span>{' '}
            without needing agencies or management teams.
          </motion.p>
        </motion.div>

        <FeatureCards isMobile={isMobile} />

        <div className="text-center mt-12 md:mt-16 relative z-10">
          <a href={dashHref} onClick={(e) => { e.preventDefault(); goToPath(dashHref) }} className="inline-flex items-center gap-3 rounded-full px-8 h-[52px] font-medium shine-border" style={{ backgroundColor: 'rgba(11,11,39,0.4)', fontSize: '14px', letterSpacing: '0.08em' }}>
            <span style={{ background: 'linear-gradient(90deg, #A35CE1 0%, #C04DCC 50%, #E731A2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              {loggedIn ? 'GO TO YOUR DASHBOARD' : 'START YOUR CREATOR CAREER NOW'}
            </span>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M5 12h14M13 6l6 6-6 6" stroke="#E432A5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </a>
        </div>
      </section>

      {/* ============ PRICING ============ */}
      <Pricing onGetStarted={() => goToPath(pricingHref)} />

      {/* ============ FOUNDING CREATOR PERKS ============ */}
      <section className="relative z-10 px-8 sm:px-12 md:px-20 lg:px-28 py-12 md:py-24 overflow-hidden">
        <img src="/image/Group%201707480435.png" alt="" aria-hidden="true" className="absolute pointer-events-none select-none" style={{ right: '240px', top: '-300px', width: '1550px', height: '1400px', opacity: 0.8, zIndex: 0 }} />

        <div ref={perksHeadingRef} className="text-center mb-10 md:mb-16 relative z-10">
          <h2 className="font-medium mb-6" style={{ fontFamily: "'Gelion', 'Outfit', sans-serif", fontSize: 'clamp(30px, 7vw, 48px)', lineHeight: '110%' }}>
            Become a<br /><span style={{ color: '#9EA5E2' }}>Founding Creator</span>
          </h2>
          <p className="text-white/75" style={{ fontFamily: "'Gelion', 'Outfit', sans-serif", fontSize: '20px' }}>
            Unlock the following perks and benefits
          </p>
        </div>

        <div className="max-w-4xl mx-auto relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <ScrubCard progress={perksProgress} start={0} length={0.85} stackedX={110} stackedY={0} zIndex={5} perk={PERKS[0]} index={0} isMobile={isMobile} titleClass="text-white leading-tight max-w-50 relative z-10" />
            <ScrubCard progress={perksProgress} start={0} length={0.85} stackedX={0} stackedY={0} zIndex={4} perk={PERKS[1]} index={1} isMobile={isMobile} titleClass="text-white leading-tight max-w-50 relative z-10" />
            <ScrubCard progress={perksProgress} start={0} length={0.85} stackedX={-110} stackedY={0} zIndex={3} perk={PERKS[2]} index={2} isMobile={isMobile} titleClass="text-white leading-tight max-w-50 relative z-10" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:max-w-146.5 md:mx-auto">
            <ScrubCard progress={perksProgress} start={0} length={0.85} stackedX={55} stackedY={-113} zIndex={2} perk={PERKS[3]} index={3} isMobile={isMobile} titleClass="text-white leading-tight max-w-55 relative z-10" />
            <ScrubCard progress={perksProgress} start={0} length={0.85} stackedX={-55} stackedY={-113} zIndex={1} perk={PERKS[4]} index={4} isMobile={isMobile} titleClass="text-white leading-tight max-w-55 relative z-10" />
          </div>
        </div>
      </section>

      {/* ============ FOUNDING CREATOR APPLICATION ============ */}
      <Application />

      {/* Security trust repeated under the form (matches the design) */}
      <section className="relative z-10 px-8 sm:px-12 md:px-20 lg:px-28 pb-16 md:pb-24 text-center">
        <p className="text-xl md:text-2xl font-bold text-white mb-5">Security of your data is our utmost priority</p>
        <div className="mb-5 flex justify-center"><MetaBadge /></div>
        <p className="text-sm md:text-base text-white/70 mx-auto max-w-3xl leading-relaxed">
          Your data is secure and provided directly by Meta APIs. Creasume is a Meta-verified business with view-only access to your profile statistics. No third party or even us can access your personal data.
        </p>
      </section>

      {/* ============ FAQ ============ */}
      <Faq />

      {/* ============ FOOTER ============ */}
      <Footer />
    </div>
    </MotionConfig>
  )
}
