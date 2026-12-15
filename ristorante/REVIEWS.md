# Slider recensioni

La home mostra un carosello testuale tra il sottotitolo e il pulsante Google nella sezione recensioni. Il contenuto arriva da `reviews.json` e passa sempre attraverso il filtro di `reviews-data.mjs`: solo voti numerici 4 o 5, testo non vuoto, autore e data validi, ordine cronologico decrescente, massimo cinque recensioni uniche. Testi originali senza traduzioni o modifiche; le date sono quelle del widget sorgente.

## Fonte attuale

Importazione del 15 dicembre 2026 dal widget Trustindex già pubblicato su https://www.53040.it/53040-ristorante-pizzeria-da-marco-a-cetona/ . Su indicazione del proprietario, per ora sono usate le recensioni già presenti; non sono dichiarate le ultime recensioni attualmente presenti su Google. Il widget forniva recensioni del 2025.

Non è ancora collegata una sincronizzazione diretta Google. Per attivarla servirà un feed aggiornato o accesso autorizzato alle API Google Business Profile. Il sincronizzatore dovrà aggiornare reviews.json con `author`, `rating`, `text`, `publishedAt` (data ISO YYYY-MM-DD); il carosello applicherà automaticamente filtro e ordinamento. Non inserire credenziali nel frontend.

## Interazione

Autoplay ogni 9 secondi, frecce, selettori e pausa. Scorrimento sospeso quando il carosello non è visibile, la scheda è nascosta, il puntatore lo sorvola, un controllo ha il focus o il testo è espanso. Con movimento ridotto l'autoplay parte in pausa. La navigazione da tastiera è immediata. Le recensioni lunghe possono essere espanse; il testo completo rimane disponibile.
