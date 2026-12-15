/**
 * One-time launch gate (components/launch/LaunchGate.tsx).
 *
 * Until LAUNCH_AT, both sites (marketing and GeLearn) show only a full-screen
 * countdown. At zero: "We are Live !!", then the full logo, then the launch
 * poster (public/images/launch/), then the site.
 * After LAUNCH_AT every visit goes straight to the site, so this is inert.
 *
 * To test locally, set LAUNCH_AT a couple of minutes ahead, e.g.
 * '2026-12-15T15:15:00+05:30'. Put it back before pushing.
 */
export const LAUNCH_AT = new Date('2026-12-15T17:15:00+05:30') // IST

/** How long "We are Live !!" stays on screen. */
export const LIVE_MESSAGE_MS = 3000

/** How long the full-screen logo stays on screen before the site appears. */
export const LOGO_MS = 3500

/** How long the launch poster (with its moving ribbons) stays on screen. */
export const IMAGE_MS = 6000
