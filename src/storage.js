// Data layer for Punishment Tracker.
// Single source of truth, persisted to localStorage.
// Structured so it can later be swapped for IndexedDB or extended with
// export/import without touching the UI.

const KEY = 'punishment-tracker:v1'

const DEFAULT_STATE = {
  kidName: 'My Kid',
  points: 0,
  chores: [],        // { id, title, points, status: 'pending'|'done', updatedAt }
  rewards: [],       // { id, title, cost, status: 'available'|'redeemed'|'postponed', updatedAt }
  punishments: [],   // { id, title, pointPenalty, endsAt(null=indefinite), status: 'active'|'cleared', createdAt }
  history: []        // { id, type, text, at }
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}

function read() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return structuredClone(DEFAULT_STATE)
    return { ...structuredClone(DEFAULT_STATE), ...JSON.parse(raw) }
  } catch {
    return structuredClone(DEFAULT_STATE)
  }
}

function write(state) {
  localStorage.setItem(KEY, JSON.stringify(state))
  return state
}

function log(state, type, text) {
  state.history.unshift({ id: uid(), type, text, at: Date.now() })
  state.history = state.history.slice(0, 200)
}

// ---- Public API ----------------------------------------------------------

export function getState() {
  return read()
}

export function setKidName(name) {
  const s = read()
  s.kidName = name.trim() || 'My Kid'
  return write(s)
}

// Chores -------------------------------------------------------------------
export function addChore(title, points) {
  const s = read()
  s.chores.unshift({
    id: uid(), title: title.trim(), points: Number(points) || 0,
    status: 'pending', updatedAt: Date.now()
  })
  return write(s)
}

export function completeChore(id) {
  const s = read()
  const c = s.chores.find(c => c.id === id)
  if (c && c.status === 'pending') {
    c.status = 'done'
    c.updatedAt = Date.now()
    s.points += c.points
    log(s, 'chore', `Completed "${c.title}" (+${c.points} pts)`)
  }
  return write(s)
}

export function reopenChore(id) {
  const s = read()
  const c = s.chores.find(c => c.id === id)
  if (c && c.status === 'done') {
    c.status = 'pending'
    c.updatedAt = Date.now()
    s.points -= c.points
    log(s, 'chore', `Reopened "${c.title}" (-${c.points} pts)`)
  }
  return write(s)
}

export function deleteChore(id) {
  const s = read()
  s.chores = s.chores.filter(c => c.id !== id)
  return write(s)
}

// Rewards ------------------------------------------------------------------
export function addReward(title, cost) {
  const s = read()
  s.rewards.unshift({
    id: uid(), title: title.trim(), cost: Number(cost) || 0,
    status: 'available', updatedAt: Date.now()
  })
  return write(s)
}

export function redeemReward(id) {
  const s = read()
  const r = s.rewards.find(r => r.id === id)
  if (r && r.status !== 'redeemed') {
    if (s.points < r.cost) return write(s) // not enough points; no-op
    r.status = 'redeemed'
    r.updatedAt = Date.now()
    s.points -= r.cost
    log(s, 'reward', `Redeemed "${r.title}" (-${r.cost} pts)`)
  }
  return write(s)
}

export function postponeReward(id) {
  const s = read()
  const r = s.rewards.find(r => r.id === id)
  if (r && r.status === 'available') {
    r.status = 'postponed'
    r.updatedAt = Date.now()
    log(s, 'reward', `Postponed "${r.title}"`)
  }
  return write(s)
}

export function restoreReward(id) {
  const s = read()
  const r = s.rewards.find(r => r.id === id)
  if (r && r.status !== 'available') {
    r.status = 'available'
    r.updatedAt = Date.now()
    log(s, 'reward', `Restored "${r.title}"`)
  }
  return write(s)
}

export function deleteReward(id) {
  const s = read()
  s.rewards = s.rewards.filter(r => r.id !== id)
  return write(s)
}

// Punishments --------------------------------------------------------------
export function addPunishment(title, pointPenalty, durationHours) {
  const s = read()
  const penalty = Number(pointPenalty) || 0
  const hrs = Number(durationHours) || 0
  s.punishments.unshift({
    id: uid(),
    title: title.trim(),
    pointPenalty: penalty,
    endsAt: hrs > 0 ? Date.now() + hrs * 3600 * 1000 : null,
    status: 'active',
    createdAt: Date.now()
  })
  if (penalty > 0) s.points -= penalty
  log(s, 'punishment', `Applied "${title}"${penalty ? ` (-${penalty} pts)` : ''}`)
  return write(s)
}

export function clearPunishment(id) {
  const s = read()
  const p = s.punishments.find(p => p.id === id)
  if (p && p.status === 'active') {
    p.status = 'cleared'
    log(s, 'punishment', `Cleared "${p.title}"`)
  }
  return write(s)
}

export function deletePunishment(id) {
  const s = read()
  s.punishments = s.punishments.filter(p => p.id !== id)
  return write(s)
}

// Returns true if a timed punishment has run out (still marked active).
export function isExpired(p) {
  return p.endsAt != null && Date.now() >= p.endsAt
}
