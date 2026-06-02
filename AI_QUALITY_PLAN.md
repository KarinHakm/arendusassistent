# AI koodikvaliteedi plaan — arendusassistent (TAK25)

---

## 1. Valitud AI reeglite fail ja põhjus

Valisin **`CLAUDE.md`**, sest projekti peamine AI-tööriist on Claude Code.

Claude Code laeb `CLAUDE.md` automaatselt iga seansi alguses projekti juurkaustast. Juhised on alati kättesaadavad ilma käsitsi viitamiseta. Anthropic dokumentatsiooni kohaselt on `CLAUDE.md` mõeldud püsivate projektipõhiste juhiste hoidmiseks — build-käsud, arhitektuurilised piirangud, stiilinõuded. Faili formaat tunnistatakse ka GitHub Copiloti ja teiste tööriistade poolt.

---

## 2. Kasutatud allikad

1. **Anthropic Claude Code dokumentatsioon** — `CLAUDE.md` kasutamine, hook-mehhanismid, juhiste vs. tehniliste kaitsemehhanismide erinevus.
   Allikas: https://docs.anthropic.com/en/docs/claude-code/memory

2. **OpenAI AGENTS.md spetsifikatsioon** — agentidele mõeldud juhisefaili formaat, kihistamine eri kaustatasemetel, build/test/stiili juhised.
   Allikas: https://agents.md/

3. **GitHub Blog — Copilot coding agent ja juhisefailide tugi** — GitHub Copilot tunnustab AGENTS.md, CLAUDE.md, GEMINI.md ja `.github/copilot-instructions.md`.
   Allikas: https://github.blog/

4. **Conventional Commits spetsifikatsioon** — commit-sõnumite standardformaat (`feat`, `fix`, `chore` jne), mis muudab git-ajaloo loetavaks.
   Allikas: https://www.conventionalcommits.org/

5. **OWASP Top 10** — turvareeglistiku alus (saladuste haldus, sisendi valideerimine, autentimise kaitse).
   Allikas: https://owasp.org/www-project-top-ten/

---

## 3. Projekti suurimad riskid AI-ga arendamisel

| Risk | Selgitus |
|------|----------|
| **Tüübikontrolli eiramine** | AI võib lisada `any` tüübi TypeScript vigade peitmiseks, mitte põhjuse lahendamiseks. |
| **Testide kustutamine** | AI võib kustutada ebaõnnestunud testi selle asemel, et parandada koodi. |
| **Liiga suur PR** | AI võib lahendada ülesannet refaktoreerides ka mitteseotud koodi, muutes review'i keeruliseks. |
| **Saladuste lekkimine** | AI võib hardcode'ida võtme otse koodi, kui `.env` kasutust ei jõustata. |
| **ESLint puudub** | Kuna lint pole veel seadistatud, jäävad tavalised koodikvaliteedi probleemid (kasutamata muutujad, ebaühtlane stiil) automaatselt tabamata. |
| **Eksporditud API muutmine** | AI võib ümber nimetada `src/index.ts` funktsioone ilma teadvustamata, et see rikub kõik importijad. |

---

## 4. Kuidas reeglid aitavad vältida katkise koodi jõudmist main harusse

```
Muudatus tehtud (feature branch)
         │
         ▼
    CLAUDE.md reeglid:
    ┌──────────────────────────────────────────┐
    │ • Ära committa main-i                    │
    │ • Käivita npm test → peab läbima         │
    │ • Käivita npm run typecheck → 0 viga     │
    │ • Käivita npm run build → edukas         │
    │ • Selgita muudetud failid PR-is          │
    └──────────────────────────────────────────┘
         │
         ▼
    Pull Request GitHub'is
         │
         ▼
    CI pipeline (.github/workflows/ci.yml):
    ┌──────────────────────────────────────────┐
    │ • npm ci                                 │
    │ • npm run lint --if-present  (praegu: vahele jäetud) │
    │ • npm run typecheck ✓                    │
    │ • npm test ✓                             │
    │ • npm run build ✓                        │
    └──────────────────────────────────────────┘
         │
         ▼
    Code review (vähemalt 1 kinnitamine)
         │
         ▼
    Merge main-i (ainult kui CI on roheline)
```

CLAUDE.md on **esimene kaitsekiht** — suunab AI käitumist enne commitimist. CI on **teine kaitsekiht** — kontrollib automaatselt iga PR-i. Branch protection on **kolmas kaitsekiht** — blokeerib merge'i ilma rohelise CI-ta.

---

## 5. Kontrollid, mis peavad enne muudatuse lõpetamist õnnestuma

| Käsk | Seis | Tulemus |
|------|------|---------|
| `npm test` | **Olemas** | 2/2 testi läbis (vitest run, ~250ms) |
| `npm run typecheck` | **Olemas** | 0 TypeScript viga (tsc --noEmit) |
| `npm run build` | **Olemas** | Edukas, `dist/index.js` loodud |
| `npm audit` | **Olemas** | 0 haavatavust (vitest uuendati v2→v4 selle tõttu) |
| `npm run lint` | **Puudub** | ESLint pole veel seadistatud |

Kui `npm test`, `npm run typecheck` või `npm run build` ebaõnnestuvad, on töö **mittevalmis**.

---

## 6. Kuidas tagatakse, et vana töötav funktsionaalsus ei lähe katki

1. **Regressioonitestid bug fix'ide juurde** — iga paranduse juurde lisatakse test, mis ebaõnnestub enne parandust ja läbib pärast. See test jääb testipaketis püsivalt.

2. **Täispakett iga PR-i korral** — CI käivitab `npm test` tervenisti, mitte ainult muudetud failide testide jaoks.

3. **Testide kustutamise keeld** — CLAUDE.md keelab testide kustutamise ilma selgituseta commit-sõnumis.

4. **Scope piiramine** — AI muudab ainult ülesandega seotud faile; kõrvaline refaktoreerimine on keelatud, mis vähendab tahtmatute regressioonide riski.

5. **Code review** — inimene kontrollib, et muudatus ei riku mitteseotud funktsionaalsust.

---

## 7. Reeglid, mis vajavad lisaks tehnilist tuge

| Reegel | Vajab |
|--------|-------|
| Ära committa main-i | **Branch protection** GitHubis (require PR before merging) |
| Testid ja build peavad läbima enne merge'i | **Required status checks** CI-s (`quality` job) |
| Vähemalt 1 code review | **Required reviews** branch protection seadetes |
| Saladusi ei committa | **GitHub secret scanning** (automaatne) või `git-secrets` |
| PR-i kontrollnimekiri | `.github/pull_request_template.md` ✓ (juba olemas) |
| Lint kui kohustuslik kaitsekiht | **ESLint** + `eslint.config.js` (veel puudub) |

---

## 8. Enesehinnang

**Kõige kasulikum reegel:** Regressioonitesti nõue bug fix'ide puhul. See on konkreetne ja kontrollitav — AI ei saa lihtsalt "parandada" koodi ilma tõendamata, et probleem on lahendatud ja vana käitumine ei taastu.

**Millised riskid jäid alles:** ESLint puudub, mistõttu automaatne koodistiilikontroll on praegu nõrk. Lisaks pole GitHub repo veel loodud, seega branch protection ja CI päriselt ei tööta — need on seadistatud, kuid aktiveeruvad alles pärast repo loomist ja esimest PR-i.

**Mida parandaksin järgmises versioonis:** Lisaksin ESLinti koos `eslint.config.js`-iga, et lint oleks CI-s kohustuslik samm (mitte `--if-present`). Seejärel seadistaksin GitHubis branch protection, kus `quality` CI job on required status check — see muudaks kõik CLAUDE.md reeglid ka tehniliselt jõustatavaks, mitte ainult soovituslikuks.
