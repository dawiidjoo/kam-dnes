# Prostěven – výlety po Česku

Webová aplikace (PWA), která se nainstaluje do telefonu a funguje offline.
Doporučuje výlety podle času, dopravy, nálady, počasí a toho, s kým jezdíte.
Všechno běží v zařízení, bez AI a bez placených služeb.

## Jak to funguje

- **Místa** se jednou měsíčně stáhnou z OpenStreetMap (GitHub Actions, zdarma)
  a doplní ručně ověřeným výběrem z `data/curated.json`. Výsledek je `data/places.json`.
- **Úplný seznam** (`data/vse/*.json`) obsahuje i méně známá místa; tipy se vybírají i z nich, známější mají přednost. Stahuje ho
  `scripts/vsechna-mista.mjs` ve stejném běhu a seznam na Výletech je ukazuje ve dvou podobách: Nejblíž (všechna místa v dosahu bez ohledu na zájmy) a Nejvhodnější (jen místa, která projdou nastavením, historií a učením).
- **Appka** si data uloží do telefonu. Nová data si vezme po klepnutí na
  „Aktualizovat data“ v záložce Data.
- **Počasí** z Open-Meteo, jen když je telefon online. Offline se volí ručně.
- **Mapa** z OpenStreetMap. S klíčem Mapy.com (tarif zdarma) turistická mapa Mapy.com.
- **Profil, historie, sbírka** jsou jen v zařízení (localStorage). Záloha přes záložku Data.

## Instalace do telefonu

1. Otevřete adresu webu v telefonu (Chrome na Androidu, Safari na iPhonu).
2. Android: „Nainstalovat do telefonu“ v záhlaví, nebo menu ⋮ → Přidat na plochu.
   iPhone: tlačítko Sdílet → Přidat na plochu.

## Nasazení

Workflow `.github/workflows/web.yml`:
- při každém pushi do `main` nasadí web na GitHub Pages,
- 1. den v měsíci stáhne nová místa a web znovu nasadí,
- ručně: Actions → Data a web → Run workflow.

Na GitHubu je potřeba zapnout Settings → Pages → Source: **GitHub Actions**.
Volitelně Settings → Secrets → Actions → `MAPY_KEY` s klíčem z developer.mapy.com.

## Lokální vývoj

```bash
python3 -m http.server 8000          # pak http://localhost:8000
node scripts/build-places.mjs        # stáhne místa z Overpass API (trvá desítky minut)
```

Data © přispěvatelé OpenStreetMap, licence ODbL. Mapová knihovna Leaflet (BSD-2).
Písma Baloo 2, Nunito a Nunito Sans (SIL OFL). QR kódy: qrcode-generator (MIT).
