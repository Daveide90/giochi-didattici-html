/* Glossario delle parole da toccare.
   Chiave in minuscolo, come si scrive fra graffe nei testi di contenuti.js.
   «t» è il nome mostrato, «d» la spiegazione (due frasi al massimo, 230 caratteri). */

var GLOSSARIO = {
  "catetere venoso periferico": { t: "Catetere venoso periferico", d: "Il tubicino che si inserisce in una vena del braccio o della mano per dare liquidi e farmaci. Molti lo chiamano ago cannula." },
  "frizione alcolica": { t: "Frizione alcolica", d: "Igiene delle mani fatta strofinando una soluzione a base di alcol, senza acqua. È la scelta di tutti i giorni quando le mani non sono visibilmente sporche." },
  "liquido biologico": { t: "Liquido biologico", d: "Sangue, urine, feci, saliva e gli altri liquidi del corpo. Dopo il rischio di contatto le mani vanno igienizzate." },
  "zona del paziente": { t: "Zona del paziente", d: "Il paziente e ciò che gli sta subito attorno: letto, sponde, comodino, apparecchi. Il resto del reparto è la zona di assistenza." }
};

if (typeof module !== "undefined") module.exports = GLOSSARIO;
