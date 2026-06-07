import * as db from '../storage.js'
import { timeLeft, timeAgo } from '../helpers.js'

export default function Home({ state, setState, goto }) {
  const pendingChores = state.chores.filter(c => c.status === 'pending')
  const postponed = state.rewards.filter(r => r.status === 'postponed')
  const active = state.punishments.filter(p => p.status === 'active')

  return (
    <>
      {/* Pending chores */}
      <div className="section-title">
        Pending Chores <span className="count">{pendingChores.length}</span>
      </div>
      {pendingChores.length === 0 && (
        <div className="empty">Nothing pending — all done! 🎉</div>
      )}
      {pendingChores.slice(0, 5).map(c => (
        <div className="card" key={c.id}>
          <div className="card-main">
            <div className="card-title">{c.title}</div>
            <div className="card-sub">+{c.points} pts</div>
          </div>
          <button className="btn green sm" onClick={() => setState(db.completeChore(c.id))}>
            Done
          </button>
        </div>
      ))}
      {pendingChores.length > 5 && (
        <button className="btn ghost sm" onClick={() => goto('chores')}>
          View all {pendingChores.length} chores →
        </button>
      )}

      {/* Postponed rewards */}
      <div className="section-title">
        Postponed Rewards <span className="count">{postponed.length}</span>
      </div>
      {postponed.length === 0 && <div className="empty">No rewards on hold.</div>}
      {postponed.map(r => (
        <div className="card" key={r.id}>
          <div className="card-main">
            <div className="card-title">{r.title}</div>
            <div className="card-sub">{r.cost} pts · on hold</div>
          </div>
          <button className="btn amber sm" onClick={() => setState(db.restoreReward(r.id))}>
            Restore
          </button>
        </div>
      ))}

      {/* Active punishments */}
      <div className="section-title">
        Active Punishments <span className="count">{active.length}</span>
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
                <span className={expired ? 'badge red' : ''}>{timeLeft(p.endsAt)}</span>
              </div>
            </div>
            <button className="btn green sm" onClick={() => setState(db.clearPunishment(p.id))}>
              Clear
            </button>
          </div>
        )
      })}

      {/* Recent activity */}
      {state.history.length > 0 && (
        <>
          <div className="section-title">Recent Activity</div>
          {state.history.slice(0, 6).map(h => (
            <div className="history-item" key={h.id}>
              {h.text}
              <div className="when">{timeAgo(h.at)}</div>
            </div>
          ))}
        </>
      )}
    </>
  )
}
