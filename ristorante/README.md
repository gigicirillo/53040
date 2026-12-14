# 53040 · Ristorante e Pizzeria da Marco

## News delle festività 2026

Le pagine `news/natale-2026/` e `news/capodanno-2026/` aprono i rispettivi PDF classico e vegan dalla cartella `news/Festivita/`, in una nuova scheda. I file originali e i loro nomi sono conservati.

Le due schede in homepage sono racchiuse tra `holiday-news:start` e `holiday-news:end`. La visibilità scade il 1° gennaio 2027 alle 00:00 in Italia (`2027-01-01T00:00:00+01:00`); lo script applica la scadenza anche ai visitatori in altri fusi orari e alle schede già aperte. Le pagine e i PDF restano in archivio. Un’attività programmata provvederà inoltre a commentare il blocco stagionale nel sorgente, preservando il resto delle news.

Per preparare o aggiornare queste due pagine: `python3 ristorante/scripts/prepare_holiday_news.py`. Lo script conserva i collegamenti ai menu ordinari.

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
- La navigazione non contiene collegamenti alle vecchie pagine WordPress. I menu sono suddivisi in nove categorie. I nove PDF sono presenti in `menu/`: ogni categoria apre direttamente il relativo documento in una nuova scheda, con `target="_blank"` e `rel="noopener noreferrer"`.
- `menu/manifest.json` definisce le nove associazioni tra categorie e PDF. Dopo il caricamento dei PDF, rieseguire lo script di preparazione per ottenere link diretti con `target="_blank"` e `rel="noopener noreferrer"`.
- Il pulsante WhatsApp apre una richiesta di prenotazione: non invia messaggi e non conferma automaticamente un tavolo.

## Contenuti esterni

Le immagini e il logo sono serviti dal sito originale `www.53040.it`; i caratteri da Google Fonts, con font di sistema come ripiego. La disponibilità delle foto dipende dal sito originale. Per una migrazione definitiva, scaricare gli asset autorizzati nella cartella locale e aggiornare i percorsi. Nessun sistema di analytics, video in autoplay, widget recensioni o modulo che raccolga dati.

Orari e contatti ripresi dalla pagina originale al momento dell’analisi. Verificarli prima di sostituire il sito di produzione. Il titolo nella sezione recensioni è testo editoriale, non una citazione attribuita a un cliente.
