/* Partita vera in Chromium senza finestra, pilotato con il protocollo DevTools, senza librerie.
   Uso, dalla cartella del gioco, dopo strumenti/costruisci.py:
       node test/prova_gioco.mjs [--scatti CARTELLA] [--file GIOCO.html]
   Gioca tutte le schermate a 372 px con un errore per schermata, poi controlla finale, salvataggio,
   impostazioni, larghezze da 320 a 1920, altezza dei pulsanti, richieste di rete ed errori.
   Legge contenuti.js e testi.js: vale per qualsiasi gioco fatto con lo stampo.
   Serve Node.js 22 o più recente (usa fetch e WebSocket senza librerie) e Chromium nel PATH. */
import { spawn } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const QUI = dirname(fileURLToPath(import.meta.url));
const RADICE = resolve(QUI, "..");
const richiedi = createRequire(import.meta.url);
const C = richiedi(join(RADICE, "sorgenti", "contenuti.js"));
const T = richiedi(join(RADICE, "sorgenti", "testi.js")).di(C);
const N = C.schermate.length, NN = String(N).padStart(2, "0");
const iFile = process.argv.indexOf("--file");
const URL_GIOCO = pathToFileURL(iFile > 0 ? resolve(process.argv[iFile + 1]) : join(RADICE, C.gioco.id + ".html")).href;
const MARCHIO = C.gioco.marchio.join("");
const conReperto = C.schermate.findIndex(s => s.reperti.length) + 1;   /* 0 se nessuna schermata ha cose da osservare */
const iScatti = process.argv.indexOf("--scatti");
const SCATTI = iScatti > 0 ? resolve(process.argv[iScatti + 1]) : null;
if (SCATTI) mkdirSync(SCATTI, { recursive: true });

let passate = 0, fallite = 0;
const prova = (nome, cond, det) => { if (cond) passate++; else { fallite++; console.log("FALLITA: " + nome + (det !== undefined ? "  [" + det + "]" : "")); } };
const aspetta = ms => new Promise(r => setTimeout(r, ms));

const profilo = mkdtempSync(join(tmpdir(), "gioco-prova-"));
const porta = 9400 + Math.floor(Math.random() * 400);
const chromium = spawn("chromium", ["--headless=new", "--mute-audio", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
  "--user-data-dir=" + profilo, "--remote-debugging-port=" + porta, "--window-size=412,915", "about:blank"], { stdio: "ignore" });

let ws, id = 0;
const attese = {}, richieste = [], errori = [];
async function collega() {
  for (let t = 0; t < 40; t++) {
    try {
      const lista = await (await fetch(`http://127.0.0.1:${porta}/json`)).json();
      const pag = lista.find(x => x.type === "page");
      if (pag) {
        ws = new WebSocket(pag.webSocketDebuggerUrl);
        await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
        ws.onmessage = e => {
          const m = JSON.parse(e.data);
          if (m.id && attese[m.id]) { attese[m.id](m); delete attese[m.id]; return; }
          if (m.method === "Network.requestWillBeSent") richieste.push(m.params.request.url);
          if (m.method === "Runtime.exceptionThrown") errori.push(m.params.exceptionDetails.text + " " + (m.params.exceptionDetails.exception?.description || ""));
          if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") errori.push(m.params.args.map(a => a.value).join(" "));
          if (m.method === "Log.entryAdded" && m.params.entry.level === "error") errori.push(m.params.entry.text);
        };
        return;
      }
    } catch (e) { /* il browser non è ancora pronto */ }
    await aspetta(250);
  }
  throw new Error("Chromium non risponde");
}
const cmd = (method, params = {}) => new Promise(ok => { const i = ++id; attese[i] = m => ok(m.result || m); ws.send(JSON.stringify({ id: i, method, params })); });
async function valuta(espr) {
  const r = await cmd("Runtime.evaluate", { expression: espr, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error("Errore nella pagina: " + JSON.stringify(r.exceptionDetails).slice(0, 300));
  return r.result.value;
}
async function misura(w, h = 860) { await cmd("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 700 }); }
async function vai(hash = "") {
  await cmd("Page.navigate", { url: "about:blank" });
  await aspetta(120);
  await cmd("Page.navigate", { url: URL_GIOCO + hash });
  await aspetta(600);
}
async function tocca(sel) {
  return valuta(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.scrollIntoView({block:"center"}); b.click(); return true; })()`);
}
async function scatto(nome) {
  if (!SCATTI) return;
  const r = await cmd("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(SCATTI, nome + ".png"), Buffer.from(r.data, "base64"));
}

try {
  await collega();
  await cmd("Page.enable"); await cmd("Network.enable"); await cmd("Runtime.enable"); await cmd("Log.enable");
  await cmd("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await misura(372);

  /* ---------- copertina ---------- */
  await vai();
  prova("copertina: titolo", await valuta(`document.querySelector(".copertina h1")?.textContent`) === MARCHIO);
  prova("pagina: titolo della scheda", await valuta(`document.title`) === C.gioco.titolo);
  prova("pagina: lingua dichiarata", await valuta(`document.documentElement.lang`) === C.gioco.lingua);
  prova("pagina: avviso sull'intelligenza artificiale", await valuta(`document.getElementById("ai-badge")?.textContent`) === C.gioco.badge);
  prova("copertina: scena presente", await valuta(`!!document.querySelector(".copertina .scena svg, .copertina .scena img")`));
  prova("scene: ogni immagine ha la descrizione", await valuta(`[...document.querySelectorAll(".scena img")].every(i => (i.alt || "").length > 20)`));
  prova("scene: le immagini si caricano", await valuta(`[...document.querySelectorAll(".scena img")].every(i => i.complete && i.naturalWidth > 0)`));
  prova("copertina: pulsante di inizio", await valuta(`document.querySelector(".copertina .primario")?.textContent`) === T.inizia);
  await scatto("01_copertina");
  await tocca(".link-riga .link");
  prova("come si gioca: si apre", await valuta(`!!document.querySelector(".foglio .pagina p")`));
  await tocca(".chiudi");
  await tocca(".copertina .primario");

  /* ---------- tutte le schermate, con un errore ciascuna ---------- */
  for (let i = 0; i < C.schermate.length; i++) {
    const s = C.schermate[i], n = String(i + 1).padStart(2, "0");
    prova(`${n}: titolo`, await valuta(`document.querySelector(".diario-tit")?.textContent`) === s.titolo);
    prova(`${n}: contatore`, await valuta(`document.querySelector(".conta")?.textContent`) === n + "/" + NN);
    prova(`${n}: personaggio`, (await valuta(`document.querySelector(".targhetta b")?.textContent`)) === C.personaggi[s.chi].nome);
    prova(`${n}: buste dei reperti`, await valuta(`document.querySelectorAll(".busta").length`) === s.reperti.length);
    if (i === 0) await scatto("02_schermata01");
    prova(`${n}: colore di chi parla preso dai contenuti`, (await valuta(`document.querySelector(".targhetta").style.getPropertyValue("--c")`)) === C.personaggi[s.chi].colore);
    if (s.reperti.length) {
      await tocca(".busta");
      prova(`${n}: reperto aperto`, await valuta(`!!document.querySelector(".foglio-reperto .reperto")`));
      prova(`${n}: prima della risposta niente evidenziato`, await valuta(`document.querySelectorAll(".foglio-reperto .guarda, .foglio-reperto mark").length === 0`));
      if (i + 1 === conReperto) await scatto("03_da_osservare");
      await tocca(".chiudi");
      prova(`${n}: reperto chiuso`, await valuta(`!document.querySelector(".velo")`));
    }
    if (await valuta(`!!document.querySelector(".diario .sigla")`)) {
      const chiave = await valuta(`document.querySelector(".diario .sigla").dataset.sigla`);
      await tocca(".diario .sigla");
      prova(`${n}: sigla «${chiave}» spiegata`, await valuta(`(document.querySelector(".foglio-sigla .sigla-testo")?.textContent || "").length > 20`));
      await valuta(`document.dispatchEvent(new KeyboardEvent("keydown", {key: "Escape"}))`);
      prova(`${n}: la sigla si chiude con Esc`, await valuta(`!document.querySelector(".velo")`));
    }
    /* risposta sbagliata (o parziale) */
    await tocca(`.risposta[data-esito="${s.risposte.some(r => r.esito === "parziale") ? "parziale" : "sbagliata"}"]`);
    prova(`${n}: esito dell'errore`, await valuta(`!!document.querySelector(".esito-sbagliata, .esito-parziale")`));
    prova(`${n}: risposta sbagliata disattivata`, await valuta(`document.querySelectorAll(".risposta.no:disabled, .risposta.parz:disabled").length === 1`));
    prova(`${n}: nessun Avanti dopo l'errore`, await valuta(`!document.querySelector("#avanti")`));
    if (i === 0) await scatto("04_errore");
    /* risposta giusta */
    await tocca(`.risposta[data-esito="giusta"]`);
    prova(`${n}: esito giusto`, await valuta(`!!document.querySelector(".esito-giusta")`));
    prova(`${n}: la giusta resta ferma, le altre tre si possono aprire`, await valuta(`document.querySelector(".risposta.si").disabled && document.querySelectorAll(".risposta.esplora:not(:disabled)").length === ${s.risposte.length - 1}`));
    await tocca(".risposta.esplora");
    prova(`${n}: aprendo un'altra risposta compare il perché`, await valuta(`(document.querySelector(".spiega")?.textContent || "").length > 40 && document.querySelector(".risposta.esplora").getAttribute("aria-expanded") === "true"`));
    await tocca(".risposta.esplora");
    prova(`${n}: e si richiude`, await valuta(`!document.querySelector(".spiega")`));
    prova(`${n}: l'invito a leggere le altre`, await valuta(`(document.querySelector(".esito-giusta")?.textContent || "").includes(${JSON.stringify(T.toccaLeAltre)})`));
    if (s.reperti.length) {
      await tocca(".esito-giusta .secondario");
      prova(`${n}: dopo, il reperto mostra l'indizio`, await valuta(`document.querySelectorAll(".foglio-reperto .guarda, .foglio-reperto mark").length > 0`));
      if (i + 1 === conReperto) await scatto("05_indizio");
      await tocca(".chiudi");
    }
    if (i === 1) await scatto("06_giusta");
    await tocca("#avanti");
  }

  /* ---------- finale ---------- */
  prova("finale: zero al primo colpo", (await valuta(`document.querySelector(".cifra")?.textContent`)) === "0 / " + N);
  prova("finale: tentativi doppi", (await valuta(`document.querySelector(".voto-tent")?.textContent`)) === T.tentativi.replace("{n}", 2 * N));
  prova("finale: la catena c'è solo se il gioco ce l'ha", await valuta(`document.querySelectorAll(".anello").length`) === (C.catena || []).length);
  if (C.catena && C.catena.some(f => f.ultimo)) prova("finale: l'ultimo anello è segnato", await valuta(`document.querySelector(".anello:last-child").classList.contains("ultimo")`));
  prova("finale: una voce da rivedere per schermata", await valuta(`document.querySelectorAll(".voce").length`) === N);
  prova("finale: in ogni voce tutte le opzioni", await valuta(`document.querySelectorAll(".voce .opzione").length`) === C.schermate.reduce((t, s) => t + s.risposte.length, 0));
  prova("finale: la giusta per prima", await valuta(`[...document.querySelectorAll(".voce .opzioni")].every(o => o.firstElementChild.classList.contains("opz-giusta"))`));
  prova("finale: segnata una prova sbagliata per schermata", await valuta(`document.querySelectorAll(".voce .opzione.tua").length`) === N);
  prova("finale: grado più basso", (await valuta(`document.querySelector(".grado")?.textContent`)) === C.finale.gradi[C.finale.gradi.length - 1].testo);
  await scatto("08_finale");

  /* ---------- salvataggio ---------- */
  await vai();
  prova("dopo la fine, la copertina offre il finale", (await valuta(`document.querySelector(".copertina .primario")?.textContent`)) === T.rivediFinale);
  await tocca(".copertina .secondario");
  prova("gioca di nuovo: schermata 1", (await valuta(`document.querySelector(".conta")?.textContent`)) === "01/" + NN);
  await tocca(`.risposta[data-esito="giusta"]`); await tocca("#avanti");
  await vai();
  prova("ripresa: schermata 2", (await valuta(`document.querySelector(".copertina .primario")?.textContent`)) === T.riprendi.replace("{n}", 2).replace("{tot}", N));
  await tocca(".copertina .primario");
  prova("ripresa: la tacca 1 è verde", await valuta(`document.querySelector(".tacca")?.classList.contains("ok")`));

  /* ---------- impostazioni ---------- */
  await tocca(".barra-azioni .tasto:last-child");
  await valuta(`(() => { const i = [...document.querySelectorAll(".interruttore")].find(l => l.textContent === ${JSON.stringify(T.testoGrande)}).querySelector("input"); i.click(); })()`);
  prova("testo grande acceso", await valuta(`document.documentElement.classList.contains("grande")`));
  await vai();
  prova("testo grande ricordato", await valuta(`document.documentElement.classList.contains("grande")`));
  await valuta(`localStorage.clear()`);

  /* ---------- larghezze e misure ---------- */
  for (const w of [320, 372, 414, 768, 1280, 1920]) {
    await misura(w, w >= 1280 ? 900 : 860);
    for (const h of ["#vai=1", "#vai=" + N, "#vai=fine", "#vai=copertina"]) {
      await vai(h);
      prova(`${w}px ${h}: niente scorrimento orizzontale`, await valuta(`document.documentElement.scrollWidth <= document.documentElement.clientWidth`),
        await valuta(`document.documentElement.scrollWidth + " > " + document.documentElement.clientWidth`));
    }
    if (conReperto) {
      await vai("#vai=" + conReperto + ":reperto"); await aspetta(200);
      prova(`${w}px: la cosa da osservare sta nello schermo`, await valuta(`(() => { const f = document.querySelector(".foglio"); return !!f && f.scrollWidth <= f.clientWidth + 1; })()`));
    }
    if (w >= 900) {
      await vai("#vai=" + Math.min(N, 2));
      const due = await valuta(`(() => { const s = document.querySelector(".gioco > .scena").getBoundingClientRect(), d = document.querySelector(".diario").getBoundingClientRect(); return d.left >= s.right - 1 && d.top < s.bottom; })()`);
      prova(`${w}px: scena e racconto affiancati`, due);
      const altScena = await valuta(`Math.round(document.querySelector(".gioco > .scena").getBoundingClientRect().height)`);
      prova(`${w}px: la scena sta nell'altezza dello schermo`, altScena <= await valuta("window.innerHeight"), altScena);
    }
    if (w === 372) {
      await vai("#vai=1:ok");
      const bassi = await valuta(`[...document.querySelectorAll("button")].filter(b => !b.classList.contains("sigla") && b.offsetParent && b.getBoundingClientRect().height < 44).map(b => b.className + ":" + Math.round(b.getBoundingClientRect().height))`);
      prova("pulsanti alti almeno 44 px", bassi.length === 0, bassi.join(", "));
    }
  }
  await misura(800, 380);
  await vai("#vai=" + Math.min(N, 2));
  const altOriz = await valuta(`document.querySelector(".scena").getBoundingClientRect().height`);
  prova("telefono in orizzontale: scena entro due terzi dell'altezza", altOriz <= 380 * 0.67 + 1, Math.round(altOriz));
  prova("telefono in orizzontale: scena larga quanto la pagina", await valuta(`document.querySelector(".scena").getBoundingClientRect().width >= document.getElementById("app").getBoundingClientRect().width - 2`));
  prova("telefono in orizzontale: niente scorrimento orizzontale", await valuta(`document.documentElement.scrollWidth <= document.documentElement.clientWidth`));
  await misura(372);
  await vai("#vai=" + N + ":no"); await scatto("09_ultima_errore");
  await misura(1280, 900);
  await vai("#vai=2"); await scatto("10_schermo_largo");
  await vai("#vai=fine"); await scatto("11_finale_largo");
  await misura(372);

  /* ---------- rete ed errori ---------- */
  const esterne = richieste.filter(u => !u.startsWith("file:") && !u.startsWith("data:") && !u.startsWith("about:"));
  prova("nessuna richiesta di rete", esterne.length === 0, esterne.slice(0, 3).join(" "));
  prova("nessun errore nella console", errori.length === 0, errori.slice(0, 3).join(" | "));
} catch (e) {
  fallite++;
  console.log("INTERROTTA: " + e.message);
} finally {
  try { ws?.close(); } catch (e) { /* già chiuso */ }
  chromium.kill();
  await aspetta(300);
  rmSync(profilo, { recursive: true, force: true });
}
console.log(`\nProve passate: ${passate}, fallite: ${fallite}` + (SCATTI ? `\nSchermate in ${SCATTI}` : ""));
process.exit(fallite ? 1 : 0);
