# 🏡 Landställekök (Iteration 2)

Webbaserat single-page matlagningsspel inspirerat av time-management cooking games, satt i en svensk sommarstuga.

## Nytt i denna iteration

- Förbättrad visuell presentation med animerad miljö och tydligare stationstillstånd
- Tre måltider med progression:
  - Frukost (upplåst från start)
  - Lunch (låses upp via poäng/stjärnor)
  - Middag (låses upp via poäng/stjärnor)
- Fler receptpooler med tier-baserad upplåsning per måltid
- Dynamiska svårighetskurvor under varje runda:
  - snabbare tålamodsfall över tid
  - högre brännrisk och kaostryck i senare fas
  - tidigare/lägre logistiskt andrum i svårare pass
- Fortsatt disk- och vattenmekanik, poäng/combo, fail states och tutorial

## Spela lokalt

Alternativ 1 (enklast):
- Öppna `/home/runner/work/gameplay/gameplay/public/index.html` direkt i browsern.

Alternativ 2 (via Node-server):
```bash
npm install
npm start
```
Öppna sedan `http://localhost:3000`.

## Spelloop

1. Välj upplåst måltid i progressionpanelen.
2. Välj order och hämta ingredienser.
3. Laga på korrekt station och rätt värmenivå.
4. Servera rätt rätt till rätt grupp.
5. Hantera smutsig disk och vattennivå.
6. Slutför passet med hög poäng för att få fler stjärnor och låsa upp nästa måltid.
