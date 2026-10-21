import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { loginMember, registerMember, Member } from '../lib/booking'
import { SITE } from '../site.config'

/* ---------- Auth modal: Taj-style split panel (image + elegant form) ---------- */
export default function Auth({
  open,
  onClose,
  onAuth,
}: {
  open: boolean
  onClose: () => void
  onAuth: (m: Member) => void
}) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  // Reset all form state every time the modal opens — fixes stale data
  // (typed values / wrong tab persisting after close + reopen).
  useEffect(() => {
    if (open) {
      setMode('login')
      setName('')
      setEmail('')
      setPhone('')
      setPassword('')
      setErr('')
      setBusy(false)
    }
  }, [open])

  const submit = async () => {
    setErr('')
    const emailT = email.trim()
    const pwT = password.trim()
    if (!emailT || !pwT) {
      setErr('Please enter your email and password.')
      return
    }
    if (mode === 'register' && !name.trim()) {
      setErr('Please enter your full name.')
      return
    }
    setBusy(true)
    try {
      const m =
        mode === 'login'
          ? await loginMember(emailT, pwT)
          : await registerMember({ name: name.trim(), email: emailT, phone: phone.trim(), password: pwT })
      onAuth(m)
      setBusy(false)
      onClose()
    } catch (e: any) {
      setErr(e.message || 'Something went wrong.')
      setBusy(false)
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="portal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="auth-card"
            role="dialog"
            aria-modal="true"
            aria-label={mode === 'login' ? 'Member sign in' : 'Join our Club'}
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <button className="auth-x" onClick={onClose} aria-label="Close">×</button>

            {/* Left image panel */}
            <div className="auth-aside" aria-hidden>
              <div className="auth-aside-overlay" />
              <div className="auth-aside-inner">
                <span className="auth-eyebrow">{SITE.brand.name}</span>
                <h4 className="auth-aside-title">The Members Club</h4>
                <p className="auth-aside-text">
                  A world of privileged stays, curated experiences and quiet luxury — reserved for our members.
                </p>
                <div className="auth-aside-rule" />
                <ul className="auth-perks">
                  <li>5–15% member savings</li>
                  <li>Earn points on every stay</li>
                  <li>Priority concierge &amp; upgrades</li>
                </ul>
              </div>
            </div>

            {/* Right form panel */}
            <div className="auth-form">
              <div className="auth-tabs">
                <button className={mode === 'login' ? 'on' : ''} onClick={() => { setMode('login'); setErr('') }}>Sign In</button>
                <button className={mode === 'register' ? 'on' : ''} onClick={() => { setMode('register'); setErr('') }}>Join</button>
              </div>

              <h3 className="auth-title">{mode === 'login' ? 'Welcome Back' : 'Become a Member'}</h3>
              <div className="auth-rule" />
              <p className="auth-sub">{mode === 'login' ? 'Sign in to your Members Club account.' : 'Create your account and unlock member benefits.'}</p>

              {mode === 'register' && (
                <label className="auth-field">
                  <span>Full Name</span>
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoComplete="name" />
                </label>
              )}
              <label className="auth-field">
                <span>Email Address</span>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" autoComplete="email" />
              </label>
              {mode === 'register' && (
                <label className="auth-field">
                  <span>Phone</span>
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 …" autoComplete="tel" />
                </label>
              )}
              <label className="auth-field">
                <span>Password</span>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
              </label>

              {err && <div className="auth-err">{err}</div>}

              <button className="auth-btn" disabled={busy} onClick={submit}>
                {busy ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Join the Club'}
              </button>
              <p className="auth-foot">By continuing you agree to our Terms &amp; Privacy Policy.</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
