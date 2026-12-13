# ZZP Rekenhulp

Gratis Nederlandse rekenhulpen voor zzp'ers (regels 2026): netto inkomen, btw, KOR, zelfstandigenaftrek en MKB-winstvrijstelling, uurtarief. Zie `AUDIENCE.md` voor doelgroep en ontwerprichting.

- `npm test`: unittests van alle berekeningen
- `npm run build`: genereert de statische site in `docs/` (zonder dependencies)
- `SITE_URL=https://jouwdomein.nl/ npm run build`: bouwt voor een ander domein (Cloudflare Pages: build command `npm run build`, output `docs`)

Alle getallen staan in `src/lib/rates2026.mjs` met bron en controledatum. Geen tracking, geen accounts.
