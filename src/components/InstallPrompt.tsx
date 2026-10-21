import { useEffect, useState } from 'react'

// Premium, dismissible "Install our app" prompt.
// Captures the native PWA install event so the button triggers the
// real OS install dialog (Add to Home Screen / Install).
export default function InstallPrompt() {
  const [deferred, setDeferred] = useState<any>(null)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    const onAvailable = (e: any) => {
      e.preventDefault()
      setDeferred(e)
    }
    window.addEventListener('beforeinstallprompt', onAvailable as any)
    // Don't show if already installed as PWA.
    const onInstalled = () => setHidden(true)
    window.addEventListener('appinstalled', onInstalled as any)
    return () => {
      window.removeEventListener('beforeinstallprompt', onAvailable as any)
      window.removeEventListener('appinstalled', onInstalled as any)
    }
  }, [])

  if (!deferred || hidden) return null

  const install = async () => {
    deferred.prompt()
    await deferred.userChoice
    setDeferred(null)
  }

  return (
    <div
      role="dialog"
      aria-label="Install our app"
      className="install-prompt"
    >
      <span className="install-ico" aria-hidden>📲</span>
      <div className="install-text">
        <strong>Add Hotel to Home</strong>
        <span>Quick booking, offline-ready</span>
      </div>
      <button className="install-yes" onClick={install}>Add</button>
      <button className="install-no" onClick={() => setHidden(true)} aria-label="Dismiss">✕</button>
    </div>
  )
}
