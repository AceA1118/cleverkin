# Cleverkin weboldal

Statikus oldalak (nincs szerver, nincs süti, nincs követőkód). A Google Play-hez kell:
az adatkezelési tájékoztató és a fióktörlő oldal linkje a Play Console-ba kerül.

| Fájl | Mi ez |
|---|---|
| `index.html` | Rövid bemutató, linkek |
| `adatvedelem.html` | Adatkezelési tájékoztató (GDPR) |
| `aszf.html` | Felhasználási feltételek |
| `fioktorles.html` + `fioktorles.js` | Fióktörlés felhasználónévvel és jelszóval (közvetlenül a Supabase-szel beszél) |
| `stilus.css`, `logo.svg`, `betuk/` | Megjelenés (a Poppins betű helyben van, nem a Google-tól töltődik) |

## Közzététel GitHub Pages-en (egyszer)

1. GitHubon: **New repository** → név: `cleverkin` → **Public** → **Create repository**.
2. Az üres repó oldalán: **uploading an existing file** → húzd be ennek a mappának a **tartalmát**
   (a `betuk` mappával együtt, de a `README.md` nem kell) → **Commit changes**.
3. A repóban: **Settings → Pages** → Source: **Deploy from a branch** → Branch: **main**, mappa: **/ (root)** → **Save**.
4. 1–2 perc múlva elérhető: **https://acea1118.github.io/cleverkin/**
   (ezt a címet használja az app: `scriptek/konfig.gd` → `WEB_URL`).

## Módosításkor

- Szöveg változásakor a „Hatályos: …” dátumot is írd át az `adatvedelem.html` és `aszf.html` tetején.
- **Ha reklám kerül az appba** (AdMob), az adatkezelési tájékoztatót ki kell egészíteni
  (Google AdMob, reklámazonosító, hozzájárulás), és az appban előre szólni kell a változásról.
- **Ha egyéni vállalkozás lesz**, az adatkezelő / szolgáltató adatait (név, cím, adószám) frissíteni kell
  mindkét oldalon.
- A `fioktorles.js`-ben lévő Supabase-cím és kulcs ugyanaz, mint az appban (`Konfig`). A kulcs nyilvános
  (publishable), a service_role kulcs ide SOHA nem kerülhet.
