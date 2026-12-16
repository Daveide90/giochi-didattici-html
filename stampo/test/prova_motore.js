/* Prova di motore e contenuti. Uso, dalla cartella del gioco: node test/prova_motore.js
   La prima parte controlla le regole dei contenuti (valgono per qualsiasi gioco fatto con lo stampo);
   la seconda prova il motore. Non serve il browser. */
"use strict";
const path = require("path");
const fs = require("fs");
const S = path.join(__dirname, "..", "sorgenti");
const C = require(path.join(S, "contenuti.js"));
const G = require(path.join(S, "glossario.js"));
const T = require(path.join(S, "testi.js"));
const M = require(path.join(S, "motore.js"));
const SCENE = require(path.join(S, "scene.js"));

let passate = 0, fallite = 0;
function prova(nome, cond, dettaglio) {
  if (cond) { passate++; }
  else { fallite++; console.log("FALLITA: " + nome + (dettaglio !== undefined ? "  [" + dettaglio + "]" : "")); }
}

/* Generatore pseudocasuale ripetibile */
function seme(s) { return function () { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }

const SCH = C.schermate, N = SCH.length;
const TIPI = ["elenco", "terminale", "log", "chiavi", "email", "catena"];

/* ---------- il gioco ---------- */
prova("gioco.id scritto bene", /^[a-z0-9][a-z0-9-]{1,40}$/.test(C.gioco.id), C.gioco.id);
prova("marchio: uno o due pezzi", Array.isArray(C.gioco.marchio) && C.gioco.marchio.length >= 1 && C.gioco.marchio.length <= 2);
for (const k of ["titolo", "descrizione", "lingua", "coloreTema", "badge"]) prova("gioco." + k + " presente", typeof C.gioco[k] === "string" && C.gioco[k].length > 0);
prova("badge: dice che c'è di mezzo l'intelligenza artificiale, se è così", C.gioco.badge.length > 10);
for (const k of Object.keys(C.testi || {})) prova("testi." + k + " esiste in testi.js", k in T.BASE);
const usate = [...new Set([...fs.readFileSync(path.join(S, "interfaccia.js"), "utf8").matchAll(/\bT\.([a-zA-Z]+)/g)].map(m => m[1]))];
for (const k of usate) prova("scritta dell'interfaccia definita: " + k, k in T.BASE);

/* ---------- personaggi e schermate ---------- */
for (const [k, p] of Object.entries(C.personaggi)) {
  prova("personaggio " + k + ": nome e ruolo", !!p.nome && !!p.ruolo);
  prova("personaggio " + k + ": colore scritto come #rrggbb", /^#[0-9a-fA-F]{6}$/.test(p.colore || ""), p.colore);
}
prova("almeno 3 schermate", N >= 3, N);
prova("id unici", new Set(SCH.map(s => s.id)).size === N);
for (const s of SCH) {
  prova(s.id + ": da 3 a 6 risposte", s.risposte.length >= 3 && s.risposte.length <= 6, s.risposte.length);
  prova(s.id + ": una sola giusta", s.risposte.filter(r => r.esito === "giusta").length === 1);
  for (const r of s.risposte) {
    prova(s.id + ": esito noto", ["giusta", "sbagliata", "parziale"].includes(r.esito), r.esito);
    prova(s.id + ": ogni risposta ha il perché", typeof r.perche === "string" && r.perche.length > 30);
    prova(s.id + ": niente graffe nel testo della risposta", !/[{}]/.test(r.testo));
  }
  prova(s.id + ": risposte tutte diverse", new Set(s.risposte.map(r => r.testo)).size === s.risposte.length);
  prova(s.id + ": personaggio esiste", !!C.personaggi[s.chi], s.chi);
  prova(s.id + ": la scena esiste", SCENE.chiavi.includes(s.scena), s.scena);
  prova(s.id + ": la scena ha la descrizione", SCENE.alt(s.scena).length > 20);
  prova(s.id + ": niente graffe nella domanda", !/[{}]/.test(s.domanda));
  prova(s.id + ": elenco delle cose da osservare presente (anche vuoto)", Array.isArray(s.reperti) && s.reperti.length <= 2);
  if (s.battuta) prova(s.id + ": chi parla esiste", !!C.personaggi[s.battuta.chi]);
}
prova("scena di copertina presente", SCENE.chiavi.includes("copertina") && SCENE.alt("copertina").length > 20);

/* ---------- parole da toccare ---------- */
function testiConParole() {
  const t = [C.apertura.testo, C.finale.chiusura, ...C.come, ...C.info];
  for (const s of SCH) { t.push(s.narrazione); for (const r of s.risposte) t.push(r.perche); }
  return t;
}
const toccate = new Set();
for (const t of testiConParole()) {
  prova("nessun apostrofo attaccato a una parola fra graffe", !/\w'\{/.test(t), t.slice(0, 60));
  prova("graffe bilanciate", (t.match(/\{/g) || []).length === (t.match(/\}/g) || []).length, t.slice(0, 60));
  for (const p of M.pezzi(t)) if (typeof p !== "string") {
    toccate.add(p.chiave);
    prova("parola nel glossario: " + p.chiave, !!G[p.chiave]);
  }
}
for (const [k, v] of Object.entries(G)) {
  prova("glossario " + k + ": chiave in minuscolo", k === k.toLowerCase());
  prova("glossario " + k + ": titolo e spiegazione", !!v.t && !!v.d && v.d.length > 20);
  prova("glossario " + k + ": spiegazione breve", v.d.length <= 230, v.d.length);
}
console.log("parole del glossario usate nei testi: " + toccate.size + " su " + Object.keys(G).length);

/* ---------- cose da osservare ---------- */
function testoReperto(r) {
  const parti = [r.titolo || "", r.etichetta || ""];
  for (const x of r.righe || []) parti.push(Array.isArray(x) ? x.join(" ") : x);
  for (const x of r.corpo || []) parti.push(x);
  return parti.join("\n");
}
for (const s of SCH) for (const r of s.reperti) {
  prova(s.id + ": tipo noto", TIPI.includes(r.tipo), r.tipo);
  prova(s.id + ": etichetta e titolo", !!r.etichetta && !!r.titolo);
  if (r.tipo === "catena") prova(s.id + ": il tipo «catena» chiede la catena", Array.isArray(C.catena) && C.catena.length > 0);
  const n = r.tipo === "catena" ? (C.catena || []).length : (r.righe || []).length;
  for (const d of r.dove || []) prova(s.id + ": riga da guardare esiste", d >= 0 && d < n, d);
  for (const e of r.evidenzia || []) prova(s.id + ": parola da evidenziare presente: " + e, testoReperto(r).includes(e));
}

/* ---------- catena (facoltativa) e finale ---------- */
if (C.catena) {
  prova("catena: almeno 2 passi", C.catena.length >= 2, C.catena.length);
  C.catena.forEach((f, i) => {
    prova("catena " + (i + 1) + ": quando, fase ed effetto", !!f.quando && !!f.fase && !!f.effetto);
    if (f.ultimo) prova("catena: «ultimo» solo sull'ultimo passo", i === C.catena.length - 1, i);
  });
}
const gradi = C.finale.gradi;
prova("gradi: almeno 2", gradi.length >= 2);
prova("gradi: dal più alto al più basso", gradi.every((g, i) => i === 0 || gradi[i - 1].da > g.da));
prova("gradi: il primo non chiede più risposte di quante ce ne sono", gradi[0].da <= N, gradi[0].da);
prova("gradi: l'ultimo parte da zero", gradi[gradi.length - 1].da === 0);

/* ---------- niente indirizzi né dati di persone nei testi ---------- */
const tuttoIlTesto = JSON.stringify(C) + JSON.stringify(G);
prova("nessun indirizzo di rete nei testi", !/https?:\/\//.test(tuttoIlTesto));
prova("nessun indirizzo di posta nei testi", !/[\w.+-]+@[\w-]+\.[a-z]{2,}/i.test(tuttoIlTesto));

/* ---------- regole dei testi (per i giochi in italiano) ---------- */
if (C.gioco.lingua === "it") {
  const testiPiani = [C.apertura.titolo, C.apertura.testo, C.finale.chiusura, ...gradi.map(g => g.testo), ...C.come, ...C.info];
  for (const s of SCH) { testiPiani.push(s.titolo, s.narrazione, s.domanda); if (s.battuta) testiPiani.push(s.battuta.testo); for (const r of s.risposte) testiPiani.push(r.testo, r.perche); }
  for (const f of C.catena || []) testiPiani.push(f.fase, f.effetto, f.nota || "");
  for (const v of Object.values(G)) testiPiani.push(v.d);
  let piuLunga = { n: 0, f: "" };
  for (const t0 of testiPiani) {
    const t = M.senzaSigle(t0);
    prova("niente trattini lunghi", !/[—–]/.test(t), t.slice(0, 50));
    prova("niente trattino come stacco", !/ - /.test(t), t.slice(0, 50));
    prova("accenti giusti", !/\b(perchè|poichè|benchè|affinchè|nè|pò|e')\b/i.test(t), t.slice(0, 50));
    prova("virgolette basse", !/"/.test(t), t.slice(0, 50));
    if (C.info.includes(t0)) continue;            /* le fonti hanno frasi lunghe per forza */
    for (const fr of t.split(/(?<=[.!?:])\s+/)) {
      const n = fr.split(/\s+/).filter(Boolean).length;
      if (n > piuLunga.n) piuLunga = { n, f: fr };
    }
  }
  prova("frasi al massimo di 40 parole", piuLunga.n <= 40, piuLunga.n + ": " + piuLunga.f.slice(0, 80));
  console.log("frase più lunga: " + piuLunga.n + " parole");
}

/* ---------- motore ---------- */
const st = M.nuovo(C, seme(7));
prova("stato nuovo valido", M.valido(st, C));
prova("ordini: permutazioni", st.ordini.every((o, i) => o.slice().sort().join() === SCH[i].risposte.map((_, k) => k).join()));
let cambia = false;
for (let k = 1; k < 30 && !cambia; k++) {
  const a = M.nuovo(C, seme(k));
  cambia = new Set(SCH.map((s, i) => a.ordini[i].indexOf(s.risposte.findIndex(r => r.esito === "giusta")))).size > 1;
}
prova("la giusta non sta sempre nello stesso posto", cambia);
prova("partite diverse, ordini diversi", JSON.stringify(st.ordini) !== JSON.stringify(M.nuovo(C, seme(99)).ordini));

const giusta = i => SCH[i].risposte.findIndex(r => r.esito === "giusta");
const sbagliata = i => SCH[i].risposte.findIndex(r => r.esito !== "giusta");
prova("avanti bloccato prima della risposta giusta", M.avanti(st, C) === false);
const r1 = M.rispondi(st, C, sbagliata(0));
prova("risposta non giusta: esito e perché", r1.esito !== "giusta" && r1.perche.length > 0);
prova("risposta non giusta: un tentativo", st.tentativi[0] === 1);
const r2 = M.rispondi(st, C, sbagliata(0));
prova("stessa risposta di prima: non conta", r2.esito === "ripetuta" && st.tentativi[0] === 1);
const r3 = M.rispondi(st, C, giusta(0));
prova("poi la giusta: risolta ma non al primo colpo", r3.esito === "giusta" && st.risolte[0] && !st.primoColpo[0]);
prova("dopo la giusta non si conta altro", M.rispondi(st, C, sbagliata(0)).esito === "gia" && st.tentativi[0] === 2);
prova("avanti dopo la giusta", M.avanti(st, C) && st.schermata === 1);

/* salvataggio */
const testo = M.serializza(st);
const ricaricato = M.carica(testo, C);
prova("salvataggio e ripresa", !!ricaricato && ricaricato.schermata === 1 && ricaricato.tentativi[0] === 2);
prova("testo rovinato: si ricomincia", M.carica("{rotto", C) === null);
prova("versione diversa: si ricomincia", M.carica(JSON.stringify(Object.assign({}, st, { versione: 0 })), C) === null);
const manomesso = JSON.parse(testo); manomesso.ordini[N - 1] = manomesso.ordini[N - 1].map(() => 0);
prova("ordini manomessi: si ricomincia", M.carica(JSON.stringify(manomesso), C) === null);

/* partita perfetta e partita con un errore per schermata */
function gioca(errori) {
  const s = M.nuovo(C, seme(3));
  for (let i = 0; i < N; i++) {
    if (errori) M.rispondi(s, C, sbagliata(i));
    M.rispondi(s, C, giusta(i));
    M.avanti(s, C);
  }
  return s;
}
const perfetta = gioca(false), p1 = M.punteggio(perfetta);
prova("partita perfetta: tutte al primo colpo, finita", p1.primoColpo === N && p1.tentativi === N && perfetta.finito, JSON.stringify(p1));
prova("partita perfetta: grado più alto", M.grado(C, p1.primoColpo) === gradi[0].testo);
const conErrori = gioca(true), p2 = M.punteggio(conErrori);
prova("un errore per schermata: zero al primo colpo, tentativi doppi", p2.primoColpo === 0 && p2.tentativi === 2 * N, JSON.stringify(p2));
prova("zero al primo colpo: grado più basso", M.grado(C, 0) === gradi[gradi.length - 1].testo);

/* parole fra graffe */
const pz = M.pezzi("Il {RAM} e {la copia|dump}.");
prova("pezzi: parole lette", pz.length === 5 && pz[1].chiave === "ram" && pz[3].testo === "la copia" && pz[3].chiave === "dump");
prova("senza graffe", M.senzaSigle("Il {RAM} e {la copia|dump}.") === "Il RAM e la copia.");

console.log("\nProve passate: " + passate + ", fallite: " + fallite);
process.exit(fallite ? 1 : 0);
