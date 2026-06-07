import { useState } from 'react'
import * as db from '../storage.js'
import { timeLeft } from '../helpers.js'

export default function Punishments({ state, setState }) {
  const [title, setTitle] = useState('')
  const [penalty, setPenalty] = useState('')
  const [hours, setHours] = useState('')

  const add = (e) => {
    e.preventDefault()
    if (!title.trim()) return
    setState(db.addPunishment(title, penalty || 0, hours || 0))
    setTitle('')
    setPenalty('')
    setHours('')
  }

  const active = state.punishments.filter(p => p.status === 'active')
  const cleared = state.punishments.filter(p => p.status === 'cleared')

  return (
    <>
      <form className="add-form" onSubmit={add}>
        <input
          className="input"
          placeholder="What happened…"
          value={title}
          onChange={e => setTitle(e.target.value)}
        />
        <input
          className="input num"
          type="number"
          inputMode="numeric"
          placeholder="−pts"
          value={penalty}
          onChange={e => setPenalty(e.target.value)}
        />
        <input
          className="input num"
          type="number"
          inputMode="numeric"
          placeholder="hrs"
          value={hours}
          onChange={e => setHours(e.target.value)}
        />
        <button className="btn red" type="submit">Apply</button>
      </form>
      <div className="card-sub" style={{ margin: '0 4px 8px' }}>
        Point penalty and duration are both optional. Leave hours blank for an open-ended punishment.
      </div>

      <div className="section-title">
        Active <span className="count">{active.length}</span>
      </div>
      {active.length === 0 && <div className="empty">No active punishments.</div>}
      {active.map(p => {
        const expired = db.isExpired(p)
        return (
          <div className="card" key={p.id}>
            <div className="card-main">
              <div className="card-title">{p.title}</div>
              <div className="card-sub">
                {p.pointPenalty > 0 && <>−{p.pointPenalty} pts · </>}
                <span className={expired ? 'badge red' : 'badge indigo'}>{timeLeft(p.endsAt)}</span>
              </div>
            </div>
            <div className="btn-row">
              <button className="btn green sm" onClick={() => setState(db.clearPunishment(p.id))}>Clear</button>
              <button className="btn ghost icon" onClick={() => setState(db.deletePunishment(p.id))} aria-label="Delete">🗑</button>
            </div>
          </div>
        )
      })}

      {cleared.length > 0 && (
        <>
          <div className="section-title">
            Cleared <span className="count">{cleared.length}</span>
          </div>
          {cleared.map(p => (
            <div className="card done" key={p.id}>
              <div className="card-main">
                <div className="card-title strike">{p.title}</div>
                <div className="card-sub">{p.pointPenalty > 0 ? `−${p.pointPenalty} pts` : 'no penalty'}</div>
              </div>
              <button className="btn ghost icon" onClick={() => setState(db.deletePunishment(p.id))} aria-label="Delete">🗑</button>
            </div>
          ))}
        </>
      )}
    </>
  )
}
