import { useEffect, useId, useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

// React's ids contain characters (':', '«') that break SVG url(#…) references.
const useSvgId = () => useId().replace(/[^a-zA-Z0-9_-]/g, '')

/**
 * The launch poster, full screen, after the logo. Its two corner ribbons are
 * part of the image, so they're redrawn on top here (same shape and colours,
 * covering the printed text) with "We are live now" running along them like a
 * news ticker.
 *
 * The image and the SVG share one frame with the image's aspect ratio, and the
 * SVG's viewBox is the original image's pixel grid (5120 × 3328), so the
 * ribbons stay exactly on the printed ones at any screen size. Landscape: the
 * frame covers the screen. Portrait (phones): it fits the width instead, on
 * the poster's own white, so the logo and headline aren't cropped away.
 */

export const LAUNCH_IMAGE_SRC = '/images/launch/launch-image-web.jpg'

// Traced from launch-image.jpeg (5120 × 3328): each band's outline, and its
// centre line for the text. Both run a little past the image edges.
const TL_SHAPE = 'M-200 968 C-167 956 -60 918 0 896 C60 874 107 861 160 838 C213 815 267 789 320 758 C373 727 427 692 480 652 C533 612 600 554 640 518 C680 482 693 467 720 438 C747 409 773 379 800 344 C827 309 853 272 880 230 C907 188 939 132 960 94 C981 56 981 49 1004 0 C1027 -49 1084 -167 1100 -200 L1270 -200 C1258 -167 1223 -67 1198 0 C1173 67 1146 141 1120 200 C1094 259 1067 309 1040 356 C1013 403 987 442 960 480 C933 518 907 553 880 586 C853 619 840 636 800 676 C760 716 693 782 640 826 C587 870 533 905 480 940 C427 975 373 1006 320 1034 C267 1062 213 1085 160 1106 C107 1127 60 1141 0 1162 C-60 1183 -167 1219 -200 1230 Z'
const TL_CENTER = 'M-200 1099 C-161 1085 -43 1046 35 1017 C112 987 191 960 265 923 C339 886 411 843 479 796 C546 748 612 696 672 640 C733 584 791 523 842 459 C894 395 940 325 981 253 C1022 182 1055 105 1089 29 C1123 -46 1169 -162 1185 -200'
const BR_SHAPE = 'M3972 3528 C4000 3483 4104 3318 4140 3260 C4176 3202 4162 3220 4190 3180 C4218 3140 4263 3073 4306 3020 C4349 2967 4393 2913 4446 2860 C4499 2807 4556 2753 4622 2700 C4688 2647 4784 2580 4844 2540 C4904 2500 4939 2483 4982 2460 C5025 2437 5044 2431 5100 2404 C5156 2377 5283 2317 5320 2300 L5320 2530 C5283 2547 5150 2607 5100 2630 C5050 2653 5060 2646 5020 2670 C4980 2694 4913 2734 4860 2772 C4807 2810 4740 2864 4700 2898 C4660 2932 4647 2947 4620 2974 C4593 3001 4567 3031 4540 3062 C4513 3093 4487 3126 4460 3162 C4433 3198 4423 3215 4380 3276 C4337 3337 4233 3486 4204 3528 Z'
const BR_CENTER = 'M4088 3528 C4107 3498 4165 3410 4205 3351 C4244 3292 4282 3232 4323 3175 C4364 3118 4406 3060 4453 3007 C4499 2954 4548 2903 4600 2855 C4652 2807 4707 2763 4764 2721 C4821 2679 4879 2638 4939 2602 C5000 2566 5064 2536 5128 2504 C5191 2473 5288 2430 5320 2415'

const UNIT = 'We are live now  •  '
const REPEATS = 8 // ~8 × 1100 units: comfortably longer than either path plus one unit
const SPEED = 260 // image pixels per second

function Ribbon({ shape, center, gradient }: { shape: string; center: string; gradient: string }) {
  const pathId = useSvgId()
  const textRef = useRef<SVGTextPathElement>(null)
  const measureRef = useRef<SVGTextElement>(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    if (reduce) return
    const unit = measureRef.current?.getComputedTextLength() || 1100
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      // Slide backwards along the path, wrapping every unit: a seamless loop.
      const offset = -(((now - start) / 1000) * SPEED % unit)
      textRef.current?.setAttribute('startOffset', String(offset))
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [reduce])

  const textStyle = { fontFamily: 'var(--font-heading)', fontWeight: 600, fontSize: 112, fill: '#fff' } as const

  return (
    <g>
      <path id={pathId} d={center} fill="none" />
      {/* the stroke covers the printed ribbon's soft edges too */}
      <path d={shape} fill={gradient} stroke={gradient} strokeWidth={14} strokeLinejoin="round" />
      <text ref={measureRef} style={textStyle} visibility="hidden">{UNIT}</text>
      <text style={textStyle} dominantBaseline="central">
        <textPath ref={textRef} href={`#${pathId}`} startOffset="0">
          {UNIT.repeat(REPEATS)}
        </textPath>
      </text>
    </g>
  )
}

export function LaunchImage() {
  const uid = useSvgId()
  const tlGrad = `${uid}-tl`
  const brGrad = `${uid}-br`

  return (
    <motion.div
      className="fixed inset-0 z-9003 overflow-hidden bg-white"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.8, ease: 'easeOut' } }}
      exit={{ opacity: 0, transition: { duration: 1, ease: 'easeInOut' } }}
    >
      <div className="absolute left-1/2 top-1/2 aspect-[5120/3328] w-[max(100vw,153.85dvh)] -translate-x-1/2 -translate-y-1/2 portrait:w-[min(100vw,153.85dvh)]">
        <img
          src={LAUNCH_IMAGE_SRC}
          alt="We are live now. Genex, Next Generation Power Management. www.genextechnocrats.com"
          width={3200}
          height={2080}
          className="absolute inset-0 h-full w-full"
        />
        <svg
          viewBox="0 0 5120 3328"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <defs>
            {/* colours sampled from the printed ribbons */}
            <linearGradient id={tlGrad} x1="0" y1="1100" x2="1100" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#12A9E4" />
              <stop offset="0.35" stopColor="#0BBAC9" />
              <stop offset="1" stopColor="#01CD92" />
            </linearGradient>
            <linearGradient id={brGrad} x1="4100" y1="3328" x2="5120" y2="2400" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00BEA1" />
              <stop offset="1" stopColor="#03CE9F" />
            </linearGradient>
            {/* keep the redrawn ribbons inside the poster's frame */}
            <clipPath id={`${uid}-frame`}>
              <rect width="5120" height="3328" />
            </clipPath>
          </defs>
          <g clipPath={`url(#${uid}-frame)`}>
            <Ribbon shape={TL_SHAPE} center={TL_CENTER} gradient={`url(#${tlGrad})`} />
            <Ribbon shape={BR_SHAPE} center={BR_CENTER} gradient={`url(#${brGrad})`} />
          </g>
        </svg>
      </div>
    </motion.div>
  )
}
