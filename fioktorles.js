// Fióktörlés a weboldalról: belépés felhasználónévvel és jelszóval, majd a fiok_torlese szerverfüggvény.
// Csak a nyilvános (publishable) kulcs van itt; a jogosultságot a belépési token adja.
// A belépéshez robotszűrő (Cloudflare Turnstile) token is kell, ha a Supabase-ben be van kapcsolva.
"use strict";

const SUPABASE_URL = "https://btmepwipsroyciztxfci.supabase.co";
const SUPABASE_KULCS = "sb_publishable_DXct4TUUTxCxdWsoVzDqEA_U3ey3-35";
const FIOK_DOMAIN = "u.cleverkin.invalid"; // ugyanaz, mint az appban (Konfig.FIOK_DOMAIN)
const SITE_KEY = "0x4AAAAAAGttzX_V8dpBvY_N"; // Turnstile (nyilvános kulcs)

let captchaWidget = null;
let captchaToken = "";

// a Turnstile betöltése után hívódik (api.js ?onload=)
window.cleverkinTurnstile = function () {
  captchaWidget = window.turnstile.render("#captcha", {
    sitekey: SITE_KEY,
    language: "hu",
    theme: "auto",
    action: "fioktorles",
    callback: (token) => { captchaToken = token; },
    "expired-callback": () => { captchaToken = ""; },
    "error-callback": () => { captchaToken = ""; },
  });
};

// egy token csak egyszer használható: próbálkozás után újat kérünk
function captchaUjra() {
  captchaToken = "";
  if (captchaWidget !== null) window.turnstile.reset(captchaWidget);
}

const urlap = document.getElementById("urlap");
const nevMezo = document.getElementById("nev");
const jelszoMezo = document.getElementById("jelszo");
const beleegyezes = document.getElementById("beleegyezes");
const gomb = document.getElementById("gomb");
const mutatas = document.getElementById("mutatas");
const uzenet = document.getElementById("uzenet");

// a felhasználónév mindig kisbetűs
nevMezo.addEventListener("input", () => {
  const kicsi = nevMezo.value.toLowerCase();
  if (kicsi !== nevMezo.value) nevMezo.value = kicsi;
});

mutatas.addEventListener("click", () => {
  const rejtett = jelszoMezo.type === "password";
  jelszoMezo.type = rejtett ? "text" : "password";
  mutatas.textContent = rejtett ? "Jelszó elrejtése" : "Jelszó mutatása";
});

function kiir(szoveg, siker) {
  uzenet.textContent = szoveg;
  uzenet.className = "uzenet " + (siker ? "siker" : "hiba");
  uzenet.hidden = false;
}

async function hivas(ut, torzs, token) {
  const fejlec = { apikey: SUPABASE_KULCS, "Content-Type": "application/json" };
  if (token) fejlec.Authorization = "Bearer " + token;
  const valasz = await fetch(SUPABASE_URL + ut, { method: "POST", headers: fejlec, body: JSON.stringify(torzs) });
  let adat = null;
  try { adat = await valasz.json(); } catch (e) { /* üres válasz */ }
  return { ok: valasz.ok, status: valasz.status, adat };
}

urlap.addEventListener("submit", async (esemeny) => {
  esemeny.preventDefault();
  const nev = nevMezo.value.trim().toLowerCase();
  const jelszo = jelszoMezo.value;
  if (!nev || !jelszo) { kiir("Add meg a felhasználónevedet és a jelszavadat.", false); return; }
  if (!beleegyezes.checked) { kiir("Jelöld be, hogy tudomásul veszed a végleges törlést.", false); return; }
  if (!captchaToken) { kiir("Várd meg, amíg lefut az ellenőrzés (vagy kattints rá), és próbáld újra.", false); return; }

  gomb.disabled = true;
  gomb.textContent = "Pillanat…";
  uzenet.hidden = true;
  try {
    // 1. belépés
    const belepes = await hivas("/auth/v1/token?grant_type=password",
      { email: nev + "@" + FIOK_DOMAIN, password: jelszo, gotrue_meta_security: { captcha_token: captchaToken } });
    captchaUjra();
    if (!belepes.ok || !belepes.adat || !belepes.adat.access_token) {
      if (belepes.status === 429) kiir("Túl sok próbálkozás. Várj egy kicsit, és próbáld újra!", false);
      else kiir("Hibás felhasználónév vagy jelszó.", false);
      return;
    }
    // 2. törlés
    const torles = await hivas("/rest/v1/rpc/fiok_torlese", {}, belepes.adat.access_token);
    if (!torles.ok) { kiir("A törlés nem sikerült. Próbáld újra, vagy írj nekünk e-mailben.", false); return; }
    urlap.reset();
    kiir("Kész: a fiókodat és minden adatodat véglegesen töröltük.", true);
    gomb.hidden = true;
  } catch (e) {
    kiir("Nincs internetkapcsolat, vagy a szerver nem érhető el. Próbáld újra később!", false);
  } finally {
    gomb.disabled = false;
    gomb.textContent = "Fiók végleges törlése";
  }
});
