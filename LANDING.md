# 53040 · Ingresso alle due esperienze

La radice del sito presenta una landing fotografica con accesso al ristorante (`ristorante/`) e alla Boutique House (`boutique-house.html`). Il tour della Boutique House mantiene tutti gli asset e gli script esistenti nella radice; cambia soltanto l'indirizzo della sua pagina HTML.

`53040-Boutique-house-Cetona.html` rimanda alla nuova landing. `welcome.css` e `welcome.js` gestiscono la composizione responsive, l'espansione dei pannelli, i movimenti delle foto e il rispetto della preferenza di movimento ridotto.

Le firme di landing, ristorante, articoli e Boutique House sono collegate a `https://lynca.it`.

## Menu PDF

I collegamenti aprono `ristorante/pdf.html` in una nuova scheda. Il lettore usa PDF.js 4.10.38, distribuito tramite jsDelivr, per mostrare il documento senza dipendere dalle preferenze del browser per l'apertura dei PDF. Offre cambio pagina, zoom e download, con accesso al file originale se l'anteprima non è disponibile. Accetta solo documenti nelle cartelle `menu/` e `news/Festivita/` dello stesso sito.

I tredici collegamenti alle carte ordinarie e delle festività puntano al lettore. I PDF originali non vengono modificati. I generatori degli articoli mantengono lo stesso comportamento.
