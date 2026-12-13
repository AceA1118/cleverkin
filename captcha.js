// Cleverkin robotszűrő (Cloudflare Turnstile) az app belépéséhez.
// Az app kétféleképpen nyitja meg:
//  - Androidon beágyazott böngészőben: a tokent a CleverkinCaptcha.kesz(token) hívással adjuk át;
//  - gépen a rendszer böngészőjében (?vissza=PORT): a tokennel a gép saját (127.0.0.1) címére irányítunk.
// A tokent a Supabase ellenőrzi (egyszer használható, 5 percig érvényes).
"use strict";

const SITE_KEY = "0x4AAAAAAGttzX_V8dpBvY_N";

const app = window.CleverkinCaptcha || null; // Android JavaScript-híd
const vissza = new URLSearchParams(location.search).get("vissza");
const port = /^\d{4,5}$/.test(vissza || "") ? Number(vissza) : null;

const uzenet = document.getElementById("uzenet");
const ujra = document.getElementById("ujra");
const megse = document.getElementById("megse");
let widget = null;

function kiir(szoveg, siker) {
  uzenet.textContent = szoveg;
  uzenet.className = "uzenet " + (siker ? "siker" : "hiba");
  uzenet.hidden = false;
}

function kesz(token) {
  if (app) {
    app.kesz(token);
  } else if (port && port >= 1024 && port <= 65535) {
    kiir("Kész! Visszatérhetsz a Cleverkinhez.", true);
    location.replace("http://127.0.0.1:" + port + "/?token=" + encodeURIComponent(token));
  } else {
    kiir("Kész. Ezt az oldalt a Cleverkin app nyitja meg belépéskor.", true);
  }
}

function hiba(kod) {
  kiir("Az ellenőrzés nem sikerült. Próbáld újra!", false);
  ujra.hidden = false;
  if (app) app.hiba(String(kod || ""));
  return true; // a Turnstile ne próbálkozzon magától tovább
}

ujra.addEventListener("click", () => {
  uzenet.hidden = true;
  ujra.hidden = true;
  if (widget !== null) window.turnstile.reset(widget);
});

if (app) {
  megse.hidden = false;
  megse.addEventListener("click", () => app.megse());
}

// a Turnstile betöltése után hívódik (api.js ?onload=)
window.cleverkinTurnstile = function () {
  widget = window.turnstile.render("#doboz", {
    sitekey: SITE_KEY,
    language: "hu",
    theme: "auto",
    action: "belepes",
    callback: kesz,
    "error-callback": hiba,
    "expired-callback": () => window.turnstile.reset(widget),
  });
};
