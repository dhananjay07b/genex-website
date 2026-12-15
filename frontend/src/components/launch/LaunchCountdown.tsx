import { motion, useReducedMotion } from 'framer-motion'
import { LAUNCH_AT } from '@/config/launchConfig'
import { CornerGlows, ParticleField } from '@/pages/ComingSoon'

/** The full-screen timer shown on every URL until launch. No links, nothing else. */

function split(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000))
  return {
    days: Math.floor(total / 86_400),
    hours: Math.floor((total % 86_400) / 3_600),
    minutes: Math.floor((total % 3_600) / 60),
    seconds: total % 60,
  }
}

const IST = { timeZone: 'Asia/Kolkata' } as const
const launchDate = LAUNCH_AT.toLocaleDateString('en-IN', { ...IST, day: 'numeric', month: 'long', year: 'numeric' })
const launchTime = LAUNCH_AT.toLocaleTimeString('en-IN', { ...IST, hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase()

// Raleway's default digits are old-style (3, 7, 9 drop below the line); lining
// figures keep every digit on one baseline, tabular keeps the width steady.
const DIGITS = 'lining-nums tabular-nums'

function Unit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative overflow-hidden rounded-2xl border border-white/80 bg-white/70 px-3 py-3 shadow-[0_10px_40px_-12px_rgba(10,22,40,0.18)] backdrop-blur-md sm:px-5 sm:py-4 md:rounded-3xl md:px-8 md:py-6">
        {/* brand hairline along the card's top edge */}
        <div
          className="absolute inset-x-0 top-0 h-0.5"
          style={{ background: 'linear-gradient(to right, #1AAEE8, #00C5B0, #00D97E)' }}
          aria-hidden="true"
        />
        <span
          className={`gradient-brand-text block text-center font-heading font-extrabold leading-none ${DIGITS}`}
          style={{ fontSize: 'clamp(3.25rem, 8.5vw, 7.5rem)', width: '1.4em' }}
        >
          {String(value).padStart(2, '0')}
        </span>
      </div>
      <span className="mt-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-text-muted md:mt-4 md:text-xs">
        {label}
      </span>
    </div>
  )
}

/** Two gradient dots, centred on the cards (labels excluded). */
function Colon() {
  return (
    // Height = digit size + the card's vertical padding at each breakpoint.
    <div
      className="flex h-[calc(clamp(3.25rem,8.5vw,7.5rem)+1.5rem)] flex-col justify-center gap-2 sm:h-[calc(clamp(3.25rem,8.5vw,7.5rem)+2rem)] md:h-[calc(clamp(3.25rem,8.5vw,7.5rem)+3rem)] md:gap-3"
      aria-hidden="true"
    >
      <span className="block h-1.5 w-1.5 rounded-full bg-[#1AAEE8] md:h-2.5 md:w-2.5" />
      <span className="block h-1.5 w-1.5 rounded-full bg-[#00D97E] md:h-2.5 md:w-2.5" />
    </div>
  )
}

export function LaunchCountdown({ remainingMs }: { remainingMs: number }) {
  const reduce = useReducedMotion()
  const { days, hours, minutes, seconds } = split(remainingMs)
  const units = [
    ...(days > 0 ? [{ value: days, label: 'Days' }] : []),
    { value: hours, label: 'Hours' },
    { value: minutes, label: 'Minutes' },
    { value: seconds, label: 'Seconds' },
  ]

  const rise = (delay: number) =>
    reduce
      ? { initial: { opacity: 0 }, animate: { opacity: 1, transition: { delay, duration: 0.6 } } }
      : { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0, transition: { delay, duration: 0.7, ease: 'easeOut' as const } } }

  return (
    <motion.div
      className="fixed inset-0 z-9000 overflow-hidden bg-white"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.8, ease: 'easeInOut' } }}
    >
      <CornerGlows />
      <ParticleField />

      {/* soft brand glow behind the timer */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[60vh] w-[80vw] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
        style={{ background: 'radial-gradient(closest-side, rgba(0,197,176,0.10), transparent)', zIndex: 2 }}
        aria-hidden="true"
      />

      <div
        className="absolute inset-x-0 top-0 h-1"
        style={{ background: 'linear-gradient(to right, #1AAEE8, #00C5B0, #00D97E)', zIndex: 10 }}
        aria-hidden="true"
      />

      <main
        className="relative flex h-full flex-col items-center justify-center px-4 text-center"
        style={{ zIndex: 10 }}
      >
        <motion.img
          src="/images/logo/logo-on-light.svg"
          alt="Genex Technocrats"
          width={1237}
          height={414}
          className="h-auto"
          style={{ width: 'clamp(150px, 18vw, 260px)' }}
          {...rise(0)}
        />

        <motion.div
          className="mt-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-white/70 px-4 py-1.5 backdrop-blur-sm md:mt-8"
          {...rise(0.15)}
        >
          <span className="relative flex h-2 w-2" aria-hidden="true">
            {!reduce && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#00D97E] opacity-60" />}
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#00D97E]" />
          </span>
          <span className={`text-[10px] font-semibold uppercase tracking-widest text-primary sm:text-xs ${DIGITS}`}>
            Launching {launchDate} · {launchTime} IST
          </span>
        </motion.div>

        <motion.h1
          className="mt-5 text-balance font-heading text-3xl font-extrabold leading-tight text-text-primary sm:text-4xl md:mt-6 md:text-6xl"
          {...rise(0.3)}
        >
          Something <span className="gradient-brand-text">Big</span> Is Coming.
        </motion.h1>
        <motion.p
          className="mt-3 max-w-2xl text-sm leading-relaxed text-text-muted md:mt-4 md:text-lg"
          {...rise(0.4)}
        >
          Renewable energy, battery storage, EV charging and industrial IoT, plus GeLearn, our learning platform
          for power professionals. All in one place, going live in...
        </motion.p>

        <motion.div
          className="mt-8 flex items-start justify-center gap-2 sm:gap-3 md:mt-12 md:gap-5"
          role="timer"
          aria-label={`Launching in ${units.map((u) => `${u.value} ${u.label}`).join(', ')}`}
          {...rise(0.5)}
        >
          {units.map((u, i) => (
            <div key={u.label} className="flex items-start gap-2 sm:gap-3 md:gap-5">
              {i > 0 && <Colon />}
              <Unit value={u.value} label={u.label} />
            </div>
          ))}
        </motion.div>

        <p className="absolute bottom-5 px-4 text-xs text-text-muted">
          Genex Technocrats Pvt. Ltd. | Next Generation Energy Intelligence
        </p>
      </main>
    </motion.div>
  )
}
