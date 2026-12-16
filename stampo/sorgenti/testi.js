/* Le scritte dell'interfaccia che non dipendono dal gioco: pulsanti, avvisi, titoli delle finestre.
   Ogni gioco può cambiarne una o più scrivendo le stesse chiavi in CONTENUTI.testi.
   Le graffe {n} e {tot} sono numeri messi dal programma. */

var TESTI = (function () {
  "use strict";

  var BASE = {
    inizia: "Inizia",
    riprendi: "Riprendi dalla schermata {n} di {tot}",
    ricomincia: "Ricomincia da capo",
    rivediFinale: "Rivedi il finale",
    giocaDiNuovo: "Gioca di nuovo",
    comeSiGioca: "Come si gioca",
    glossario: "Glossario",
    glossarioBreve: "Parole",
    parola: "Parola",
    vociGlossario: "{n} parole spiegate",
    informazioni: "Informazioni",
    menu: "Menu",
    chiudi: "Chiudi",
    tornaCopertina: "Torna alla copertina",
    piede: "Funziona senza rete · nessun dato raccolto",
    nonSalva: "Questo modo di aprire il file non permette di salvare i progressi: il gioco funziona, ma se lo chiudi riparte da capo.",
    nonSalvaBreve: "I progressi non si possono salvare con questo modo di aprire il file.",
    schermata: "Schermata {n} di {tot}",
    concluso: "Percorso concluso",
    fine: "fine",
    momento: "Momento",
    reperto: "Da osservare",
    apri: "Apri",
    unReperto: "C'è una cosa da osservare: aprila prima di rispondere.",
    dueReperti: "Ci sono due cose da osservare: aprile prima di rispondere.",
    apriB: "Apri la seconda",
    tornaA: "Torna alla prima",
    indizio: "Evidenziato: dove stava l'indizio.",
    guardaIndizio: "Guarda dove stava l'indizio",
    giustaSubito: "Esatto, al primo colpo.",
    giusta: "Giusta.",
    sbagliata: "Non è questa.",
    parziale: "Utile, ma non la più efficace.",
    percheNonVa: "Perché non va.",
    percheNo: "perché no?",
    chiudiPerche: "chiudi",
    scegliAltra: "Scegli un'altra risposta.",
    toccaLeAltre: "Tocca le altre risposte per leggere perché non andavano.",
    avanti: "Avanti",
    vaiAlFinale: "Vai al finale",
    chiuso: "Fine del percorso",
    votoCosa: "risposte giuste al primo tentativo",
    tentativi: "{n} tentativi in tutto",
    catena: "I passi in fila",
    rivedi: "Rivedi le risposte",
    tuaProva: "la tua prova",
    testoGrande: "Testo più grande",
    menoMovimento: "Meno movimento",
    ricominciaDomanda: "Ricominciare da capo?",
    ricominciaTesto: "La partita in corso si cancella e le risposte vengono rimescolate.",
    ricominciaSi: "Sì, ricomincia",
    ricominciaNo: "No, torna indietro"
  };

  /* Le scritte di un gioco: quelle di base, più quelle che il gioco ha cambiato. */
  function di(contenuti) {
    var t = {}, k, sue = (contenuti && contenuti.testi) || {};
    for (k in BASE) t[k] = BASE[k];
    for (k in sue) if (Object.prototype.hasOwnProperty.call(BASE, k)) t[k] = sue[k];
    return t;
  }

  return { BASE: BASE, di: di };
})();

if (typeof module !== "undefined") module.exports = TESTI;
