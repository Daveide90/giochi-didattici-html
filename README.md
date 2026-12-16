# Giochi didattici in un file HTML

**[English](#english)** · **[Italiano](#italiano)**

A kit for building small teaching games: one decision per screen, the reason behind every answer, one HTML file that works offline. · Un kit per fare piccoli giochi didattici: una decisione per schermata, il perché di ogni risposta, un solo file HTML che funziona senza rete.

Version 0.1.0 beta · any browser, phone or computer · a template, a worked example and a skill for Claude Code.

<p align="center">
  <a href="https://github.com/Daveide90/giochi-didattici-html/releases/latest/download/cinque-momenti.html"><img src="docs/pulsante-prova.svg" width="340" alt="Play the example · Prova il gioco d'esempio"></a>
</p>
<p align="center"><sub><a href="https://github.com/Daveide90/giochi-didattici-html/releases">All versions, notes and SHA-256 · Tutte le versioni, note e SHA-256</a></sub></p>

<table>
<tr><td align="center" width="25%"><img src="docs/schermate/01_copertina.png" width="190" alt="The cover of the example game / La copertina del gioco d'esempio"></td><td align="center" width="25%"><img src="docs/schermate/02_schermata.png" width="190" alt="A screen: the scene, the story, something to look at / Una schermata: la scena, il racconto, una cosa da osservare"></td><td align="center" width="25%"><img src="docs/schermate/03_risposta.png" width="190" alt="After the right answer, the others open with their reason / Dopo la risposta giusta le altre si aprono col loro perché"></td><td align="center" width="25%"><img src="docs/schermate/04_finale.png" width="190" alt="The ending: score and review / Il finale: punteggio e ripasso"></td></tr>
<tr><td align="center"><b>Cover</b> · Copertina</td><td align="center"><b>A screen</b> · Una schermata</td><td align="center"><b>The reasons</b> · I perché</td><td align="center"><b>Ending</b> · Finale</td></tr>
</table>

<sub>Screens of the example game «Cinque momenti», taken by its own tests. People and story are made up; the illustrations were generated with an AI model. · Schermate del gioco d'esempio «Cinque momenti», fatte dalle sue stesse prove. Persone e storia sono inventate; le illustrazioni sono state generate con un modello di intelligenza artificiale.</sub>

---

## English

A way to practise decisions instead of memorising slides: a small game where each screen tells a situation, asks one question, and explains every answer, right or wrong.

### What is inside

| Folder | What it contains |
|---|---|
| `stampo/` | The template: engine, screen, tests and the script that builds the single file. You rewrite three files and get your own game. |
| `esempio/` | The example game already built: «Cinque momenti», five screens on the five moments for hand hygiene. |
| `skill/giochi-didattici-html/` | A skill for Claude Code: the method in seven phases, each ending with a gate that a person opens. |

### How a game works

| Part | What happens |
|---|---|
| **A screen** | A scene, a few lines of story, sometimes something to look at (a poster, an email, a log), one question, from three to six answers. |
| **A wrong answer** | The player reads why it does not work and tries again. Nothing is lost. |
| **The right answer** | The other answers open, each with its reason. Whatever there was to look at now shows where the clue was. |
| **Words to tap** | Underlined words open a short explanation; the full list is the glossary. |
| **The ending** | Right answers at the first try, total tries, an optional chain of steps in order, and every screen to review. |
| **Comfort** | Larger text, less motion, progress saved on the device, one or two columns according to the screen. |

### The method

The skill describes the work in seven phases: boundaries, sources, script, prototype, illustrations, tests, delivery. Each phase ends with a gate, and a person opens it: whoever asked for the game, the author of the content, whoever plays it.

Two rules matter more than the others. The playable prototype, with scenes drawn by code, comes before any money is spent on pictures. And nothing the player sees before answering may hint at the answer.

### Limits

The example shows how the template works: it is not validated teaching material, and a teacher should review it before using it in class. Its sources are in the game's «Informazioni» page and in [MATERIALI-DI-TERZI.md](MATERIALI-DI-TERZI.md), with what was read in full, what only in the abstract, and what was not read.

The example was tested by automated tests in Chromium on a Linux computer. It has not been tried on a real phone, with a screen reader, or with learners.

Code, comments, skill and example are in Italian. The games are multiple-choice stories: this is not a tool for action games, nor for courses that must record marks.

### Privacy

A game built with the template uses no network and collects nothing. Progress and the two comfort settings stay in the browser of whoever plays. There is no account and no server.

### How I approached security

The page has a strict content security policy: no network, no external files. Every text enters the page as text, never as HTML. The build script stops if it finds a network call, a clickable link, an address outside a short allowed list, or what looks like personal data. The browser test plays a whole game and fails if a single network request leaves the page.

There has been no independent audit. How to report a problem: [SECURITY.md](SECURITY.md).

### Make your own game

Copy `stampo/` and rewrite three files in `sorgenti/`: `contenuti.js` (name, characters, screens, ending), `glossario.js` (the words to tap) and `scene.js` (the scenes drawn by code, and their descriptions). Colours are in the first block of `stile.css`. You need Python 3, Node.js 22 or later and Chromium:

```bash
python3 -I strumenti/costruisci.py
```

```bash
node test/prova_motore.js
```

```bash
node test/prova_gioco.mjs
```

To use the skill with Claude Code, copy `skill/giochi-didattici-html` among your skills.

### Other games made this way

<table>
<tr><td align="center" width="50%"><img src="docs/schermate/altri_oni-atelier.png" width="230" alt="ONI Atelier: a game for a nail technicians' course / ONI Atelier: un gioco per un corso di onicotecnica"></td><td align="center" width="50%"><img src="docs/schermate/altri_primi-minuti.png" width="230" alt="Primi minuti: basic life support for lay people / Primi minuti: il primo soccorso per chi non è sanitario"></td></tr>
<tr><td align="center"><b>ONI Atelier</b> · a course for nail technicians · un corso di onicotecnica</td><td align="center"><b>Primi minuti</b> · basic life support for lay people · il primo soccorso per chi non è sanitario</td></tr>
</table>
<p align="center"><img src="docs/schermate/altri_buttafuori.png" width="560" alt="A night in a club: first aid for security staff / Una notte in discoteca: il primo soccorso per gli addetti alla sicurezza"></p>
<p align="center"><b>Buttafuori · pronto soccorso</b> · first aid for security staff · il primo soccorso per gli addetti ai servizi di controllo</p>

<sub>Screens of other games by the author, shown as examples of what the method produces. They are not in this repository. · Schermate di altri giochi dell'autore, mostrate come esempi di quello che il metodo produce. Non sono in questo repository.</sub>

### About the author

I am not a professional programmer but an enthusiast. This kit was written with the help of AI tools and comes with no warranty. I played an active role in its architecture, features, project direction, design and technical review.

### Licences

[MIT](LICENSE): you can use it, change it and share it, also for work, keeping the copyright notice. The repository contains no third-party code or fonts; the example's illustrations were generated with an AI model: [MATERIALI-DI-TERZI.md](MATERIALI-DI-TERZI.md).

### Feedback

Problems and ideas: open an issue on this repository. Security problems: see [SECURITY.md](SECURITY.md).

---

## Italiano

Un modo per allenarsi a decidere invece di ricordare le slide: un piccolo gioco in cui ogni schermata racconta una situazione, fa una domanda e spiega ogni risposta, giusta o sbagliata.

### Che cosa c'è dentro

| Cartella | Che cosa contiene |
|---|---|
| `stampo/` | Lo stampo: motore, schermo, prove e lo strumento che costruisce il file unico. Riscrivi tre file e hai il tuo gioco. |
| `esempio/` | Il gioco d'esempio già costruito: «Cinque momenti», cinque schermate sui cinque momenti per l'igiene delle mani. |
| `skill/giochi-didattici-html/` | Una skill per Claude Code: il metodo in sette fasi, ognuna con una porta che apre una persona. |

### Come funziona un gioco

| Parte | Che cosa succede |
|---|---|
| **Una schermata** | Una scena, poche righe di racconto, a volte una cosa da osservare (un cartello, un'email, un registro), una domanda, da tre a sei risposte. |
| **Una risposta sbagliata** | Chi gioca legge perché non va e riprova. Non si perde niente. |
| **La risposta giusta** | Le altre risposte si aprono, ognuna col suo perché. La cosa da osservare ora mostra dove stava l'indizio. |
| **Parole da toccare** | Le parole sottolineate aprono una spiegazione breve; l'elenco completo è il glossario. |
| **Il finale** | Risposte giuste al primo tentativo, tentativi in tutto, una fila facoltativa di passi in ordine, e tutte le schermate da rivedere. |
| **Comodità** | Testo più grande, meno movimento, progressi salvati sul dispositivo, una o due colonne secondo lo schermo. |

### Il metodo

La skill descrive il lavoro in sette fasi: confini, fonti, copione, prototipo, illustrazioni, prove, consegna. Ogni fase finisce con una porta, e la porta la apre una persona: chi chiede il gioco, l'autore dei contenuti, chi lo prova.

Due regole contano più delle altre. Il prototipo giocabile, con le scene disegnate dal codice, viene prima di ogni spesa per le immagini. E niente di ciò che si vede prima della risposta deve suggerirla.

### Limiti

L'esempio mostra come funziona lo stampo: non è un materiale didattico validato, e prima di usarlo in aula va rivisto da un docente. Le sue fonti sono nella pagina «Informazioni» del gioco e in [MATERIALI-DI-TERZI.md](MATERIALI-DI-TERZI.md), con quello che è stato letto per intero, quello che è stato letto solo nel riassunto e quello che non è stato letto.

L'esempio è stato provato con le prove automatiche in Chromium su un computer con Linux. Non è stato provato su un telefono vero, con un lettore di schermo, né con studenti.

Codice, commenti, skill ed esempio sono in italiano. I giochi sono storie a scelte: non è uno strumento per giochi d'azione, né per corsi che devono registrare voti.

### Privacy

Un gioco fatto con lo stampo non usa la rete e non raccoglie niente. I progressi e le due impostazioni di comodità restano nel browser di chi gioca. Non c'è un account e non c'è un server.

### Come ho affrontato la sicurezza

La pagina ha una politica di sicurezza dei contenuti stretta: niente rete, niente file esterni. Ogni testo entra nella pagina come testo, mai come HTML. Lo strumento di costruzione si ferma se trova una chiamata di rete, un collegamento cliccabile, un indirizzo fuori da un breve elenco di ammessi, o qualcosa che sembra un dato personale. La prova nel browser gioca una partita intera e fallisce se dalla pagina parte una sola richiesta di rete.

Non c'è stato un controllo indipendente. Come segnalare un problema: [SECURITY.md](SECURITY.md).

### Fare un gioco tuo

Copia `stampo/` e riscrivi tre file in `sorgenti/`: `contenuti.js` (nome, personaggi, schermate, finale), `glossario.js` (le parole da toccare) e `scene.js` (le scene disegnate dal codice, con la loro descrizione). I colori stanno nel primo blocco di `stile.css`. Servono Python 3, Node.js 22 o più recente e Chromium:

```bash
python3 -I strumenti/costruisci.py
```

```bash
node test/prova_motore.js
```

```bash
node test/prova_gioco.mjs
```

Per usare la skill con Claude Code, copia `skill/giochi-didattici-html` fra le tue skill.

### Altri giochi fatti così

Le schermate sono qui sopra, nella sezione inglese: ONI Atelier (un corso di onicotecnica), Primi minuti (il primo soccorso per chi non è sanitario) e Buttafuori · pronto soccorso (il primo soccorso per gli addetti ai servizi di controllo). Sono altri giochi dell'autore, mostrati come esempi di quello che il metodo produce; non sono in questo repository.

### Chi lo sviluppa

Non sono un programmatore professionista ma un appassionato. Questo kit è scritto con l'aiuto di strumenti di intelligenza artificiale ed è offerto senza garanzie. Ho svolto un ruolo attivo nell'architettura, nelle funzionalità, nella direzione del progetto, nel design e nel controllo tecnico.

### Licenze

[MIT](LICENSE): puoi usarlo, modificarlo e ridistribuirlo, anche per lavoro, tenendo la nota di copyright. Nel repository non ci sono codice né caratteri di terzi; le illustrazioni dell'esempio sono state generate con un modello di intelligenza artificiale: [MATERIALI-DI-TERZI.md](MATERIALI-DI-TERZI.md).

### Segnalazioni

Problemi e idee: apri una issue su questo repository. Problemi di sicurezza: vedi [SECURITY.md](SECURITY.md).
