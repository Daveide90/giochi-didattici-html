# Security / Sicurezza

**[English](#english)** · **[Italiano](#italiano)**

## English

A game built with this kit is one HTML file that uses no network and stores only the player's progress in the browser. The main risk is in the making: content written by someone else, or a change to the screen code, that lets text become code or opens a way out to the network.

**How to report.** Use GitHub's private reporting on this repository (Security tab › Report a vulnerability), not a public issue. Include the version and the steps.

**What happens next.** An answer within 7 days. A confirmed problem is fixed in a new version and listed in the [CHANGELOG](CHANGELOG.md). Whoever reported it is credited, if they wish.

**Supported versions.** Only the latest release.

**How it is checked.** The page's content security policy allows no network and no external file. The build script refuses network calls, clickable links, `innerHTML`, addresses outside an allowed list and what looks like personal data. The browser test fails on any network request and on any console error.

**Known limits.** No independent audit. The content file is JavaScript: whoever writes `contenuti.js` is trusted, so do not build a game from content files you have not read. The build script reads the content with Node.js, which runs it.

## Italiano

Un gioco fatto con questo kit è un file HTML che non usa la rete e salva nel browser solo i progressi di chi gioca. Il rischio principale sta nella costruzione: contenuti scritti da altri, o una modifica al codice dello schermo, che fanno diventare codice un testo o aprono un'uscita verso la rete.

**Come segnalare.** Con la segnalazione privata di GitHub su questo repository (scheda Security › Report a vulnerability), non con una issue pubblica. Indica la versione e i passi.

**Cosa succede dopo.** Una risposta entro 7 giorni. Un problema confermato si corregge in una nuova versione, elencato nel [CHANGELOG](CHANGELOG.md). Chi segnala viene citato, se lo desidera.

**Versioni seguite.** Solo l'ultima release.

**Come si controlla.** La politica di sicurezza dei contenuti della pagina non ammette rete né file esterni. Lo strumento di costruzione rifiuta chiamate di rete, collegamenti cliccabili, `innerHTML`, indirizzi fuori da un elenco di ammessi e ciò che sembra un dato personale. La prova nel browser fallisce a ogni richiesta di rete e a ogni errore in console.

**Limiti noti.** Nessun controllo indipendente. Il file dei contenuti è JavaScript: chi scrive `contenuti.js` è una persona di cui ci si fida, quindi non costruire un gioco da file di contenuti che non hai letto. Lo strumento di costruzione legge i contenuti con Node.js, che li esegue.
