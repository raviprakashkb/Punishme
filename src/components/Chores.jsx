import { useState } from 'react'
import * as db from '../storage.js'

export default function Chores({ state, setState }) {
  const [title, setTitle] = useState('')
  const [points, setPoints] = useState('')

  const add = (e) => {
    e.preventDefault()
    if (!title.trim()) return
    setState(db.addChore(title, points || 0))
    setTitle('')
    setPoints('')
  }

  const pending = state.chores.filter(c => c.status === 'pending')
  const done = state.chores.filter(c => c.status === 'done')

  return (
    <>
      <form className="add-form" onSubmit={add}>
        <input
          className="input"
          placeholder="New chore…"
          value={title}
          onChange={e => setTitle(e.target.value)}
        />
        <input
          className="input num"
          type="number"
          inputMode="numeric"
          placeholder="pts"
          value={points}
          onChange={e => setPoints(e.target.value)}
        />
        <button className="btn" type="submit">Add</button>
      </form>

      <div className="section-title">
        To Do <span className="count">{pending.length}</span>
      </div>
      {pending.length === 0 && <div className="empty">No chores to do.</div>}
      {pending.map(c => (
        <div className="card" key={c.id}>
          <div className="card-main">
            <div className="card-title">{c.title}</div>
            <div className="card-sub">+{c.points} pts</div>
          </div>
          <div className="btn-row">
            <button className="btn green sm" onClick={() => setState(db.completeChore(c.id))}>Done</button>
            <button className="btn ghost icon" onClick={() => setState(db.deleteChore(c.id))} aria-label="Delete">🗑</button>
          </div>
        </div>
      ))}

      {done.length > 0 && (
        <>
          <div className="section-title">
            Completed <span className="count">{done.length}</span>
          </div>
          {done.map(c => (
            <div className="card done" key={c.id}>
              <div className="card-main">
                <div className="card-title strike">{c.title}</div>
                <div className="card-sub">+{c.points} pts earned</div>
              </div>
              <div className="btn-row">
                <button className="btn ghost sm" onClick={() => setState(db.reopenChore(c.id))}>Undo</button>
                <button className="btn ghost icon" onClick={() => setState(db.deleteChore(c.id))} aria-label="Delete">🗑</button>
              </div>
            </div>
          ))}
        </>
      )}
    </>
  )
}
