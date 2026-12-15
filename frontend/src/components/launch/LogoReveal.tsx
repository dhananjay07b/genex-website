import { motion, useReducedMotion } from 'framer-motion'

/** The full Genex logo across the screen, then it fades out onto the site. */
export function LogoReveal() {
  const reduce = useReducedMotion()

  return (
    <motion.div
      className="fixed inset-0 z-9002 flex items-center justify-center px-6"
      style={{ backgroundColor: '#0A1628' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.6, ease: 'easeOut' } }}
      exit={{ opacity: 0, transition: { duration: 1, ease: 'easeInOut' } }}
    >
      <motion.div
        className="relative"
        style={{ width: 'min(80vw, 760px)' }}
        initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1, transition: { delay: 0.2, duration: 1.1, ease: 'easeOut' } }}
      >
        {!reduce && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <div className="shimmer-sweep absolute inset-y-0 w-1/3 bg-linear-to-r from-transparent via-white/20 to-transparent" />
          </div>
        )}
        <img
          src="/images/logo/logo-on-dark.svg"
          alt="Genex Technocrats"
          width={1237}
          height={414}
          className="block h-auto w-full"
        />
      </motion.div>
    </motion.div>
  )
}
