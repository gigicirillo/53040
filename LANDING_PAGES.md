# Pagine tematiche di 53040

L'indice pubblico è https://53040.it/esperienze/ . Raccoglie 10 approfondimenti della Boutique House e 10 del ristorante. Ogni pagina offre contenuti statici leggibili anche senza JavaScript, dettagli sul proprio tema, domande frequenti, foto, prenotazione e collegamenti ad altri approfondimenti pertinenti.

## Aggiornamento

I testi sono in `content/landings.json`. Dopo una modifica, eseguire dalla radice del progetto:

```sh
python3 scripts/build_landings.py
python3 scripts/check_landings.py
```

Il generatore scrive le 20 landing, l'indice `/esperienze/`, i collegamenti nelle homepage e la sitemap. Legge le homepage correnti senza sostituire i loro contenuti editoriali. Le informazioni condivise della struttura, inclusi indirizzi, numeri di telefono, orari e dotazioni usate nei dati strutturati, sono nella funzione `business` e nei blocchi contatti del generatore: aggiornarle insieme ai contenuti visibili quando cambiano.

## SEO e navigazione

- Titolo e descrizione distinti, URL descrittivo e canonical HTTPS sul dominio 53040.it.
- Un H1 descrittivo per pagina, sezioni ordinate e immagini con testo alternativo.
- Open Graph e Twitter card con immagini ospitate nel sito.
- JSON-LD: WebPage, BreadcrumbList, FAQPage e Restaurant o LodgingBusiness, basati sui servizi dichiarati. Le recensioni del sito non vengono trasformate in valutazioni aggregate strutturate.
- Homepage principali con canonical, metadati social e dati strutturati. Collegamenti visibili dalle sezioni ai relativi approfondimenti e dall'indice a tutte le landing.
- Sitemap con le 8 pagine precedenti, le 20 landing e l'indice: 29 URL. Il riferimento in robots.txt rimane invariato.
- Nessuna data lastmod stimata: non viene inventata una data di modifica per pagine preesistenti.

I temi sono separati per utilità concreta: non si generano copie della stessa pagina cambiando soltanto una parola o il nome di una città. La pagina generale della casa approfondisce il soggiorno, mentre la pagina principale mantiene il tour e l'identità della Boutique House.

Le notizie di Natale e Capodanno 2026 restano collegate nell'approfondimento delle news con la data e il contesto espliciti, anche come archivio. I marcatori delle news festive nella homepage del ristorante sono preservati per l'archiviazione già programmata.

Le testimonianze importate sono del 2025 e la pagina lo dichiara; non sono presentate come recensioni aggiornate in tempo reale. Ingredienti e procedure delle proposte senza glutine vanno verificati direttamente con il ristorante. Non vengono aggiunte certificazioni, tariffe, offerte, coordinate o servizi non documentati.

L'indicizzazione, la posizione nelle ricerche e la comparsa di risultati arricchiti dipendono da Google; i metadati e i dati strutturati non costituiscono una garanzia.
