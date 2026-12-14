# 53040 · Ristorante e Pizzeria da Marco

Restyling statico della pagina ristorante di 53040.it, realizzato il 14 dicembre 2026. Questa cartella è indipendente dalla Boutique House presente nella radice del repository.

## Anteprima

Aprire `index.html` oppure avviare dalla radice del repository `python3 -m http.server 8000` e visitare `http://localhost:8000/ristorante/`.

Nessuna compilazione o dipendenza JavaScript. Compatibile con GitHub Pages nella sottocartella `/ristorante/`.

## Scelte del restyling

- Conservati logo, fotografie reali, tonalità calde, filosofia “gourmet q.b.”, contenuti e contatti della pagina originale.
- Nuova gerarchia editoriale, titoli leggibili, pulsanti descrittivi e percorso diretto verso menu e prenotazione.
- Menu mobile accessibile, galleria con dialog nativo e comandi da tastiera, supporto a movimento ridotto.
- Ridotte ripetizioni, tag cloud e blocchi di parole chiave; nessun conteggio di recensioni statico.
- I tre articoli sono importati in `news/<slug>/index.html`, con testo completo, video, collegamenti correlati e navigazione interna. I video e le immagini sono serviti dal sito originale.
- La navigazione non contiene collegamenti alle vecchie pagine WordPress. I menu sono suddivisi in nove categorie. Il trasferimento dei PDF allegati non è riuscito: finché non vengono caricati in `menu/`, le categorie non generano collegamenti a file mancanti e rimane il contatto WhatsApp per consultare i menu.
- `menu/manifest.json` definisce le nove associazioni tra categorie e PDF. Dopo il caricamento dei PDF, rieseguire lo script di preparazione per ottenere link diretti con `target="_blank"` e `rel="noopener noreferrer"`.
- Il pulsante WhatsApp apre una richiesta di prenotazione: non invia messaggi e non conferma automaticamente un tavolo.

## Contenuti esterni

Le immagini e il logo sono serviti dal sito originale `www.53040.it`; i caratteri da Google Fonts, con font di sistema come ripiego. La disponibilità delle foto dipende dal sito originale. Per una migrazione definitiva, scaricare gli asset autorizzati nella cartella locale e aggiornare i percorsi. Nessun sistema di analytics, video in autoplay, widget recensioni o modulo che raccolga dati.

Orari e contatti ripresi dalla pagina originale al momento dell’analisi. Verificarli prima di sostituire il sito di produzione. Il titolo nella sezione recensioni è testo editoriale, non una citazione attribuita a un cliente.
