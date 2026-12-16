/* Scene disegnate dal codice (SVG 500 × 400, cioè 5:4).
   Servono per il prototipo: il gioco si prova subito, senza spendere per le illustrazioni.
   Se in sorgenti/img c'è un'immagine con lo stesso nome della scena (letto.webp), il gioco usa quella.
   In questo esempio le illustrazioni ci sono: per vedere i disegni del codice basta spostare la cartella img.
   Regola: una scena mostrata PRIMA della risposta non deve suggerirla. Niente frecce, aloni o
   colori che indicano l'oggetto giusto: il dispenser è uguale in tutte le scene.
   Ogni scena ha la sua descrizione in ALT, per chi usa un lettore di schermo. */

var SCENE = (function () {
  "use strict";

  var P = { parete: "#e7eef0", parete2: "#d6e1e4", pavimento: "#c9d3cf", ombra: "#0000001a",
    mobile: "#aab9c0", mobile2: "#8497a1", lenzuolo: "#ffffff", coperta: "#9cc3cf", pelle: "#e9cdb8",
    divisa: "#f7fafb", vetro: "#bfe0ee", metallo: "#7c8b93", carta: "#fffdf6" };
  var COLORE = { elena: "#0b6477", paolo: "#8a5a00" };

  function stanza() {
    return '<rect width="500" height="400" fill="' + P.parete + '"/>' +
      '<rect y="292" width="500" height="108" fill="' + P.pavimento + '"/>' +
      '<rect y="288" width="500" height="5" fill="' + P.ombra + '"/>';
  }
  function finestra(x, y, w, h) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4" fill="' + P.vetro + '" stroke="#ffffff" stroke-width="6"/>' +
      '<line x1="' + (x + w / 2) + '" y1="' + y + '" x2="' + (x + w / 2) + '" y2="' + (y + h) + '" stroke="#ffffff" stroke-width="4"/>';
  }
  /* Letto visto di lato, testata a sinistra. «paziente»: "sveglia", "dorme" oppure niente. */
  function letto(x, y, paziente) {
    var s = '<rect x="' + x + '" y="' + (y - 46) + '" width="12" height="96" rx="4" fill="' + P.mobile2 + '"/>' +
      '<rect x="' + (x + 248) + '" y="' + (y - 20) + '" width="10" height="70" rx="4" fill="' + P.mobile2 + '"/>' +
      '<rect x="' + (x + 8) + '" y="' + (y + 8) + '" width="244" height="14" rx="3" fill="' + P.mobile + '"/>' +
      '<rect x="' + (x + 12) + '" y="' + (y - 12) + '" width="236" height="22" rx="8" fill="' + P.lenzuolo + '" stroke="' + P.parete2 + '"/>' +
      '<rect x="' + (x + 18) + '" y="' + (y - 28) + '" width="62" height="20" rx="9" fill="' + P.lenzuolo + '" stroke="' + P.parete2 + '"/>';
    if (paziente) {
      s += '<circle cx="' + (x + 50) + '" cy="' + (y - 36) + '" r="15" fill="' + P.pelle + '"/>' +
        '<path d="M' + (x + 36) + ' ' + (y - 40) + ' q14 -20 29 -2" fill="none" stroke="#b9b4ae" stroke-width="7" stroke-linecap="round"/>';
      if (paziente === "dorme") s += '<path d="M' + (x + 46) + ' ' + (y - 34) + ' h9" stroke="#7a6a5d" stroke-width="2" stroke-linecap="round"/>';
      s += '<path d="M' + (x + 70) + ' ' + (y - 14) + ' q60 -26 176 -4 v14 h-176 z" fill="' + P.coperta + '"/>';
    } else {
      s += '<rect x="' + (x + 90) + '" y="' + (y - 14) + '" width="156" height="14" rx="5" fill="' + P.coperta + '"/>';
    }
    return s + '<circle cx="' + (x + 22) + '" cy="' + (y + 54) + '" r="6" fill="' + P.metallo + '"/><circle cx="' + (x + 240) + '" cy="' + (y + 54) + '" r="6" fill="' + P.metallo + '"/>';
  }
  /* Persona in piedi: i piedi stanno in (x, y). Il colore del bordo dice chi è. */
  function persona(x, y, s, chi, capelli) {
    var c = COLORE[chi] || "#56636b";
    var g = '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">';
    g += '<rect x="-16" y="-78" width="13" height="78" rx="5" fill="' + P.divisa + '" stroke="' + c + '" stroke-width="2.5"/>';
    g += '<rect x="3" y="-78" width="13" height="78" rx="5" fill="' + P.divisa + '" stroke="' + c + '" stroke-width="2.5"/>';
    g += '<path d="M-30 -74 C-30 -132 -20 -146 0 -148 C20 -146 30 -132 30 -74 Z" fill="' + P.divisa + '" stroke="' + c + '" stroke-width="2.5"/>';
    g += '<rect x="-7" y="-160" width="14" height="16" fill="' + P.pelle + '"/>';
    g += '<circle cx="0" cy="-176" r="20" fill="' + P.pelle + '" stroke="' + c + '" stroke-width="2.5"/>';
    if (capelli === "coda") g += '<path d="M-20 -180 C-18 -204 18 -204 20 -180" fill="none" stroke="' + c + '" stroke-width="7" stroke-linecap="round"/><path d="M18 -186 C36 -178 34 -156 26 -146" fill="none" stroke="' + c + '" stroke-width="6" stroke-linecap="round"/>';
    else g += '<path d="M-19 -182 C-16 -202 16 -202 19 -182" fill="none" stroke="' + c + '" stroke-width="7" stroke-linecap="round"/>';
    return g + '</g>';
  }
  function dispenser(x, y) {
    return '<rect x="' + (x - 13) + '" y="' + (y - 8) + '" width="26" height="8" rx="2" fill="' + P.mobile2 + '"/>' +
      '<rect x="' + (x - 10) + '" y="' + y + '" width="20" height="34" rx="4" fill="#ffffff" stroke="' + P.mobile2 + '" stroke-width="2"/>' +
      '<rect x="' + (x - 4) + '" y="' + (y + 34) + '" width="8" height="6" fill="' + P.mobile2 + '"/>';
  }
  function cartello(x, y) {
    var s = '<rect x="' + x + '" y="' + y + '" width="62" height="80" rx="3" fill="' + P.carta + '" stroke="' + P.mobile + '" stroke-width="2"/>';
    for (var i = 0; i < 5; i++) s += '<circle cx="' + (x + 11) + '" cy="' + (y + 14 + i * 14) + '" r="4" fill="' + P.mobile + '"/><rect x="' + (x + 20) + '" y="' + (y + 11 + i * 14) + '" width="32" height="5" rx="2" fill="' + P.parete2 + '"/>';
    return s;
  }
  function carrello(x, y) {
    return '<rect x="' + x + '" y="' + (y - 70) + '" width="110" height="8" rx="3" fill="' + P.mobile2 + '"/>' +
      '<rect x="' + x + '" y="' + (y - 34) + '" width="110" height="8" rx="3" fill="' + P.mobile2 + '"/>' +
      '<rect x="' + (x + 4) + '" y="' + (y - 70) + '" width="6" height="62" fill="' + P.metallo + '"/><rect x="' + (x + 100) + '" y="' + (y - 70) + '" width="6" height="62" fill="' + P.metallo + '"/>' +
      '<circle cx="' + (x + 12) + '" cy="' + (y - 4) + '" r="7" fill="' + P.metallo + '"/><circle cx="' + (x + 98) + '" cy="' + (y - 4) + '" r="7" fill="' + P.metallo + '"/>' +
      '<rect x="' + (x + 18) + '" y="' + (y - 84) + '" width="34" height="14" rx="3" fill="#ffffff" stroke="' + P.mobile + '"/>' +
      '<rect x="' + (x + 60) + '" y="' + (y - 92) + '" width="14" height="22" rx="3" fill="#ffffff" stroke="' + P.mobile + '"/>' +
      '<rect x="' + (x + 80) + '" y="' + (y - 80) + '" width="20" height="10" rx="2" fill="' + P.coperta + '"/>';
  }
  function comodino(x, y) {
    return '<rect x="' + x + '" y="' + (y - 78) + '" width="70" height="78" rx="4" fill="' + P.mobile + '"/>' +
      '<rect x="' + (x + 6) + '" y="' + (y - 66) + '" width="58" height="24" rx="3" fill="' + P.parete + '"/><rect x="' + (x + 6) + '" y="' + (y - 36) + '" width="58" height="28" rx="3" fill="' + P.parete + '"/>' +
      '<rect x="' + (x + 10) + '" y="' + (y - 98) + '" width="14" height="20" rx="3" fill="' + P.vetro + '"/><rect x="' + (x + 32) + '" y="' + (y - 86) + '" width="28" height="8" rx="2" fill="#ffffff" stroke="' + P.mobile2 + '"/>';
  }
  function asta(x, y) {
    return '<rect x="' + (x - 2) + '" y="' + (y - 230) + '" width="4" height="230" fill="' + P.metallo + '"/>' +
      '<path d="M' + (x - 22) + ' ' + y + ' h44" stroke="' + P.metallo + '" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M' + (x - 16) + ' ' + (y - 228) + ' h32" stroke="' + P.metallo + '" stroke-width="4" stroke-linecap="round"/>' +
      '<rect x="' + (x + 4) + '" y="' + (y - 224) + '" width="20" height="34" rx="6" fill="#ffffff" stroke="' + P.mobile2 + '" stroke-width="2"/>';
  }
  function lavandino(x, y) {
    return '<rect x="' + (x - 6) + '" y="' + (y - 150) + '" width="112" height="84" rx="6" fill="' + P.vetro + '" stroke="#ffffff" stroke-width="6"/>' +
      '<path d="M' + x + ' ' + (y - 40) + ' h100 l-8 26 h-84 z" fill="#ffffff" stroke="' + P.mobile + '" stroke-width="2"/>' +
      '<rect x="' + (x + 42) + '" y="' + (y - 14) + '" width="16" height="14" fill="' + P.mobile + '"/>' +
      '<path d="M' + (x + 50) + ' ' + (y - 40) + ' v-16 h18" fill="none" stroke="' + P.metallo + '" stroke-width="6" stroke-linecap="round"/>' +
      '<rect x="' + (x + 84) + '" y="' + (y - 62) + '" width="14" height="22" rx="4" fill="' + P.coperta + '"/>';
  }
  function piastrelle() {
    var s = '<rect width="500" height="400" fill="' + P.parete + '"/>';
    for (var x = 0; x <= 500; x += 50) s += '<line x1="' + x + '" y1="0" x2="' + x + '" y2="292" stroke="' + P.parete2 + '" stroke-width="2"/>';
    for (var y = 42; y < 292; y += 50) s += '<line x1="0" y1="' + y + '" x2="500" y2="' + y + '" stroke="' + P.parete2 + '" stroke-width="2"/>';
    return s + '<rect y="292" width="500" height="108" fill="' + P.pavimento + '"/><rect y="288" width="500" height="5" fill="' + P.ombra + '"/>';
  }

  /* Tutto quello che conta sta fra x = 50 e x = 430: sugli schermi larghi la scena è quadrata
     e i due bordi laterali restano fuori. */
  var D = {
    copertina: function () {
      return stanza() + finestra(60, 50, 120, 110) + cartello(206, 70) + dispenser(300, 120) + letto(50, 290, null) +
        persona(338, 386, 1.16, "paolo", "corti") + persona(404, 392, 1.1, "elena", "coda");
    },
    letto: function () {
      return stanza() + finestra(60, 46, 110, 100) + cartello(196, 62) + dispenser(290, 118) + letto(50, 286, "sveglia") +
        carrello(318, 372) + persona(392, 394, 1.12, "elena", "coda");
    },
    carrello: function () {
      return stanza() + finestra(60, 46, 110, 100) + dispenser(200, 118) + letto(50, 286, "sveglia") + asta(302, 368) +
        carrello(320, 378) + persona(252, 394, 1.14, "paolo", "corti");
    },
    bagno: function () {
      return piastrelle() + lavandino(70, 300) + dispenser(232, 150) +
        '<rect x="286" y="150" width="60" height="26" rx="4" fill="#ffffff" stroke="' + P.mobile + '" stroke-width="2"/>' +
        '<rect x="304" y="176" width="24" height="30" fill="' + P.carta + '" stroke="' + P.mobile + '"/>' +
        persona(392, 392, 1.14, "elena", "coda");
    },
    comodino: function () {
      return stanza() + finestra(60, 46, 110, 100) + dispenser(214, 118) + letto(50, 286, "dorme") + asta(336, 352) +
        comodino(316, 346) + persona(404, 394, 1.08, "elena", "coda");
    }
  };

  /* Le descrizioni valgono per quello che il gioco mostra davvero: qui le illustrazioni di sorgenti/img.
     Se cambi un'immagine, o togli le illustrazioni e torni ai disegni del codice, riscrivile. */
  var ALT = {
    copertina: "Una stanza d'ospedale luminosa con il letto rifatto. Paolo, il tutor, a braccia conserte, ed Elena, la studentessa, con una cartellina, in piedi accanto al letto.",
    letto: "Elena in piedi vicino al letto con il bracciale della pressione in mano. La signora Rosa è a letto, sveglia. Sulla parete ci sono un cartello con cinque icone di mani e un dispenser.",
    carrello: "Paolo accanto al letto della signora Rosa, con le mani aperte sopra il carrello con il materiale pronto. Elena è un passo indietro e lo guarda.",
    bagno: "Elena in bagno guarda il palmo aperto di una mano; nell'altra tiene un guanto strappato. Da un lato c'è un dispenser a muro, dall'altro il lavandino con il sapone.",
    comodino: "La signora Rosa dorme. Elena, accanto al letto, posa un bicchiere sul comodino e tiene l'altra mano sulla sponda. Vicino ci sono l'asta della flebo e il dispenser a muro."
  };

  function disegna(chiave) {
    var f = D[chiave] || D.copertina;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 400" preserveAspectRatio="xMidYMid slice" role="presentation" focusable="false">' + f() + "</svg>";
  }

  return { disegna: disegna, alt: function (k) { return ALT[k] || ""; }, chiavi: Object.keys(D) };
})();

if (typeof module !== "undefined") module.exports = SCENE;
