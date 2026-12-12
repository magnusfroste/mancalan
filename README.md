# Mancalan

Oware är Ghanas nationalspel: så frön runt brädet, räkna rätt och fånga två eller tre. Lär dig spelet steg för steg, spela mot Kotten eller mot en kompis. Också kalaha. Svenska, för åk 1–9, fungerar offline.

![Mancalan](https://www.skolappar.org/images/35a1e9a63202e474df41034de96818b2.png)

**Spela:** https://mancalan.skolappar.org · **På Skolappar:** [skolappar.org/app/mancalan](https://www.skolappar.org/app/mancalan) · öppen källkod (MIT)

## Läroplanen

Mancalan är gjord efter svensk läroplan (Lgr22) men är ännu inte kopplad till ett visst centralt innehåll på Skolappar.

## Om Skolappar

Mancalan är en av apparna på [Skolappar](https://www.skolappar.org) – enkla pedagogiska appar som föräldrar bygger för att göra lärande tillgängligt för alla barn. Apparna följer svensk läroplan (Lgr22), är gratis att använda och är öppen källkod. Mancalan körs på [Shipholm](https://shipholm.com), som driftar appar på servrar i EU.

## Regler (så som appen spelar dem)

**Oware.** Två rader med sex gropar, fyra frön i varje (48). Du tar alla frön ur en egen grop och sår dem ett
och ett motsols; med tolv eller fler hoppar du över gropen du tog ifrån. Blir det 2 eller 3 frön i gropen där
sista fröet landar hos motståndaren tar du dem, och likadant bakåt så länge groparna på motståndarens sida har
2 eller 3. Att ta alla motståndarens frön är inte tillåtet (då blir det ingen fångst). Har motståndaren inga frön
måste du ge frön om det går; går det inte, eller har 80 drag gått utan fångst, tar var och en fröna på sin sida.
Mer än 24 vinner, 24–24 är oavgjort.

**Kalaha.** Fyra frön per grop, ett förråd till höger om dina gropar. Du sår i ditt förråd men inte i
motståndarens. Sista fröet i förrådet ger ett drag till; sista fröet i en tom egen grop tar det och alla fröna
mittemot. När en sida är tom tar var och en resten på sin sida. Flest frön vinner.

Kotten: alfa-beta-sökning. Snäll: 60 % slumpdrag, annars bästa direkta drag. Klurig: fyra drag framåt. Mästare: åtta.

## Testkrok

```js
__mc.start(lage, niva, variant)   // lage 'lar' | 'kotten' | 'tva', niva 0–2, variant 'oware' | 'kalaha'
__mc.state()                      // gropar, förråd, tur, lagliga drag, slut, vinnare, övningssteg, fel
__mc.drag(i)                      // tryck på grop i (0–5 är spelare 1:s; 6–11 resp. 7–12 är spelare 2:s)
__mc.snabb(true)                  // utan animation
__mc.larNasta()                   // knappen i övningsrutan
__mc.motor                        // nytt, gor, lagliga, kottensDrag – motorn utan gränssnitt
```

## Filerna

- `index.html` — enda sidan (startskärm, spelskärm, kortet "Var kommer spelet ifrån?", slutkortet).
- `app.js` — motor, Kotten, brädet (SVG), övningen "Lär dig" och testkroken.
- `info.js` — seriens fakta för just det här spelet (karta, tidslinje, "Visste du?", ordet, släktträdet).
- `ram.js`, `bas.css` — seriens gemensamma ram (*Världens spel*), samma filer i alla spelen.
- `kotten.js`, `kotten/hej-utan.svg`, `sma-ljud.js`, `Dockerfile`, `deploy/nginx.conf` — som i de andra apparna.
- `larare.html` — lärarsidan: regler, vad eleverna tränar, Lgr22, historien med källor, AI.
- `sw.js`, `manifest.webmanifest`, `icon-180.png`, `icon-512.png`, `delningsbild.png` — offline, hemskärm och delning.

Inga beroenden, inget byggsteg, inga anrop utanför appen när den körs. Inga röstfiler: små ljud kommer från
`sma-ljud.js` (`__sma('plock' | 'plats' | 'stjarna' | 'knapp')`), ingen talsyntes.

## AI

Texten, reglerna och koden skrevs med AI när spelet byggdes och ligger färdiga i appen. Kotten är vanlig
programkod i webbläsaren, inte en AI-tjänst. Inget skickas till någon AI när barnet spelar, inget barns data
lämnar enheten och barnet kan därför aldrig få ett oväntat svar.

## Bygg en egen app

Koppla din AI-agent (Claude, ChatGPT, Cursor med flera) till `https://www.skolappar.org/mcp`. Agenten får byggguiden, färdiga startmallar, maskoten Kotten och kontrollerna, och den skickar in den färdiga appen för granskning.

Appen kan publiceras var som helst med en publik https-adress. [Shipholm](https://shipholm.com) är gjort för det: agenten publicerar i ett steg, varje push till `main` blir en ny version och appen körs i Europa.

## Licens

Koden är öppen källkod under MIT-licensen – se [LICENSE](LICENSE).
