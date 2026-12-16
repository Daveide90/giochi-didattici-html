/* Contenuti del gioco: unica origine di tutti i testi.
   Per fare un gioco nuovo si riscrive questo file (e glossario.js e scene.js); il resto non si tocca.

   Regole:
   - le parole fra graffe diventano parole da toccare: {zona del paziente} cerca «zona del paziente»
     nel glossario, {dispenser|frizione alcolica} mostra «dispenser» e cerca «frizione alcolica»;
   - niente graffe nelle domande e nel testo delle risposte;
   - ogni schermata ha una sola risposta «giusta»; le altre sono «sbagliata» o «parziale»;
   - ogni risposta ha il suo perché, anche quella giusta;
   - le cose da osservare (reperti) non devono suggerire la risposta: «dove» ed «evidenzia»
     si accendono solo DOPO la risposta giusta.

   Questo esempio: «Cinque momenti», l'igiene delle mani. Storia e persone sono inventate.
   Le fonti sono elencate in «info». */

var CONTENUTI = {
  gioco: {
    id: "cinque-momenti",                       /* nome usato per salvare la partita sul dispositivo */
    marchio: ["Cinque ", "momenti"],            /* il secondo pezzo prende il colore del gioco; lo spazio, se serve, si scrive qui */
    occhiello: "Reparto di medicina · primo tirocinio",
    sottotitolo: "l'igiene delle mani",
    titolo: "Cinque momenti · l'igiene delle mani",
    descrizione: "Gioco didattico d'esempio sui cinque momenti per l'igiene delle mani: 5 decisioni, senza rete, in italiano.",
    lingua: "it",
    coloreTema: "#f6f4ee",
    badge: "Testi, illustrazioni, verifica delle fonti e codice preparati con l'aiuto dell'intelligenza artificiale · funziona senza rete"
  },

  /* Scritte dell'interfaccia cambiate per questo gioco. L'elenco completo è in testi.js. */
  testi: {
    inizia: "Inizia il turno",
    concluso: "Turno concluso",
    chiuso: "Turno finito",
    catena: "I cinque momenti in fila",
    unReperto: "C'è un cartello da leggere: aprilo prima di rispondere."
  },

  personaggi: {
    elena: { nome: "Elena", ruolo: "studentessa OSS al primo tirocinio", colore: "#0b6477" },
    paolo: { nome: "Paolo", ruolo: "infermiere, il suo tutor", colore: "#8a5a00" }
  },

  apertura: {
    titolo: "Un turno, cinque momenti",
    testo: "È il primo giorno di tirocinio di Elena. Paolo, il suo tutor, le affida la signora Rosa. Cinque situazioni, cinque decisioni sulle mani. Se sbagli, scopri perché e riprovi."
  },

  schermate: [
    {
      id: "prima", chi: "elena", scena: "letto", quando: "Ore 8:10",
      titolo: "Prima di toccare",
      narrazione: "Elena entra nella stanza 4 spingendo il carrello. Deve misurare la pressione alla signora Rosa. Nel corridoio ha toccato il carrello, la maniglia e il telefono di reparto. Il {dispenser|frizione alcolica} è accanto al letto.",
      battuta: { chi: "paolo", testo: "Guarda il cartello vicino alla porta, poi decidi." },
      reperti: [{
        tipo: "elenco", etichetta: "Cartello", titolo: "I cinque momenti per l'igiene delle mani",
        righe: [
          "1 · Prima di toccare il paziente",
          "2 · Prima di una manovra pulita o asettica",
          "3 · Dopo il rischio di contatto con liquidi biologici",
          "4 · Dopo aver toccato il paziente",
          "5 · Dopo aver toccato ciò che sta attorno al paziente"
        ],
        dove: [0]
      }],
      domanda: "Che cosa fa Elena prima di mettere il bracciale alla signora Rosa?",
      risposte: [
        { testo: "Si friziona le mani con la soluzione alcolica, adesso, accanto al letto.", esito: "giusta",
          perche: "È il primo momento: prima di toccare il paziente. Le mani di Elena hanno toccato carrello, maniglia e telefono. La frizione qui, subito prima del contatto, evita di portare quei microbi sulla paziente." },
        { testo: "Indossa un paio di guanti puliti e comincia.", esito: "sbagliata",
          perche: "I guanti non sostituiscono l'igiene delle mani. L'indicazione di igienizzarle prima del contatto con il paziente resta, anche quando poi si indossano i guanti." },
        { testo: "Niente: si è lavata le mani all'inizio del turno.", esito: "sbagliata",
          perche: "Da allora ha toccato carrello, maniglia e telefono. Le mani raccolgono microbi anche dagli oggetti, senza che si veda niente." },
        { testo: "Misura la pressione e si igienizza le mani dopo.", esito: "sbagliata",
          perche: "L'igiene dopo serve, ed è un altro momento. Ma non toglie i microbi che Elena ha sulle mani adesso, prima di toccare la signora Rosa." }
      ]
    },
    {
      id: "manovra", chi: "paolo", scena: "carrello", quando: "Ore 8:40",
      titolo: "Prima di una manovra pulita",
      narrazione: "Paolo deve mettere un {ago cannula|catetere venoso periferico} alla signora Rosa. Si è frizionato le mani entrando. Poi ha sistemato il cuscino, ha alzato la sponda del letto e ha cercato la vena sul braccio. Il materiale è pronto sul carrello.",
      battuta: { chi: "elena", testo: "Le mani le hai già igienizzate quando sei entrato. Vale ancora?" },
      reperti: [],
      domanda: "Che cosa fa Paolo subito prima di inserire l'ago cannula?",
      risposte: [
        { testo: "Si friziona di nuovo le mani, subito prima della manovra.", esito: "giusta",
          perche: "È il secondo momento: prima di una manovra pulita o asettica. Dopo la prima igiene Paolo ha toccato cuscino, sponda e pelle. Inserire un catetere venoso periferico è una delle manovre che chiedono mani appena igienizzate." },
        { testo: "Niente: le ha igienizzate entrando nella stanza.", esito: "sbagliata",
          perche: "Quella igiene valeva per il primo contatto. Nel frattempo le mani hanno toccato il cuscino, la sponda e la pelle della paziente. Prima di una manovra invasiva vanno igienizzate di nuovo." },
        { testo: "Indossa i guanti senza frizionarsi: i guanti bastano.", esito: "sbagliata",
          perche: "I guanti non sostituiscono l'igiene delle mani. L'indicazione è igienizzarle prima di inserire un dispositivo invasivo, anche quando poi si indossano i guanti." },
        { testo: "Inserisce l'ago e si igienizza le mani alla fine.", esito: "sbagliata",
          perche: "Alla fine servirà, perché c'è il rischio di contatto con il sangue: è il terzo momento. Ma non sostituisce l'igiene prima della manovra, che è un'indicazione a sé." }
      ]
    },
    {
      id: "liquidi", chi: "elena", scena: "bagno", quando: "Ore 9:15",
      titolo: "Dopo i liquidi biologici",
      narrazione: "Elena svuota la sacca delle urine della signora Rosa. Mentre sfila i guanti, uno si strappa. Sul palmo ha una macchia bagnata che si vede bene. Il lavandino è a due passi, il {dispenser|frizione alcolica} anche.",
      reperti: [],
      domanda: "Qual è la scelta più efficace adesso?",
      risposte: [
        { testo: "Si lava le mani con acqua e sapone.", esito: "giusta",
          perche: "È il terzo momento: dopo il rischio di contatto con un {liquido biologico}. E quando le mani sono visibilmente sporche, o contaminate da sangue o altri liquidi, l'indicazione è lavarle con acqua e sapone." },
        { testo: "Si friziona le mani con la soluzione alcolica.", esito: "parziale",
          perche: "L'igiene serve proprio adesso, quindi il momento è giusto. Ma la {frizione alcolica} è la scelta di tutti i giorni per mani che non sono visibilmente sporche. Con una macchia che si vede, l'indicazione è acqua e sapone." },
        { testo: "Asciuga la macchia con la carta e prosegue il giro.", esito: "sbagliata",
          perche: "Togliere quello che si vede non è igiene delle mani. Dopo il contatto con urine o altri liquidi biologici le mani vanno igienizzate. Qui, con lo sporco visibile, vanno lavate con acqua e sapone." },
        { testo: "Indossa subito un paio di guanti nuovi sopra la mano sporca.", esito: "sbagliata",
          perche: "I guanti non sostituiscono l'igiene delle mani. Dopo aver tolto i guanti le mani vanno igienizzate: possono contaminarsi proprio mentre li sfili, come è appena successo." }
      ]
    },
    {
      id: "dopo", chi: "elena", scena: "letto", quando: "Ore 10:05",
      titolo: "Dopo aver toccato",
      narrazione: "Elena e Paolo aiutano la signora Rosa a girarsi sul fianco e le sistemano la coperta. Le mani di Elena sembrano pulite. Nella stanza accanto suona un campanello.",
      reperti: [],
      domanda: "Che cosa fa Elena prima di uscire dalla stanza?",
      risposte: [
        { testo: "Si friziona le mani prima di andare dall'altro paziente.", esito: "giusta",
          perche: "È il quarto momento: dopo aver toccato il paziente. Anche la pelle integra lascia microbi sulle mani, per esempio quando si aiuta una persona a muoversi. Igienizzarle qui evita di portarli nella stanza accanto." },
        { testo: "Va subito a rispondere: le mani sono pulite, non ha toccato liquidi.", esito: "sbagliata",
          perche: "Le mani si contaminano anche toccando la pelle integra, senza che si veda niente. Sollevare o girare un paziente è proprio uno dei casi in cui dopo serve l'igiene." },
        { testo: "Si igienizza le mani quando arriva dall'altro paziente.", esito: "sbagliata",
          perche: "Quella sarà l'igiene prima di toccare il paziente successivo, e serve anche lei. Ma nel tragitto Elena toccherà maniglie e campanello con le mani di adesso. Il quarto momento si fa qui, prima di lasciare la paziente." },
        { testo: "Si lava con acqua e sapone, perché la frizione alcolica vale meno.", esito: "parziale",
          perche: "Lavarsi va bene, ma la ragione non regge. Se le mani non sono visibilmente sporche la {frizione alcolica} è la scelta di tutti i giorni: richiede meno tempo, è più efficace contro i microbi e irrita meno la pelle." }
      ]
    },
    {
      id: "attorno", chi: "elena", scena: "comodino", quando: "Ore 11:30",
      titolo: "Attorno al paziente",
      narrazione: "La signora Rosa dorme. Elena non la tocca: riordina il comodino, abbassa la sponda del letto e sposta l'asta della flebo. Poi deve andare a prendere le lenzuola pulite in magazzino.",
      reperti: [{
        tipo: "elenco", etichetta: "Cartello", titolo: "I cinque momenti per l'igiene delle mani",
        righe: [
          "1 · Prima di toccare il paziente",
          "2 · Prima di una manovra pulita o asettica",
          "3 · Dopo il rischio di contatto con liquidi biologici",
          "4 · Dopo aver toccato il paziente",
          "5 · Dopo aver toccato ciò che sta attorno al paziente"
        ],
        dove: [4]
      }],
      domanda: "Serve l'igiene delle mani, anche se Elena non ha toccato la paziente?",
      risposte: [
        { testo: "Sì: si friziona le mani prima di allontanarsi dal letto.", esito: "giusta",
          perche: "È il quinto momento: dopo aver toccato ciò che sta attorno al paziente. Comodino, sponda e asta fanno parte della {zona del paziente}: le mani si contaminano anche lì, senza toccare la persona." },
        { testo: "No: l'igiene serve solo quando si tocca la persona.", esito: "sbagliata",
          perche: "Le mani si contaminano anche toccando gli oggetti vicini al paziente, comprese le apparecchiature. Per questo il contatto con ciò che lo circonda è un momento a sé." },
        { testo: "No: basta farla quando torna con le lenzuola.", esito: "sbagliata",
          perche: "Al ritorno servirà di nuovo, prima di toccare letto e paziente. Ma intanto Elena porterebbe in magazzino, sulle mani, i microbi presi da comodino e sponda." },
        { testo: "Sì, ma solo se le mani sembrano sporche.", esito: "sbagliata",
          perche: "L'aspetto delle mani decide come igienizzarle, non se farlo. Sporche in modo visibile: acqua e sapone. Pulite all'aspetto: frizione alcolica. Il momento resta lo stesso." }
      ]
    }
  ],

  /* Facoltativa: una fila di passi in ordine, mostrata nel finale (e nelle cose da osservare
     di tipo «catena»). «ultimo: true» colora di rosso l'anello finale. Se non serve, si toglie. */
  catena: [
    { quando: "1", fase: "Prima di toccare il paziente", effetto: "Misurare la pressione, dopo aver toccato carrello e maniglia.", nota: "" },
    { quando: "2", fase: "Prima di una manovra pulita o asettica", effetto: "Inserire l'ago cannula, dopo aver toccato cuscino, sponda e pelle.", nota: "" },
    { quando: "3", fase: "Dopo il rischio di contatto con liquidi biologici", effetto: "Svuotare la sacca delle urine.", nota: "mani visibilmente sporche: acqua e sapone" },
    { quando: "4", fase: "Dopo aver toccato il paziente", effetto: "Aiutare la paziente a girarsi sul fianco.", nota: "" },
    { quando: "5", fase: "Dopo aver toccato ciò che sta attorno al paziente", effetto: "Riordinare comodino, sponda e asta della flebo.", nota: "" }
  ],

  come: [
    "Ogni schermata è un momento del turno: leggi che cosa succede e scegli una delle quattro risposte.",
    "Dove c'è un cartello da leggere, aprilo prima di rispondere. Le parole sottolineate si toccano: compare una spiegazione breve. L'elenco completo è nel glossario.",
    "Se sbagli, leggi perché e riprovi: la risposta già scelta resta barrata. Dopo la risposta giusta puoi aprire le altre e leggere perché non andavano.",
    "Alla fine conta quante risposte hai dato giuste al primo tentativo, e quanti tentativi hai fatto in tutto."
  ],

  info: [
    "Storia e persone sono inventate.",
    "I contenuti vengono da fonti lette il 16/12/2026. Per intero: Mathur P. Hand hygiene: back to the basics of infection control. Indian J Med Res 2011;134:611-20, PMID 22199099, DOI 10.4103/0971-5916.90985 (rassegna narrativa, accesso aperto). Solo i riassunti su PubMed: Sax H e colleghi, J Hosp Infect 2007;67:9-21, PMID 17719685, DOI 10.1016/j.jhin.2007.06.004; Salmon S e colleghi, J Hosp Infect 2015;91:95-9, PMID 25997803, DOI 10.1016/j.jhin.2015.04.011.",
    "La linea guida dell'Organizzazione mondiale della sanità del 2009, da cui nascono i cinque momenti, non è stata letta direttamente: qui è riportata come la riassume la rassegna. Il gioco non dice quanto devono durare frizione e lavaggio, perché le fonti lette non lo riportano.",
    "È un esempio che mostra come funziona lo stampo, non un materiale didattico validato: prima di usarlo in aula va rivisto da un docente.",
    "Il gioco non usa la rete e non raccoglie dati. I progressi restano su questo dispositivo.",
    "Testi, controllo delle fonti e codice sono stati preparati con l'aiuto di strumenti di intelligenza artificiale. Le illustrazioni sono state generate con un modello di intelligenza artificiale il 16/12/2026: le persone ritratte non esistono."
  ],

  finale: {
    /* dal più alto al più basso: «da» è il numero minimo di risposte giuste al primo tentativo */
    gradi: [
      { da: 5, testo: "Cinque su cinque. I momenti li riconosci al volo." },
      { da: 3, testo: "Buon lavoro. Rileggi le spiegazioni delle risposte che hai sbagliato." },
      { da: 0, testo: "Da ripassare. Le spiegazioni qui sotto sono il punto da cui ripartire." }
    ],
    chiusura: "I cinque momenti dicono quando igienizzare le mani durante l'assistenza. Il gioco non insegna la tecnica né i tempi: per quelli valgono le indicazioni della tua struttura e del tuo docente."
  }
};

if (typeof module !== "undefined") module.exports = CONTENUTI;
