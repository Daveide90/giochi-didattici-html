# Le illustrazioni

Sono facoltative. Il gioco esce completo con le scene disegnate dal codice; le illustrazioni lo rendono più bello, non più giusto. Si fanno solo dopo che una persona ha giocato il prototipo e ha detto che funziona.

## Come entrano nel gioco

Un file `sorgenti/img/<nome della scena>.webp` (o `.jpg`, `.png`) sostituisce il disegno fatto dal codice per quella scena. Formato 5:4, per esempio 1200 × 960. La descrizione per chi non vede resta quella scritta in `scene.js`: se l'immagine mostra altro, la descrizione si aggiorna.

Sugli schermi larghi la scena è quadrata e i bordi laterali restano fuori: le cose che contano stanno al centro.

## L'ordine del lavoro

1. Il foglio dei personaggi: tutti insieme, in piedi, con i colori e gli abiti decisi. Lo approva una persona prima di tutto il resto.
2. Una scena sola, con il foglio come riferimento. Si guarda a grandezza piena accanto al foglio: stesse proporzioni, stessi abiti, stessa luce.
3. Solo dopo, le altre scene, una alla volta, ognuna guardata prima della successiva.

Al massimo un rifacimento per immagine. Se non viene, ci si ferma e si riferisce: di solito il problema è nella richiesta, non nel numero di tentativi.

## Che cosa guardare in ogni immagine

| Controllo | Perché |
|---|---|
| Nessun oggetto evidenziato, cerchiato, illuminato o colorato in modo diverso | suggerirebbe la risposta |
| Nessuna scritta leggibile che non sia stata decisa | i generatori inventano parole, a volte sbagliate |
| Nessun marchio, logo o volto di persona vera | diritti di altri |
| I personaggi sono quelli del foglio | un personaggio che cambia faccia confonde |
| La scena dice quello che dice la sua descrizione | la descrizione è l'unica cosa che arriva a chi non vede |

## Soldi

Prima si legge il saldo, si dichiara un tetto e si chiede il via. Dopo si scrive quanto si è speso, immagine per immagine, in un file dentro il progetto. La chiave del servizio non si scrive mai nei file del progetto.

## Materiali di altri

Ogni immagine, carattere o suono che non è fatto apposta entra con fonte e licenza lette nel file originale, scritte nell'elenco dei materiali di terzi del gioco. Un'immagine generata si dichiara come generata, con il servizio e la data.

## Caratteri

Lo stampo usa i caratteri del dispositivo. Per metterne di propri si aggiungono i file `.woff2` in `sorgenti/font` e l'elenco `caratteri.json` descritto in `strumenti/costruisci.py`. Attenzione alle licenze: alcune vietano di distribuire una versione ritagliata del carattere con il nome originale.
