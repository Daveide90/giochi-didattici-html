/* Motore del gioco: non dipende dai contenuti.
   Stato della partita, risposte mescolate, tentativi, punteggio, salvataggio.
   Non tocca la pagina: si prova da solo con node (test/prova_motore.js). */

var Motore = (function () {
  "use strict";

  var VERSIONE = 1;

  function mescola(n, caso) {
    var a = [];
    for (var i = 0; i < n; i++) a.push(i);
    for (var j = n - 1; j > 0; j--) {
      var k = Math.floor(caso() * (j + 1));
      var t = a[j]; a[j] = a[k]; a[k] = t;
    }
    return a;
  }

  /* Nuova partita. «caso» è una funzione che dà numeri fra 0 e 1 (Math.random). */
  function nuovo(contenuti, caso) {
    caso = caso || Math.random;
    var s = contenuti.schermate;
    return {
      versione: VERSIONE,
      schermata: 0,
      finito: false,
      ordini: s.map(function (x) { return mescola(x.risposte.length, caso); }),
      tentativi: s.map(function () { return 0; }),
      provate: s.map(function () { return []; }),
      risolte: s.map(function () { return false; }),
      primoColpo: s.map(function () { return false; })
    };
  }

  /* Risposta data con l'indice ORIGINALE (quello di contenuti.js, non quello a schermo). */
  function rispondi(stato, contenuti, indice) {
    var i = stato.schermata;
    var r = contenuti.schermate[i].risposte[indice];
    if (!r) return { esito: "nessuna" };
    if (stato.risolte[i]) return { esito: "gia", perche: r.perche };
    if (stato.provate[i].indexOf(indice) >= 0) return { esito: "ripetuta", perche: r.perche };
    stato.tentativi[i] += 1;
    if (r.esito === "giusta") {
      stato.risolte[i] = true;
      stato.primoColpo[i] = stato.tentativi[i] === 1;
    } else {
      stato.provate[i].push(indice);
    }
    return { esito: r.esito, perche: r.perche, primoColpo: stato.primoColpo[i] };
  }

  function avanti(stato, contenuti) {
    if (!stato.risolte[stato.schermata]) return false;
    if (stato.schermata < contenuti.schermate.length - 1) stato.schermata += 1;
    else stato.finito = true;
    return true;
  }

  function punteggio(stato) {
    var primo = 0, tot = 0;
    for (var i = 0; i < stato.tentativi.length; i++) {
      if (stato.primoColpo[i]) primo += 1;
      tot += stato.tentativi[i];
    }
    return { primoColpo: primo, tentativi: tot, totale: stato.tentativi.length };
  }

  function grado(contenuti, primoColpo) {
    var g = contenuti.finale.gradi;
    for (var i = 0; i < g.length; i++) if (primoColpo >= g[i].da) return g[i].testo;
    return g[g.length - 1].testo;
  }

  /* Controlla uno stato letto dalla memoria: se non torna, meglio ricominciare. */
  function valido(stato, contenuti) {
    var n = contenuti.schermate.length;
    if (!stato || stato.versione !== VERSIONE) return false;
    if (typeof stato.schermata !== "number" || stato.schermata < 0 || stato.schermata >= n) return false;
    var campi = ["ordini", "tentativi", "provate", "risolte", "primoColpo"];
    for (var c = 0; c < campi.length; c++) {
      if (!Array.isArray(stato[campi[c]]) || stato[campi[c]].length !== n) return false;
    }
    for (var i = 0; i < n; i++) {
      var m = contenuti.schermate[i].risposte.length;
      var o = stato.ordini[i];
      if (o.length !== m) return false;
      var visti = {};
      for (var j = 0; j < m; j++) {
        if (typeof o[j] !== "number" || o[j] < 0 || o[j] >= m || visti[o[j]]) return false;
        visti[o[j]] = true;
      }
    }
    return true;
  }

  function serializza(stato) { return JSON.stringify(stato); }

  function carica(testo, contenuti) {
    try {
      var s = JSON.parse(testo);
      return valido(s, contenuti) ? s : null;
    } catch (e) { return null; }
  }

  /* Divide un testo nei pezzi normali e nelle sigle fra graffe.
     «Il {RAM} e {la copia|dump}» -> ["Il ", {testo:"RAM", chiave:"ram"}, " e ", {testo:"la copia", chiave:"dump"}] */
  function pezzi(testo) {
    var out = [], ultimo = 0;
    testo.replace(/\{([^{}|]+)(?:\|([^{}]+))?\}/g, function (tutto, vis, chiave, pos) {
      if (pos > ultimo) out.push(testo.slice(ultimo, pos));
      out.push({ testo: vis, chiave: (chiave || vis).toLowerCase() });
      ultimo = pos + tutto.length;
      return tutto;
    });
    if (ultimo < testo.length) out.push(testo.slice(ultimo));
    return out;
  }

  function senzaSigle(testo) {
    return pezzi(testo).map(function (p) { return typeof p === "string" ? p : p.testo; }).join("");
  }

  return {
    VERSIONE: VERSIONE, mescola: mescola, nuovo: nuovo, rispondi: rispondi, avanti: avanti,
    punteggio: punteggio, grado: grado, valido: valido, serializza: serializza, carica: carica,
    pezzi: pezzi, senzaSigle: senzaSigle
  };
})();

if (typeof module !== "undefined") module.exports = Motore;
