import { useEffect, useState } from 'react'
import { RouterProvider } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { marketingRouter, gelearnRouter } from '@/router'
import { LoadingScreen } from '@/components/ui/LoadingScreen'
import { ConsentBanner } from '@/components/consent/ConsentBanner'
import { AuthProvider } from '@/context/AuthContext'
import { isGeLearnHost } from '@/lib/host'
import { applyStoredConsent } from '@/lib/consent'
import { LaunchGate } from '@/components/launch/LaunchGate'

export default function App() {
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1800)
    return () => clearTimeout(timer)
  }, [])

  // Analytics runs only for visitors who allowed it (lib/consent.ts).
  useEffect(() => applyStoredConsent(), [])

  const onGeLearn = isGeLearnHost()

  const routerProvider = <RouterProvider router={onGeLearn ? gelearnRouter : marketingRouter} />

  return (
    <>
      <AnimatePresence>{loading && <LoadingScreen />}</AnimatePresence>
      {/* One-time launch countdown (config/launchConfig.ts); inert after launch. */}
      <LaunchGate>
        {onGeLearn ? <AuthProvider>{routerProvider}</AuthProvider> : routerProvider}
        <ConsentBanner />
      </LaunchGate>
    </>
  )
}
