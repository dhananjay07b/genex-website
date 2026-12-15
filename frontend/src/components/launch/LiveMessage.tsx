import { motion, useReducedMotion } from 'framer-motion'

/** Full screen "We are Live !!" between the countdown and the logo. */
export function LiveMessage() {
  const reduce = useReducedMotion()

  return (
    <motion.div
      className="fixed inset-0 z-9001 flex items-center justify-center px-6"
      style={{ backgroundColor: '#0A1628' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.8, ease: 'easeOut' } }}
      exit={{ opacity: 0, transition: { duration: 0.7, ease: 'easeInOut' } }}
      role="status"
    >
      <motion.h1
        className="gradient-brand-text text-center font-heading font-extrabold leading-tight"
        style={{ fontSize: 'clamp(3rem, 11vw, 9rem)' }}
        initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.85, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0, transition: { delay: 0.3, duration: 0.9, ease: 'easeOut' } }}
      >
        We are Live !!
      </motion.h1>
    </motion.div>
  )
}
