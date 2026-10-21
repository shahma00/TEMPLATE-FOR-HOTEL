import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  getRooms, saveRooms, upsertRoom, deleteRoom,
  getBookings, adminLogin, isAdmin, adminLogout,
  RoomType, BookingRecord,
} from '../lib/booking'
import { SITE } from '../site.config'

/* ───────────────────────── Admin dashboard ─────────────────────────
   A self-contained management console: room inventory, live bookings,
   and availability overview. Owner credential is configured in
   src/site.config.ts (SITE.admin) — swap for a real backend role in
   production. */

const emptyRoom = (): RoomType => ({
  id: 'room_' + Math.random().toString(36).slice(2, 7),
  name: '', price: 0, guests: 2, size: '0 sq.ft', desc: '',
  features: [], image: '/optimized/rooms/deluxe-opt.webp', active: true, totalUnits: 1,
})

export default function Admin({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [authed, setAuthed] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [tab, setTab] = useState<'rooms' | 'bookings'>('rooms')
  const [rooms, setRooms] = useState<RoomType[]>([])
  const [bookings, setBookings] = useState<BookingRecord[]>([])
  const [editing, setEditing] = useState<RoomType | null>(null)

  useEffect(() => {
    if (open) {
      setAuthed(isAdmin())
      setEmail(''); setPassword(''); setErr('')
    }
  }, [open])

  useEffect(() => {
    if (authed) {
      setRooms(getRooms())
      setBookings(getBookings())
    }
  }, [authed])

  const stats = useMemo(() => {
    const active = rooms.filter((r) => r.active).length
    const units = rooms.filter((r) => r.active).reduce((s, r) => s + r.totalUnits, 0)
    const revenue = bookings.reduce((s, b) => s + b.amount, 0)
    return { active, units, bookings: bookings.length, revenue }
  }, [rooms, bookings])

  const login = async () => {
    setErr('')
    const ok = await adminLogin(email, password)
    if (ok) { setAuthed(true); setErr('') }
    else setErr('Invalid admin credentials.')
  }

  const saveRoom = () => {
    if (!editing || !editing.name.trim()) return
    upsertRoom(editing)
    setRooms(getRooms())
    setEditing(null)
  }

  const remove = (id: string) => {
    if (confirm('Delete this room type?')) { deleteRoom(id); setRooms(getRooms()) }
  }

  const toggleActive = (r: RoomType) => {
    const next = { ...r, active: !r.active }
    upsertRoom(next); setRooms(getRooms())
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="portal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            className="portal-modal admin-modal"
            role="dialog" aria-modal="true" aria-label="Admin dashboard"
            initial={{ opacity: 0, y: 30, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <button className="auth-x" onClick={onClose} aria-label="Close">×</button>

            {!authed ? (
              <div className="admin-login">
                <span className="auth-eyebrow">{SITE.brand.name}</span>
                <h3 className="auth-title">Admin Console</h3>
                <div className="auth-rule" />
                <label className="auth-field"><span>Admin Email</span>
                  <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder={SITE.admin.email} autoComplete="username" />
                </label>
                <label className="auth-field"><span>Password</span>
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete="current-password" onKeyDown={(e) => e.key === 'Enter' && login()} />
                </label>
                {err && <p className="auth-err">{err}</p>}
                <button className="btn btn-solid" style={{ width: '100%', marginTop: '0.5rem' }} onClick={login}>Sign In</button>
                <p className="admin-hint">Demo: {SITE.admin.email} / set-your-password</p>
              </div>
            ) : (
              <div className="admin-body">
                <div className="admin-head">
                  <div>
                    <h3 className="auth-title">Dashboard</h3>
                    <span className="admin-sub">Management console</span>
                  </div>
                  <button className="admin-link" onClick={() => { adminLogout(); setAuthed(false) }}>Log out</button>
                </div>

                <div className="admin-stats">
                  <Stat label="Active Rooms" value={stats.active} />
                  <Stat label="Total Units" value={stats.units} />
                  <Stat label="Bookings" value={stats.bookings} />
                  <Stat label="Revenue" value={'₹' + stats.revenue.toLocaleString('en-IN')} />
                </div>

                <div className="admin-tabs">
                  <button className={tab === 'rooms' ? 'on' : ''} onClick={() => setTab('rooms')}>Room Inventory</button>
                  <button className={tab === 'bookings' ? 'on' : ''} onClick={() => setTab('bookings')}>Bookings</button>
                </div>

                {tab === 'rooms' && (
                  <div className="admin-list">
                    <button className="btn btn-solid admin-add" onClick={() => setEditing(emptyRoom())}>+ Add Room</button>
                    {rooms.map((r) => (
                      <div className="admin-row" key={r.id}>
                        <img src={r.image} alt="" className="admin-thumb" />
                        <div className="admin-row-main">
                          <div className="admin-row-top">
                            <strong>{r.name}</strong>
                            <span className="admin-price">₹{r.price.toLocaleString('en-IN')}/night</span>
                          </div>
                          <span className="admin-meta">{r.size} · {r.guests} guests · {r.totalUnits} units</span>
                        </div>
                        <div className="admin-row-actions">
                          <button className="admin-toggle" data-on={r.active} onClick={() => toggleActive(r)}>{r.active ? 'Live' : 'Off'}</button>
                          <button className="admin-mini" onClick={() => setEditing({ ...r })}>Edit</button>
                          <button className="admin-mini danger" onClick={() => remove(r.id)}>Del</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {tab === 'bookings' && (
                  <div className="admin-list">
                    {bookings.length === 0 && <p className="admin-empty">No bookings yet. Completed reservations will appear here.</p>}
                    {bookings.map((b) => (
                      <div className="admin-row" key={b.id}>
                        <div className="admin-row-main">
                          <div className="admin-row-top">
                            <strong>{b.name}</strong>
                            <span className="admin-price">₹{b.amount.toLocaleString('en-IN')}</span>
                          </div>
                          <span className="admin-meta">{b.roomName} · {b.checkIn} → {b.checkOut} · {b.guests} guests</span>
                          <span className="admin-meta">{b.email} · {b.phone} · {b.paymentId}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </motion.div>

          <AnimatePresence>
            {editing && (
              <motion.div className="portal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setEditing(null)}>
                <motion.div className="portal-modal admin-editor" role="dialog" aria-modal="true" aria-label="Edit room"
                  initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
                  onClick={(e) => e.stopPropagation()}>
                  <button className="auth-x" onClick={() => setEditing(null)} aria-label="Close">×</button>
                  <h3 className="auth-title">Room Details</h3>
                  <div className="auth-rule" />
                  <div className="admin-grid">
                    <label className="auth-field"><span>Name</span><input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></label>
                    <label className="auth-field"><span>Price (₹/night)</span><input type="number" value={editing.price} onChange={(e) => setEditing({ ...editing, price: +e.target.value })} /></label>
                    <label className="auth-field"><span>Guests</span><input type="number" value={editing.guests} onChange={(e) => setEditing({ ...editing, guests: +e.target.value })} /></label>
                    <label className="auth-field"><span>Size</span><input value={editing.size} onChange={(e) => setEditing({ ...editing, size: e.target.value })} placeholder="240 sq.ft" /></label>
                    <label className="auth-field"><span>Units</span><input type="number" value={editing.totalUnits} onChange={(e) => setEditing({ ...editing, totalUnits: +e.target.value })} /></label>
                    <label className="auth-field"><span>Image path</span><input value={editing.image} onChange={(e) => setEditing({ ...editing, image: e.target.value })} /></label>
                  </div>
                  <label className="auth-field"><span>Description</span><textarea value={editing.desc} onChange={(e) => setEditing({ ...editing, desc: e.target.value })} rows={3} /></label>
                  <label className="auth-field"><span>Features (comma separated)</span><input value={editing.features.join(', ')} onChange={(e) => setEditing({ ...editing, features: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })} /></label>
                  <div className="admin-editor-actions">
                    <button className="btn" onClick={() => setEditing(null)}>Cancel</button>
                    <button className="btn btn-solid" onClick={saveRoom}>Save Room</button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="admin-stat">
      <span className="admin-stat-value">{value}</span>
      <span className="admin-stat-label">{label}</span>
    </div>
  )
}
