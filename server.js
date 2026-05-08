'use strict'

const express = require('express')
const { WebSocketServer } = require('ws')
const http = require('http')
const path = require('path')
const os   = require('os')

// ── Config ──────────────────────────────────────────────────────────────────
const PORT         = process.env.PORT || 3000
const GRID_W       = 22
const GRID_H       = 13
const BEANS_MAX    = 10
const GAME_SECS    = 60
const COUNTDOWN    = 3
const RESULTS_SECS = 8
const STAR_SECS    = 10
const MOVE_MS      = 110   // server-side move throttle (ms)

// ── Helpers ──────────────────────────────────────────────────────────────────
const rand = n => Math.floor(Math.random() * n)

function localIP () {
  for (const nets of Object.values(os.networkInterfaces()))
    for (const n of nets)
      if (n.family === 'IPv4' && !n.internal) return n.address
  return 'localhost'
}

function code6 () {
  const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from({ length: 6 }, () => a[rand(a.length)]).join('')
}

function spawnBean (s) {
  const taken = new Set(s.beans.map(b => `${b.x}|${b.y}`))
  taken.add(`${s.player.x}|${s.player.y}`)
  let x, y, tries = 0
  do { x = rand(GRID_W); y = rand(GRID_H) } while (taken.has(`${x}|${y}`) && ++tries < 500)
  const r = Math.random()
  s.beans.push({ x, y, type: r < 0.07 ? 'star' : r < 0.23 ? 'golden' : 'regular' })
}

// ── Session ──────────────────────────────────────────────────────────────────
let session = null

function newSession (keepDisplay = null) {
  if (session?.timer) clearInterval(session.timer)
  session = {
    code:       code6(),
    phase:      'waiting',
    player:     { name: '', x: Math.floor(GRID_W / 2), y: Math.floor(GRID_H / 2) },
    beans:      [],
    score:      0,
    multiplier: 1,
    multEnd:    0,
    timeLeft:   GAME_SECS,
    countdown:  COUNTDOWN,
    display:    keepDisplay,
    controller: null,
    timer:      null,
    lastMove:   0,
  }
  for (let i = 0; i < BEANS_MAX; i++) spawnBean(session)
}

function stateMsg (s) {
  return {
    type:       'state',
    code:       s.code,
    phase:      s.phase,
    player:     { ...s.player },
    beans:      s.beans.map(b => ({ ...b })),
    score:      s.score,
    multiplier: s.multiplier,
    multActive: s.multiplier > 1 && Date.now() < s.multEnd,
    multLeft:   s.multiplier > 1 ? Math.max(0, Math.ceil((s.multEnd - Date.now()) / 1000)) : 0,
    timeLeft:   s.timeLeft,
    countdown:  s.countdown,
    gridW:      GRID_W,
    gridH:      GRID_H,
    publicUrl:  `http://${localIP()}:${PORT}`,
  }
}

function broadcast (s, msg) {
  const raw = JSON.stringify(msg)
  if (s.display    ?.readyState === 1) s.display.send(raw)
  if (s.controller ?.readyState === 1) s.controller.send(raw)
}

function startCountdown (s) {
  s.phase = 'countdown'
  s.countdown = COUNTDOWN
  broadcast(s, stateMsg(s))
  const tick = setInterval(() => {
    s.countdown--
    if (s.countdown <= 0) { clearInterval(tick); startGame(s) }
    else broadcast(s, stateMsg(s))
  }, 1000)
}

function startGame (s) {
  s.phase    = 'playing'
  s.timeLeft = GAME_SECS
  broadcast(s, stateMsg(s))
  s.timer = setInterval(() => {
    if (s.multiplier > 1 && Date.now() >= s.multEnd) s.multiplier = 1
    s.timeLeft--
    if (s.timeLeft <= 0) {
      clearInterval(s.timer)
      s.phase = 'results'
      broadcast(s, stateMsg(s))
      setTimeout(() => {
        newSession(s.display)
        broadcast(session, stateMsg(session))
      }, RESULTS_SECS * 1000)
    } else {
      broadcast(s, stateMsg(s))
    }
  }, 1000)
}

function handleMove (s, dir) {
  if (s.phase !== 'playing') return
  const now = Date.now()
  if (now - s.lastMove < MOVE_MS) return
  s.lastMove = now
  const p = s.player
  if (dir === 'up')    p.y = Math.max(0, p.y - 1)
  if (dir === 'down')  p.y = Math.min(GRID_H - 1, p.y + 1)
  if (dir === 'left')  p.x = Math.max(0, p.x - 1)
  if (dir === 'right') p.x = Math.min(GRID_W - 1, p.x + 1)
  const bi = s.beans.findIndex(b => b.x === p.x && b.y === p.y)
  if (bi !== -1) {
    const [bean] = s.beans.splice(bi, 1)
    if (bean.type === 'star') {
      s.multiplier = 2
      s.multEnd    = Date.now() + STAR_SECS * 1000
    } else {
      s.score += (bean.type === 'golden' ? 5 : 1) * s.multiplier
    }
    spawnBean(s)
  }
  broadcast(s, stateMsg(s))
}

// ── WebSocket ────────────────────────────────────────────────────────────────
const app    = express()
const server = http.createServer(app)
const wss    = new WebSocketServer({ server })

wss.on('connection', (ws, req) => {
  const p    = new URL(req.url, 'http://x').searchParams
  const role = p.get('role')
  const code = p.get('code')

  if (role === 'display') {
    session.display = ws
    ws.send(JSON.stringify(stateMsg(session)))
    ws.on('close', () => { if (session?.display === ws) session.display = null })

  } else if (role === 'controller') {
    if (!session || code !== session.code) {
      ws.send(JSON.stringify({ type: 'error', message: 'invalid_code' }))
      ws.close(); return
    }
    if (session.controller?.readyState === 1) {
      ws.send(JSON.stringify({ type: 'error', message: 'session_full' }))
      ws.close(); return
    }
    session.controller = ws
    ws.send(JSON.stringify(stateMsg(session)))

    ws.on('message', raw => {
      try {
        const msg = JSON.parse(raw.toString())
        if (msg.type === 'start' && session.phase === 'waiting') {
          session.player.name = (msg.name || '').slice(0, 20).trim() || 'Player'
          startCountdown(session)
        } else if (msg.type === 'move') {
          handleMove(session, msg.dir)
        }
      } catch (_) {}
    })
    ws.on('close', () => { if (session?.controller === ws) session.controller = null })

  } else {
    ws.close()
  }
})

app.use(express.static(path.join(__dirname, 'public')))

server.listen(PORT, () => {
  newSession()
  console.log(`\n☕  Gameplay  →  http://localhost:${PORT}`)
  console.log(`📡  Network   →  http://${localIP()}:${PORT}\n`)
})
