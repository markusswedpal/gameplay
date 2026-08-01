# 🏡 Landställekök (MVP)

Webbaserat single-page matlagningsspel inspirerat av time-management cooking games, satt i en svensk sommarstuga.

## MVP-innehåll

- 1 spelbar karta
- 1 spelbar måltid (frukost)
- 3 recept för barn
- 3 recept för vegetarianer
- 3 recept för köttätare
- Två gasplattor med låg/mellan/hög värme
- Kolgrill med separat timing
- Beställningar med tålamodsmätare
- Begränsade resurser: vatten, ren disk, smutsig disk
- Poäng + combo + kaosnivå
- Enkel tutorial overlay
- Enkla ljud via WebAudio (sizzle/disk/servering/fail)

## Spela lokalt

Alternativ 1 (enklast):
- Öppna `/home/runner/work/gameplay/gameplay/public/index.html` direkt i browsern.

Alternativ 2 (via Node-server):
```bash
npm install
npm start
```
Öppna sedan `http://localhost:3000`.

## Mål i rundan

- Servera rätt maträtt till rätt grupp innan tålamod tar slut.
- Hantera disk och vatten så att köket inte korkar igen.
- Undvik att kaosnivån når max.
