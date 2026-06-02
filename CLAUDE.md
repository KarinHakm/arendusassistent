# CLAUDE.md — AI arendusassistendi reeglid

Selles failis on projektipõhised juhised Claude Code'ile. Loe see fail enne iga muudatuse tegemist läbi.

---

## 1. Projekti ülevaade

**TAK25 — arendusassistent:** TypeScript projekt, mis on praegu initialiseerimisel.

Praegune struktuur:
```
src/
  index.ts          ← peamine lähtefail (eksporteerib funktsioonid)
  index.test.ts     ← testid (Vitest)
dist/               ← kompileeritud väljund (genereeritud, ära committa)
.github/
  workflows/ci.yml          ← CI pipeline
  pull_request_template.md  ← PR mall
```

Kasutab: **TypeScript 5** (strict), **Vitest 4** (testid), **tsc** (build).

Praegu puudub: frontend/backend jaotus, andmebaas, autentimine, ESLint. Need lisatakse arenduse käigus.

---

## 2. Arenduskäsud

Ainult need käsud on praegu `package.json`-is defineeritud:

```bash
npm install       # paigalda sõltuvused (esimene kord ja pärast package.json muutmist)
npm test          # vitest run — käivitab kõik *.test.ts failid
npm run typecheck # tsc --noEmit — TypeScript tüübikontroll, ei emiteeri faile
npm run build     # tsc — kompileerib src/ → dist/
npm audit         # kontrollib teadaolevaid haavatavusi sõltuvustes
```

`lint` skripti praegu ei ole — ESLint lisatakse eraldi muudatusena koos `eslint.config.js`-iga.

---

## 3. Koodistiil ja kokkulepped

- Kasuta **TypeScript strict mode** — `tsconfig.json` on `"strict": true`.
- Ära kasuta `any` tüüpi. Kui välise teegi tõttu vältimatu, lisa kommentaar miks.
- Hoia funktsioonid lühikesed — eelistatult alla 40 rea.
- Ära loo duplikaat-loogikat: otsi enne, kas sarnane funktsioon juba eksisteerib `src/`-is.
- Kasuta `async/await`, mitte `.then()` aheldamist.
- Kommenteeri ainult **miks** — mitte mis kood teeb.

---

## 4. Testimise reeglid

Test runner: **Vitest** (`npm test` = `vitest run`).

- Iga **uus funktsionaalsus** vajab vähemalt ühte testi.
- Iga **bug fix** peab sisaldama **regressioonitesti**, mis:
  1. ebaõnnestub enne parandust,
  2. läbib pärast parandust.
- Ära kustuta olemasolevaid teste ilma selgituseta commit-sõnumis.
- Enne töö lõpetatuks märkimist käivita `npm test` — kõik peavad läbima.
- Testi nimede formaat: `should <do something> when <condition>`.

---

## 5. Git töövoog ja main haru kaitsmine

- **Ära committa otse `main` harusse.** Mitte kunagi.
- Iga muudatuse jaoks kasuta feature branch'i:
  ```
  feat/lühike-kirjeldus
  fix/lühike-kirjeldus
  chore/lühike-kirjeldus
  ```
- Üks PR = üks loogiline muudatus. Hoia PR-id väikesed.
- Commit-sõnumid Conventional Commits formaadis:
  ```
  feat(src): add validation to greet function
  fix(index): handle null name input
  ```
- Ära märgi tööd lõpetatuks, kui testid, tüübikontroll või build ebaõnnestuvad.
- Kirjuta iga PR-i kokkuvõttesse, milliseid faile muudeti ja miks.

**Tehniline kaitse (seadistada GitHubis):**
- Branch protection `main` harule — require PR before merging
- Required status checks: `quality` CI job
- Vähemalt 1 code review enne merge'i

---

## 6. Muudatuste ulatuse piiramine

- Muuda ainult faile, mis on **otseselt seotud** ülesandega.
- Ära refaktoreeri mitteseotud koodi sama PR-i käigus.
- Ära nimeta ümber eksporditud funktsioone ilma selge põhjuseta — see rikub importijad.
- Kui muudatus puudutab **rohkem kui 5 faili**, selgita esmalt miks ja küsi kinnitust.
- Ära muuda `package.json` skripte ega `tsconfig.json` seadeid ilma selge põhjuseta.

---

## 7. Turvalisuse reeglid

- **Ära lisa koodi sisse saladusi** — API võtmeid, tokene, paroole.
- Saladused käivad `.env` failidesse; veendu, et `.gitignore` katab `.env*`.
- `dist/` ja `node_modules/` ei tohi gitti jõuda — `.gitignore` katab need.
- Ära logi kasutaja isikuandmeid (kui tulevikus lisandub kasutajate haldus).

---

## 8. Sõltuvuste lisamise reeglid

- Ära lisa uusi `dependencies` (toodangusõltuvusi) ilma põhjenduseta.
- Enne paketi lisamist kontrolli, kas sama funktsioon on juba projektis olemas.
- Kontrolli, et paketi viimane versioon on aktiivses hoolduses.
- Pärast `npm install` käivita `npm audit` — kriitilisi haavatavusi ei tohi jääda.
- Praegused devDependencies: `typescript@^5`, `vitest@^4`.

---

## 9. Enne töö lõpetamist — kontrollnimekiri

- [ ] Vaatasin läbi kõik muudetud failid
- [ ] `npm test` — kõik testid läbivad
- [ ] `npm run typecheck` — 0 viga
- [ ] `npm run build` — kompileerus veata
- [ ] Mitteseotud faile ei muudetud
- [ ] Saladusi ei lisatud koodi ega gitti
- [ ] Kirjutasin kokkuvõtte: mis muutus ja miks

*`npm run lint` lisatakse kontrollnimekirja siis, kui ESLint on seadistatud.*

---

## 10. Käitumine ebakindluse korral

- Küsi enne, kui muudad:
  - `package.json` skripte või `tsconfig.json` seadeid,
  - eksporditud funktsioonide signatuure (`src/index.ts`),
  - CI konfiguratsiooni (`.github/workflows/`),
  - rohkem kui 5 faili korraga.
- Kui nõue on ebaselge, paku **lühike plaan** enne koodi kirjutamist.
- Kui testid ebaõnnestuvad ja põhjus on ebaselge, raporteeri ebaõnnestumine — ära muuda testi, et see läbiks.
- Kui näed turvariski (`any` tüüp kriitilines kohas, saladus koodis), peatu ja teata.
