/* Interfaccia. Legge i testi da CONTENUTI, GLOSSARIO e TESTI, lo stato da Motore.
   Qui dentro non c'è nessun testo del gioco: nome, personaggi e scritte stanno in contenuti.js.
   I testi entrano sempre come nodi di testo. I disegni SVG di scene.js (codice fisso)
   passano da DOMParser come documento SVG.
   Collegamenti di prova (non salvano niente): #vai=5  #vai=5:no  #vai=5:ok  #vai=5:reperto  #vai=fine  #vai=copertina */

var App = (function () {
  "use strict";
  var C = CONTENUTI, G = GLOSSARIO, M = Motore, T = TESTI.di(CONTENUTI);
  var IMG = typeof IMMAGINI !== "undefined" ? IMMAGINI : {};
  var K_PARTITA = C.gioco.id + ".partita.v1", K_IMP = C.gioco.id + ".impostazioni.v1";
  var N = C.schermate.length;

  var stato = null, vista = "copertina", prova = false, salvaOk = true;
  var imp = { grande: false, calmo: false };
  var ultimo = null;           /* ultimo esito mostrato: {schermata, esito, perche, primo} */
  var aperte = {};             /* risposte aperte per leggere il perché, nella schermata corrente */
  var app = null, aperto = null, focoPrima = null;

  /* ---------- memoria del dispositivo ---------- */
  function leggi(k) { try { return window.localStorage.getItem(k); } catch (e) { salvaOk = false; return null; } }
  function scrivi(k, v) { if (prova) return; try { window.localStorage.setItem(k, v); } catch (e) { salvaOk = false; } }
  function salva() { scrivi(K_PARTITA, M.serializza(stato)); }
  function salvaImp() { scrivi(K_IMP, JSON.stringify(imp)); }

  /* ---------- costruzione degli elementi ---------- */
  function el(tag, a, figli) {
    var n = document.createElement(tag);
    if (a) for (var k in a) {
      var v = a[k];
      if (v === null || v === undefined || v === false) continue;
      if (k === "class") n.className = v;
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? "" : v);
    }
    metti(n, figli);
    return n;
  }
  function metti(n, f) {
    if (f === null || f === undefined || f === false) return;
    if (Array.isArray(f)) { for (var i = 0; i < f.length; i++) metti(n, f[i]); return; }
    n.appendChild(typeof f === "string" || typeof f === "number" ? document.createTextNode(String(f)) : f);
  }
  function due(n) { return (n < 10 ? "0" : "") + n; }
  function marchio(cls) { return el("span", { class: "marchio " + (cls || "") }, [C.gioco.marchio[0], C.gioco.marchio[1] ? el("span", { class: "due" }, C.gioco.marchio[1]) : null]); }
  function colore(chi) { return "--c:" + C.personaggi[chi].colore; }

  function conSigle(testo) {
    return M.pezzi(testo).map(function (p) {
      if (typeof p === "string") return p;
      return el("button", { type: "button", class: "sigla", "data-sigla": p.chiave, onclick: function (e) { e.stopPropagation(); apriSigla(p.chiave); } }, p.testo);
    });
  }

  function disegnoSvg(chiave) {
    var doc = new DOMParser().parseFromString(SCENE.disegna(chiave), "image/svg+xml");
    return document.importNode(doc.documentElement, true);
  }

  function scena(chiave, s) {
    var box = el("div", { class: "scena" });
    if (IMG[chiave]) box.appendChild(el("img", { src: IMG[chiave], alt: SCENE.alt(chiave), class: "scena-img" }));
    else box.appendChild(el("div", { class: "disegno", role: "img", "aria-label": SCENE.alt(chiave) }, disegnoSvg(chiave)));
    if (!s) return box;
    var p = C.personaggi[s.chi];
    box.appendChild(el("div", { class: "targhetta", style: colore(s.chi) }, [el("b", null, p.nome), el("small", null, p.ruolo)]));
    if (s.quando) box.appendChild(el("div", { class: "orologio", "aria-label": T.momento + ": " + s.quando }, s.quando));
    if (s.reperti.length) {
      var buste = el("div", { class: "buste" });
      var i = C.schermate.indexOf(s);
      s.reperti.forEach(function (r, k) {
        buste.appendChild(el("button", { type: "button", class: "busta", onclick: function () { apriReperto(s, k); } }, [
          el("span", { class: "busta-num" }, T.reperto + " " + due(i + 1) + (s.reperti.length > 1 ? "·" + "AB"[k] : "")),
          el("span", { class: "busta-tit" }, r.etichetta),
          el("span", { class: "busta-apri" }, T.apri)
        ]));
      });
      box.appendChild(buste);
    }
    return box;
  }

  /* ---------- viste ---------- */
  function disegna() {
    if (vista !== "gioco") aperte = {};
    document.documentElement.classList.toggle("grande", imp.grande);
    document.documentElement.classList.toggle("calmo", imp.calmo);
    chiudi();
    app.textContent = "";
    if (vista === "gioco") vistaGioco();
    else if (vista === "fine") vistaFine();
    else vistaCopertina();
    window.scrollTo(0, 0);
  }

  function inCorso() {
    return stato && !stato.finito && (stato.schermata > 0 || stato.tentativi.some(function (t) { return t > 0; }));
  }

  function vistaCopertina() {
    var azioni;
    if (stato && stato.finito) {
      azioni = [el("button", { type: "button", class: "primario", onclick: function () { vista = "fine"; disegna(); } }, T.rivediFinale),
        el("button", { type: "button", class: "secondario", onclick: ricomincia }, T.giocaDiNuovo)];
    } else if (inCorso()) {
      azioni = [el("button", { type: "button", class: "primario", onclick: function () { vista = "gioco"; disegna(); } }, T.riprendi.replace("{n}", stato.schermata + 1).replace("{tot}", N)),
        el("button", { type: "button", class: "secondario", onclick: chiediRicomincia }, T.ricomincia)];
    } else {
      azioni = [el("button", { type: "button", class: "primario", onclick: function () { vista = "gioco"; disegna(); } }, T.inizia)];
    }
    app.appendChild(el("main", { class: "copertina" }, [
      scena("copertina", null),
      el("div", { class: "cop-corpo" }, [
        C.gioco.occhiello ? el("p", { class: "occhiello" }, C.gioco.occhiello) : null,
        el("h1", null, marchio("titolo")),
        C.gioco.sottotitolo ? el("p", { class: "cop-sotto" }, C.gioco.sottotitolo) : null,
        el("h2", { class: "cop-tit" }, C.apertura.titolo),
        el("p", { class: "cop-testo" }, conSigle(C.apertura.testo)),
        el("div", { class: "azioni-col" }, azioni),
        el("div", { class: "link-riga" }, [
          el("button", { type: "button", class: "link", onclick: function () { apriPagina(T.comeSiGioca, C.come); } }, T.comeSiGioca),
          el("button", { type: "button", class: "link", onclick: apriGlossario }, T.glossario),
          el("button", { type: "button", class: "link", onclick: function () { apriPagina(T.informazioni, C.info); } }, T.informazioni)
        ]),
        salvaOk ? null : el("p", { class: "avviso" }, T.nonSalva),
        el("p", { class: "piede" }, T.piede)
      ])
    ]));
  }

  function barra() {
    var tacche = el("span", { class: "tacche", "aria-hidden": "true" });
    for (var i = 0; i < N; i++) {
      var cl = "tacca";
      if (stato.risolte[i]) cl += stato.primoColpo[i] ? " ok" : " poi";
      if (i === stato.schermata && vista === "gioco") cl += " ora";
      tacche.appendChild(el("span", { class: cl }));
    }
    return el("header", { class: "barra" }, [
      el("button", { type: "button", class: "barra-marchio", "aria-label": T.tornaCopertina, onclick: function () { vista = "copertina"; disegna(); } }, marchio()),
      el("div", { class: "progresso", role: "img", "aria-label": vista === "gioco" ? T.schermata.replace("{n}", stato.schermata + 1).replace("{tot}", N) : T.concluso }, [
        el("span", { class: "conta" }, vista === "gioco" ? due(stato.schermata + 1) + "/" + due(N) : T.fine), tacche]),
      el("div", { class: "barra-azioni" }, [
        el("button", { type: "button", class: "tasto", onclick: apriGlossario }, T.glossarioBreve),
        el("button", { type: "button", class: "tasto", "aria-label": T.menu, onclick: apriMenu }, "⋯")
      ])
    ]);
  }

  function vistaGioco() {
    var i = stato.schermata, s = C.schermate[i], p = C.personaggi[s.chi];
    app.appendChild(el("main", { class: "gioco" }, [
      barra(),
      scena(s.scena, s),
      el("article", { class: "diario" }, [
        el("p", { class: "diario-chi", style: colore(s.chi) }, p.nome + " · " + p.ruolo),
        el("h1", { class: "diario-tit" }, s.titolo),
        el("p", { class: "diario-testo" }, conSigle(s.narrazione)),
        s.battuta ? el("blockquote", { class: "battuta", style: colore(s.battuta.chi) }, [el("small", null, C.personaggi[s.battuta.chi].nome), "«" + s.battuta.testo + "»"]) : null,
        s.reperti.length ? el("p", { class: "suggerimento" }, s.reperti.length > 1 ? T.dueReperti : T.unReperto) : null
      ]),
      el("section", { class: "quesito", id: "quesito" })
    ]));
    disegnaQuesito();
  }

  function disegnaQuesito() {
    var box = document.getElementById("quesito");
    if (!box) return;
    box.textContent = "";
    var i = stato.schermata, s = C.schermate[i], ordine = stato.ordini[i], risolta = stato.risolte[i];
    box.appendChild(el("h2", { class: "domanda" }, s.domanda));
    var lista = el("ol", { class: "risposte" });
    ordine.forEach(function (idx, pos) {
      var r = s.risposte[idx], cl = "risposta", provata = stato.provate[i].indexOf(idx) >= 0;
      if (provata) cl += r.esito === "parziale" ? " parz" : " no";
      if (risolta && r.esito === "giusta") cl += " si";
      /* dopo la giusta le altre si possono aprire per leggere il perché: non contano come tentativi */
      var esplorabile = risolta && r.esito !== "giusta", aperta = esplorabile && aperte[idx];
      if (esplorabile) cl += " esplora";
      var li = el("li", null, el("button", {
        type: "button", class: cl, "data-pos": pos, "data-esito": r.esito,
        disabled: risolta ? !esplorabile : provata,
        "aria-expanded": esplorabile ? String(!!aperta) : null,
        onclick: function () { if (esplorabile) { aperte[idx] = !aperte[idx]; disegnaQuesito(); } else rispondi(pos); }
      }, [el("span", { class: "lettera" }, "ABCDEF"[pos]), el("span", { class: "r-testo" }, r.testo),
        esplorabile ? el("span", { class: "perche-no", "aria-hidden": "true" }, aperta ? T.chiudiPerche : T.percheNo) : null]));
      if (aperta) li.appendChild(el("div", { class: "spiega spiega-" + r.esito }, [
        el("b", null, r.esito === "parziale" ? T.parziale : T.percheNonVa), el("p", null, conSigle(r.perche))]));
      lista.appendChild(li);
    });
    box.appendChild(lista);

    var esito = el("div", { class: "esito", id: "esito", "aria-live": "polite", tabindex: "-1" });
    var mostra = ultimo && ultimo.schermata === i ? ultimo : null;
    if (risolta && (!mostra || mostra.esito !== "giusta")) {
      var g = s.risposte.filter(function (r) { return r.esito === "giusta"; })[0];
      mostra = { esito: "giusta", perche: g.perche, primo: stato.primoColpo[i] };
    }
    if (mostra) {
      var titoli = { giusta: mostra.primo ? T.giustaSubito : T.giusta, sbagliata: T.sbagliata, parziale: T.parziale };
      esito.className = "esito esito-" + mostra.esito;
      metti(esito, [el("b", null, titoli[mostra.esito]), el("p", null, conSigle(mostra.perche))]);
      if (mostra.esito !== "giusta") metti(esito, el("p", { class: "esito-poi" }, T.scegliAltra));
      else {
        metti(esito, el("p", { class: "esito-poi" }, T.toccaLeAltre));
        if (s.reperti.length) metti(esito, el("button", { type: "button", class: "secondario stretto", onclick: function () { apriReperto(s, 0); } }, T.guardaIndizio));
      }
    }
    box.appendChild(esito);
    if (risolta) box.appendChild(el("button", { type: "button", class: "primario avanti", id: "avanti", onclick: avanti }, i < N - 1 ? T.avanti : T.vaiAlFinale));
  }

  function rispondi(pos) {
    var i = stato.schermata, idx = stato.ordini[i][pos];
    var r = M.rispondi(stato, C, idx);
    if (r.esito === "giusta" || r.esito === "sbagliata" || r.esito === "parziale") {
      ultimo = { schermata: i, esito: r.esito, perche: r.perche, primo: r.primoColpo };
      salva();
    }
    disegnaQuesito();
    var e = document.getElementById("esito");
    if (e) {
      e.classList.add("entra");
      try { e.scrollIntoView({ behavior: imp.calmo ? "auto" : "smooth", block: "center" }); } catch (x) { e.scrollIntoView(); }
      e.focus({ preventScroll: true });
    }
  }

  function avanti() {
    if (!M.avanti(stato, C)) return;
    ultimo = null;
    aperte = {};
    salva();
    vista = stato.finito ? "fine" : "gioco";
    disegna();
  }

  function vistaFine() {
    var p = M.punteggio(stato);
    /* La catena è facoltativa: una fila di passi in ordine (le fasi di un incidente, i momenti di una procedura). */
    var catena = el("ol", { class: "catena" });
    (C.catena || []).forEach(function (f, k) {
      catena.appendChild(el("li", { class: f.ultimo ? "anello ultimo" : "anello", style: "--k:" + k }, [
        el("span", { class: "anello-quando" }, f.quando),
        el("span", { class: "anello-fase" }, f.fase),
        el("span", { class: "anello-effetto" }, f.effetto),
        f.nota ? el("span", { class: "anello-ferma" }, f.nota) : null
      ]));
    });
    var riepilogo = el("div", { class: "riepilogo" });
    C.schermate.forEach(function (s, i) {
      var opzioni = el("ol", { class: "opzioni" });
      var ordineRiep = s.risposte.map(function (r, idx) { return idx; }).sort(function (a, b) {
        return (s.risposte[a].esito === "giusta" ? 0 : 1) - (s.risposte[b].esito === "giusta" ? 0 : 1) || a - b;
      });
      ordineRiep.forEach(function (idx) {
        var r = s.risposte[idx];
        var tua = stato.provate[i].indexOf(idx) >= 0;
        var segno = r.esito === "giusta" ? "✓" : r.esito === "parziale" ? "~" : "✕";
        opzioni.appendChild(el("li", { class: "opzione opz-" + r.esito + (tua ? " tua" : "") }, [
          el("span", { class: "opz-segno", "aria-hidden": "true" }, segno),
          el("div", null, [
            el("p", { class: "opz-testo" }, [r.testo, tua ? el("small", null, " · " + T.tuaProva) : null]),
            el("p", { class: "opz-perche" }, conSigle(r.perche))
          ])
        ]));
      });
      riepilogo.appendChild(el("details", { class: "voce" }, [
        el("summary", null, [el("span", { class: stato.primoColpo[i] ? "segno ok" : "segno poi" }, stato.primoColpo[i] ? "✓" : String(stato.tentativi[i])), due(i + 1) + " · " + s.titolo]),
        el("p", { class: "voce-dom" }, s.domanda),
        opzioni
      ]));
    });
    app.appendChild(el("main", { class: "fine" }, [
      barra(),
      el("section", { class: "voto" }, [
        el("p", { class: "occhiello" }, T.chiuso),
        el("p", { class: "cifra" }, [String(p.primoColpo), el("small", null, " / " + p.totale)]),
        el("p", { class: "voto-cosa" }, T.votoCosa),
        el("p", { class: "voto-tent" }, T.tentativi.replace("{n}", p.tentativi)),
        el("p", { class: "grado" }, M.grado(C, p.primoColpo))
      ]),
      C.catena && C.catena.length ? el("section", { class: "blocco blocco-catena" }, [el("h2", null, T.catena), catena]) : null,
      el("p", { class: "chiusura" }, conSigle(C.finale.chiusura)),
      el("section", { class: "blocco blocco-riepilogo" }, [el("h2", null, T.rivedi), riepilogo]),
      el("div", { class: "azioni-col" }, [
        el("button", { type: "button", class: "primario", onclick: ricomincia }, T.giocaDiNuovo),
        el("button", { type: "button", class: "secondario", onclick: function () { apriPagina(T.informazioni, C.info); } }, T.informazioni)
      ])
    ]));
  }

  /* ---------- finestre sovrapposte ---------- */
  function apri(contenuto, cls, etichetta) {
    chiudi();
    focoPrima = document.activeElement;
    var foglio = el("div", { class: "foglio " + (cls || ""), role: "dialog", "aria-modal": "true", "aria-label": etichetta }, contenuto);
    var velo = el("div", { class: "velo" }, foglio);
    velo.addEventListener("click", function (e) { if (e.target === velo) chiudi(); });
    document.body.appendChild(velo);
    document.body.classList.add("fermo");
    aperto = velo;
    var x = foglio.querySelector(".chiudi");
    if (x) x.focus();
  }
  function chiudi() {
    if (!aperto) return;
    aperto.remove();
    aperto = null;
    document.body.classList.remove("fermo");
    if (focoPrima && document.body.contains(focoPrima)) focoPrima.focus({ preventScroll: true });
  }
  function testa(titolo, sotto) {
    return el("div", { class: "foglio-testa" }, [
      el("div", null, [sotto ? el("small", null, sotto) : null, el("h2", null, titolo)]),
      el("button", { type: "button", class: "chiudi", "aria-label": T.chiudi, onclick: chiudi }, "✕")
    ]);
  }

  function evidenziato(testo, parole) {
    if (!parole || !parole.length) return [testo];
    var out = [testo];
    parole.forEach(function (w) {
      var nuovo = [];
      out.forEach(function (pz) {
        if (typeof pz !== "string") { nuovo.push(pz); return; }
        var parti = pz.split(w);
        parti.forEach(function (t, j) { if (t) nuovo.push(t); if (j < parti.length - 1) nuovo.push(el("mark", null, w)); });
      });
      out = nuovo;
    });
    return out;
  }

  function apriReperto(s, k) {
    var r = s.reperti[k], i = C.schermate.indexOf(s), risolta = stato.risolte[i];
    var dove = risolta ? (r.dove || []) : [], parole = risolta ? r.evidenzia : null;
    var corpo;
    if (r.tipo === "chiavi" || r.tipo === "email") {
      var dl = el("dl", { class: "kv" });
      r.righe.forEach(function (kv, j) {
        var cl = dove.indexOf(j) >= 0 ? "guarda" : null;
        dl.appendChild(el("dt", { class: cl }, kv[0]));
        dl.appendChild(el("dd", { class: cl }, evidenziato(kv[1], parole)));
      });
      corpo = [dl];
      if (r.corpo) corpo.push(el("div", { class: "email-corpo" }, r.corpo.map(function (t) { return el("p", null, evidenziato(t, parole)); })));
    } else if (r.tipo === "catena") {
      var ol = el("ol", { class: "dia" });
      C.catena.forEach(function (f, j) {
        ol.appendChild(el("li", { class: (f.ultimo ? "rosso " : "") + (dove.indexOf(j) >= 0 ? "guarda" : "") }, [
          el("span", { class: "dia-q" }, f.quando), el("span", null, [el("b", null, f.fase), " → " + f.effetto])
        ]));
      });
      corpo = [ol];
    } else {
      var righe = el("div", { class: "righe" });
      r.righe.forEach(function (t, j) {
        var cl = "riga";
        if (r.rosse && r.rosse.indexOf(j) >= 0) cl += " rossa";
        if (dove.indexOf(j) >= 0) cl += " guarda";
        righe.appendChild(el("div", { class: cl }, evidenziato(t, parole)));
      });
      corpo = [righe];
    }
    apri([
      testa(r.titolo, T.reperto + " " + due(i + 1) + (s.reperti.length > 1 ? "·" + "AB"[k] : "") + " · " + r.etichetta),
      risolta && dove.length ? el("p", { class: "indizio" }, T.indizio) : null,
      el("div", { class: "reperto tipo-" + r.tipo }, corpo),
      s.reperti.length > 1 ? el("button", { type: "button", class: "secondario stretto", onclick: function () { apriReperto(s, 1 - k); } }, k === 0 ? T.apriB : T.tornaA) : null
    ], "foglio-reperto", T.reperto + ": " + r.titolo);
  }

  function apriSigla(chiave) {
    var v = G[chiave];
    if (!v) return;
    apri([testa(v.t, T.parola), el("p", { class: "sigla-testo" }, v.d)], "foglio-sigla", v.t);
  }

  function apriGlossario() {
    var voci = Object.keys(G).sort(function (a, b) { return G[a].t.localeCompare(G[b].t, "it"); });
    apri([testa(T.glossario, T.vociGlossario.replace("{n}", voci.length)),
      el("dl", { class: "glossario" }, voci.map(function (k) { return [el("dt", null, G[k].t), el("dd", null, G[k].d)]; }))
    ], "foglio-lungo", T.glossario);
  }

  function apriPagina(titolo, paragrafi) {
    apri([testa(titolo), el("div", { class: "pagina" }, paragrafi.map(function (t) { return el("p", null, conSigle(t)); }))], "foglio-lungo", titolo);
  }

  function interruttore(etichetta, chiave) {
    return el("label", { class: "interruttore" }, [
      el("input", { type: "checkbox", checked: imp[chiave], onchange: function (e) { imp[chiave] = e.target.checked; salvaImp(); document.documentElement.classList.toggle(chiave, imp[chiave]); } }),
      el("span", null, etichetta)
    ]);
  }

  function apriMenu() {
    apri([testa(T.menu),
      el("div", { class: "menu" }, [
        interruttore(T.testoGrande, "grande"),
        interruttore(T.menoMovimento, "calmo"),
        el("button", { type: "button", class: "secondario", onclick: function () { apriPagina(T.comeSiGioca, C.come); } }, T.comeSiGioca),
        el("button", { type: "button", class: "secondario", onclick: apriGlossario }, T.glossario),
        el("button", { type: "button", class: "secondario", onclick: function () { apriPagina(T.informazioni, C.info); } }, T.informazioni),
        el("button", { type: "button", class: "secondario pericolo", onclick: chiediRicomincia }, T.ricomincia),
        salvaOk ? null : el("p", { class: "avviso" }, T.nonSalvaBreve)
      ])
    ], "foglio-menu", T.menu);
  }

  function chiediRicomincia() {
    apri([testa(T.ricominciaDomanda),
      el("p", { class: "pagina" }, T.ricominciaTesto),
      el("div", { class: "azioni-col" }, [
        el("button", { type: "button", class: "primario pericolo", onclick: ricomincia }, T.ricominciaSi),
        el("button", { type: "button", class: "secondario", onclick: chiudi }, T.ricominciaNo)
      ])
    ], "foglio-menu", T.ricominciaDomanda);
  }

  function ricomincia() {
    stato = M.nuovo(C);
    ultimo = null;
    salva();
    vista = "gioco";
    disegna();
  }

  /* ---------- collegamenti di prova ---------- */
  function daIndirizzo() {
    if (!/^#vai=[a-z0-9]+(:[a-z]+)?$/.test(location.hash)) return false;
    var m = location.hash.slice(5).split(":");
    prova = true;
    stato = M.nuovo(C, function () { return 0.42; });
    if (m[0] === "copertina") { vista = "copertina"; return true; }
    var giusta = function (i) { return C.schermate[i].risposte.findIndex(function (r) { return r.esito === "giusta"; }); };
    var sbagliata = function (i) { return C.schermate[i].risposte.findIndex(function (r) { return r.esito !== "giusta"; }); };
    if (m[0] === "fine") {
      for (var i = 0; i < N; i++) { if (i % 4 === 3) M.rispondi(stato, C, sbagliata(i)); M.rispondi(stato, C, giusta(i)); M.avanti(stato, C); }
      vista = "fine";
      return true;
    }
    var n = Math.max(1, Math.min(N, parseInt(m[0], 10) || 1)) - 1;
    for (var j = 0; j < n; j++) { M.rispondi(stato, C, giusta(j)); M.avanti(stato, C); }
    vista = "gioco";
    ultimo = null;
    if (m[1] === "no" || m[1] === "ok") {
      var r = M.rispondi(stato, C, m[1] === "no" ? sbagliata(n) : giusta(n));
      ultimo = { schermata: n, esito: r.esito, perche: r.perche, primo: r.primoColpo };
    }
    if (m[1] === "reperto") setTimeout(function () { var b = document.querySelector(".busta"); if (b) b.click(); }, 0);
    return true;
  }

  function avvia() {
    app = document.getElementById("app");
    var ti = leggi(K_IMP);
    if (ti) { try { var x = JSON.parse(ti); imp.grande = !!x.grande; imp.calmo = !!x.calmo; } catch (e) { imp = { grande: false, calmo: false }; } }
    if (!daIndirizzo()) {
      var t = leggi(K_PARTITA);
      stato = (t && M.carica(t, C)) || M.nuovo(C);
      vista = "copertina";
    }
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") chiudi(); });
    window.addEventListener("hashchange", function () { if (daIndirizzo()) disegna(); });
    disegna();
  }

  return { avvia: avvia };
})();

document.addEventListener("DOMContentLoaded", App.avvia);
