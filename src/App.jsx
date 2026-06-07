import { useState, useEffect, useCallback } from 'react'
import * as db from './storage.js'
import Home from './components/Home.jsx'
import Chores from './components/Chores.jsx'
import Rewards from './components/Rewards.jsx'
import Punishments from './components/Punishments.jsx'

const TABS = [
  { id: 'home', label: 'Home', icon: '🏠' },
  { id: 'chores', label: 'Chores', icon: '✅' },
  { id: 'rewards', label: 'Rewards', icon: '🎁' },
  { id: 'punishments', label: 'Punish', icon: '⚠️' }
]

export default function App() {
  const [state, setState] = useState(db.getState)
  const [tab, setTab] = useState('home')

  // refresh helper passed to children; every db call returns new state
  const refresh = useCallback(() => setState(db.getState()), [])

  // tick every 30s so countdowns / "time up" badges update
  useEffect(() => {
    const t = setInterval(() => setState(db.getState()), 30000)
    return () => clearInterval(t)
  }, [])

  const onKidName = (e) => setState(db.setKidName(e.target.value))

  const props = { state, setState, refresh }

  return (
    <div className="app">
      <header className="header">
        <h1>Punishment Tracker</h1>
        <input
          className="kid-name"
          value={state.kidName}
          onChange={onKidName}
          aria-label="Kid name"
        />
        <div className="points-pill">
          <span className="num">{state.points}</span>
          <span className="lbl">points</span>
        </div>
      </header>

      <main className="content">
        {tab === 'home' && <Home {...props} goto={setTab} />}
        {tab === 'chores' && <Chores {...props} />}
        {tab === 'rewards' && <Rewards {...props} />}
        {tab === 'punishments' && <Punishments {...props} />}
      </main>

      <nav className="nav">
        {TABS.map(t => (
          <button
            key={t.id}
            className={tab === t.id ? 'active' : ''}
            onClick={() => setTab(t.id)}
          >
            <span className="ico">{t.icon}</span>
            {t.label}
          </button>
        ))}
      </nav>
    </div>
  )
}
