# Il copione

Si scrive prima del codice, in un documento che l'autore dei contenuti può leggere e correggere senza aprire un file JavaScript. Quando è approvato, si ricopia in `sorgenti/contenuti.js`.

## I confini, in testa al copione

| Voce | Esempio |
|---|---|
| Chi gioca | studenti al primo tirocinio |
| Che cosa sa fare alla fine | riconosce i cinque momenti in cui igienizzare le mani |
| Schermate | 5 |
| Durata | 10 minuti |
| Dove | telefono, in aula, senza rete |
| Personaggi | due, inventati, ognuno con un ruolo e un colore |

## Una schermata

| Campo | Regola |
|---|---|
| `id` | una parola, senza spazi, diversa per ogni schermata |
| `chi` | il personaggio dal cui punto di vista si guarda |
| `scena` | il nome di una scena di `scene.js` |
| `quando` | facoltativo: un orario o una data, per dare il tempo della storia |
| `titolo` | poche parole |
| `narrazione` | che cosa succede, in 3 o 4 frasi. I fatti che servono per rispondere stanno qui o nella cosa da osservare |
| `battuta` | facoltativa: una frase di un altro personaggio |
| `reperti` | da zero a due cose da osservare. Se non ce ne sono, si scrive l'elenco vuoto |
| `domanda` | una sola, senza parole fra graffe |
| `risposte` | da 3 a 6. Una «giusta», le altre «sbagliata» o «parziale» |

## Le risposte

Ogni risposta sbagliata deve essere un errore che una persona vera farebbe, non una battuta. Le risposte hanno lunghezze simili: se la giusta è sempre la più lunga, si impara a contare le parole.

Il perché di una risposta sbagliata dice che cosa c'è di ragionevole in quell'idea e dove si rompe. Il perché della giusta dice la regola e il motivo.

«Parziale» si usa quando un'azione è corretta ma ce n'è una migliore. Chi la sceglie legge «Utile, ma non la più efficace» e riprova.

L'ordine delle risposte lo rimescola il gioco a ogni partita: nel copione non conta.

## Le cose da osservare

| Tipo | Come appare | Campi |
|---|---|---|
| `elenco` | un foglio con righe | `righe` |
| `terminale`, `log` | uno schermo scuro con righe; `rosse` colora alcune righe | `righe`, `rosse` |
| `chiavi` | un foglio con coppie nome e valore | `righe` come coppie |
| `email` | come `chiavi`, più il testo del messaggio | `righe`, `corpo` |
| `catena` | la fila di passi scritta in `catena` | niente |

`dove` elenca le righe da evidenziare, `evidenzia` le parole. Tutti e due si accendono solo dopo la risposta giusta: prima, la cosa da osservare si mostra senza segni.

## Le parole da toccare

Una parola fra graffe nel testo si può toccare e mostra la sua voce di glossario: `{frizione alcolica}`. Per mostrare una parola e cercarne un'altra: `{dispenser|frizione alcolica}`. Ogni voce ha un nome e una spiegazione di due frasi al massimo.

## La catena e il finale

La catena è facoltativa: serve quando l'argomento ha un ordine (le fasi di un incidente, i passi di una procedura). Ogni passo ha `quando`, `fase`, `effetto` e, se serve, una `nota`.

I gradi del finale vanno dal più alto al più basso; l'ultimo parte da zero. La chiusura dice in due o tre frasi che cosa portarsi a casa, e che cosa il gioco non insegna.

## Le correzioni

Chi rivede il copione scrive i dubbi in un elenco «prima e dopo»: il testo com'era, quello proposto, il motivo, la fonte. L'autore dei contenuti accetta o rifiuta voce per voce. Una proposta rifiutata resta nell'elenco con la sua risposta: serve a chi verrà dopo.

## Le regole dei testi (giochi in italiano)

La prova dei contenuti le controlla da sola: niente trattini lunghi né trattino usato come stacco, accenti giusti, virgolette basse, frasi di 40 parole al massimo.
