# ☕ Coffee Bean Collector

A café arcade game for a display screen + QR-code phone controller.

## How it works

- **Display screen** – open `http://<server-ip>:3000` (no query params). Shows the game board and a live QR code each round.
- **Player** – scans the QR code with their phone → enters name → taps **Start** → uses the D-pad to collect beans.

## Scoring

| Item | Points |
|------|--------|
| Regular bean | 1 pt |
| Golden bean | 5 pts |
| ⭐ Star power-up | ×2 multiplier for 10 seconds |

## Setup

```bash
npm install
npm start
```

Then open `http://localhost:3000` on the display and scan the QR code on your phone.

## Requirements

- Node.js 18+
