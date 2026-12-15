import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence } from 'framer-motion'
import { IMAGE_MS, LAUNCH_AT, LIVE_MESSAGE_MS, LOGO_MS } from '@/config/launchConfig'
import { LaunchCountdown } from './LaunchCountdown'
import { LiveMessage } from './LiveMessage'
import { LogoReveal } from './LogoReveal'
import { LAUNCH_IMAGE_SRC, LaunchImage } from './LaunchImage'

/**
 * One-time launch gate (see config/launchConfig.ts). Until LAUNCH_AT nothing of
 * the site is mounted: no router, no auth, no API calls, on either host. Then:
 * countdown → "We are Live !!" → full-screen logo → launch poster → the site,
 * without a reload.
 */

type Phase = 'checking' | 'countdown' | 'live' | 'logo' | 'image' | 'site'

// A day after launch nobody needs the server-clock check: go straight to the site.
const SKIP_CHECK_AFTER_MS = 24 * 60 * 60 * 1000
const CLOCK_TIMEOUT_MS = 3000

/**
 * Server time minus device time, from the Date header of a tiny HEAD request,
 * so a visitor with a wrong device clock can't open the site early. Falls back
 * to the device clock (0) if the request fails or has no Date header.
 */
async function fetchClockOffset(): Promise<number> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), CLOCK_TIMEOUT_MS)
  try {
    const sentAt = Date.now()
    const res = await fetch(`/?launch-clock=${sentAt}`, {
      method: 'HEAD',
      cache: 'no-store',
      signal: controller.signal,
    })
    const receivedAt = Date.now()
    const header = res.headers.get('date')
    if (!header) return 0
    const serverTime = Date.parse(header)
    if (Number.isNaN(serverTime)) return 0
    // The Date header has 1 s resolution; +500 ms centres it on that second.
    return serverTime + 500 - (sentAt + receivedAt) / 2
  } catch {
    return 0
  } finally {
    clearTimeout(timer)
  }
}

function initialPhase(): Phase {
  return Date.now() - LAUNCH_AT.getTime() > SKIP_CHECK_AFTER_MS ? 'site' : 'checking'
}

export function LaunchGate({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<Phase>(initialPhase)
  const [remainingMs, setRemainingMs] = useState(() => LAUNCH_AT.getTime() - Date.now())
  const offsetRef = useRef(0)

  // 1. Work out the real time, then either open the site or start the countdown.
  useEffect(() => {
    if (phase !== 'checking') return
    let cancelled = false
    fetchClockOffset().then((offset) => {
      if (cancelled) return
      offsetRef.current = offset
      const left = LAUNCH_AT.getTime() - (Date.now() + offset)
      setRemainingMs(left)
      setPhase(left <= 0 ? 'site' : 'countdown')
    })
    return () => { cancelled = true }
  }, [phase])

  // 2. Tick the countdown. 250 ms keeps the seconds digit from skipping.
  useEffect(() => {
    if (phase !== 'countdown') return
    const id = setInterval(() => {
      const left = LAUNCH_AT.getTime() - (Date.now() + offsetRef.current)
      setRemainingMs(left)
      if (left <= 0) setPhase('live')
    }, 250)
    return () => clearInterval(id)
  }, [phase])

  // 3. The reveal: "We are Live !!" → logo → poster → site.
  useEffect(() => {
    if (phase === 'live') {
      const id = setTimeout(() => setPhase('logo'), LIVE_MESSAGE_MS)
      return () => clearTimeout(id)
    }
    if (phase === 'logo') {
      const id = setTimeout(() => setPhase('image'), LOGO_MS)
      return () => clearTimeout(id)
    }
    if (phase === 'image') {
      const id = setTimeout(() => setPhase('site'), IMAGE_MS)
      return () => clearTimeout(id)
    }
  }, [phase])

  // Fetch the logo and poster during the countdown so the reveal shows them instantly.
  useEffect(() => {
    if (phase !== 'countdown') return
    for (const src of ['/images/logo/logo-on-dark.svg', LAUNCH_IMAGE_SRC]) new Image().src = src
  }, [phase])

  // Nothing behind the gate should scroll.
  const gated = phase !== 'site'
  useEffect(() => {
    if (!gated) return
    const root = document.documentElement
    root.style.overflow = 'hidden'
    return () => { root.style.overflow = '' }
  }, [gated])

  // The site mounts under the logo and poster so it has loaded by the time they fade out.
  const mountSite = phase === 'logo' || phase === 'image' || phase === 'site'

  return (
    <>
      {mountSite && children}
      <AnimatePresence>
        {phase === 'checking' && (
          <div key="checking" className="fixed inset-0 z-9000 bg-white" aria-hidden="true" />
        )}
        {phase === 'countdown' && <LaunchCountdown key="countdown" remainingMs={remainingMs} />}
        {phase === 'live' && <LiveMessage key="live" />}
        {phase === 'logo' && <LogoReveal key="logo" />}
        {phase === 'image' && <LaunchImage key="image" />}
      </AnimatePresence>
    </>
  )
}
