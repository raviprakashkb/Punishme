import { useState } from 'react'
import * as db from '../storage.js'

export default function Rewards({ state, setState }) {
  const [title, setTitle] = useState('')
  const [cost, setCost] = useState('')

  const add = (e) => {
    e.preventDefault()
    if (!title.trim()) return
    setState(db.addReward(title, cost || 0))
    setTitle('')
    setCost('')
  }

  const available = state.rewards.filter(r => r.status === 'available')
  const postponed = state.rewards.filter(r => r.status === 'postponed')
  const redeemed = state.rewards.filter(r => r.status === 'redeemed')

  return (
    <>
      <form className="add-form" onSubmit={add}>
        <input
          className="input"
          placeholder="New reward…"
          value={title}
          onChange={e => setTitle(e.target.value)}
        />
        <input
          className="input num"
          type="number"
          inputMode="numeric"
          placeholder="cost"
          value={cost}
          onChange={e => setCost(e.target.value)}
        />
        <button className="btn" type="submit">Add</button>
      </form>

      <div className="section-title">
        Available <span className="count">{available.length}</span>
      </div>
      {available.length === 0 && <div className="empty">No rewards yet.</div>}
      {available.map(r => {
        const affordable = state.points >= r.cost
        return (
          <div className="card" key={r.id}>
            <div className="card-main">
              <div className="card-title">{r.title}</div>
              <div className="card-sub">
                {r.cost} pts {!affordable && <span className="badge red">need {r.cost - state.points} more</span>}
              </div>
            </div>
            <div className="btn-row">
              <button
                className="btn green sm"
                disabled={!affordable}
                onClick={() => setState(db.redeemReward(r.id))}
              >
                Redeem
              </button>
              <button className="btn amber sm" onClick={() => setState(db.postponeReward(r.id))}>Postpone</button>
              <button className="btn ghost icon" onClick={() => setState(db.deleteReward(r.id))} aria-label="Delete">🗑</button>
            </div>
          </div>
        )
      })}

      {postponed.length > 0 && (
        <>
          <div className="section-title">
            Postponed <span className="count">{postponed.length}</span>
          </div>
          {postponed.map(r => (
            <div className="card" key={r.id}>
              <div className="card-main">
                <div className="card-title">{r.title}</div>
                <div className="card-sub">{r.cost} pts · <span className="badge amber">on hold</span></div>
              </div>
              <div className="btn-row">
                <button className="btn amber sm" onClick={() => setState(db.restoreReward(r.id))}>Restore</button>
                <button className="btn ghost icon" onClick={() => setState(db.deleteReward(r.id))} aria-label="Delete">🗑</button>
              </div>
            </div>
          ))}
        </>
      )}

      {redeemed.length > 0 && (
        <>
          <div className="section-title">
            Redeemed <span className="count">{redeemed.length}</span>
          </div>
          {redeemed.map(r => (
            <div className="card done" key={r.id}>
              <div className="card-main">
                <div className="card-title strike">{r.title}</div>
                <div className="card-sub">{r.cost} pts spent</div>
              </div>
              <button className="btn ghost icon" onClick={() => setState(db.deleteReward(r.id))} aria-label="Delete">🗑</button>
            </div>
          ))}
        </>
      )}
    </>
  )
}
