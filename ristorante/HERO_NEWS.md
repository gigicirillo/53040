# News nell’immagine iniziale

Lo slider verticale è collocato a destra della hero su desktop. Sotto i 950 px viene disposto sotto il testo, mantenendosi sull’immagine della hero e senza sovrapporre titoli e comandi.

`hero-news.js` legge le schede della sezione `#novita`, nell’ordine già presente: Natale, Capodanno, dessert, ribollita e VegAnuary. Non contiene un secondo elenco di articoli da aggiornare.

- Scorrimento automatico ogni 6,5 secondi, attivo solo quando lo slider è visibile.
- Frecce su/giù, indicatori diretti e comando pausa/riprendi.
- Pausa quando la pagina è nascosta, il puntatore è sullo slider o l’utente usa la tastiera. Il focus ferma lo scorrimento finché l’utente non lo riavvia.
- Gli articoli inattivi sono esclusi dalla navigazione con Tab e dai lettori di schermo.
- Le azioni da tastiera e la preferenza di movimento ridotto evitano le transizioni; con movimento ridotto lo scorrimento parte in pausa.
- I menu delle festività sono esclusi dopo la scadenza del blocco `.holiday-news` (1° gennaio 2027, ore 00:00 in Italia). L’archiviazione programmata del blocco rimuove anche la loro fonte dallo slider.
- Senza JavaScript lo slider resta nascosto; tutte le news rimangono disponibili nella sezione dedicata.

I generatori delle pagine gestiscono i percorsi relativi dei due nuovi file senza cambiare il contenuto degli articoli.
