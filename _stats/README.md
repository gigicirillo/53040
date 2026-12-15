# Statistiche di 53040
Da questa cartella, con Wrangler autenticato nell'account Cloudflare del titolare, eseguire:

    npx wrangler d1 create visite-53040 --location=weur

Inserire il database_id ricevuto in wrangler.toml. Poi:

    npx wrangler d1 execute visite-53040 --remote --file=schema.sql
    npx wrangler deploy
    npx wrangler secret put REPORT_KEY

Impostare nel prompt una chiave casuale di almeno 32 caratteri, conservata nel gestore password. Mai inserirla nel repository. Il servizio rifiuta letture e scritture finché manca la chiave. Configurare limiti di richieste per /visit e /report e verificare l'informativa del titolare prima di attivare la raccolta. Inserire esclusivamente la base HTTPS del Worker senza slash finale in ../stat/config.js come endpoint. Pubblicare, poi verificare rifiuto, consenso, navigazione e accesso in https://53040.it/stat/. Per interrompere la raccolta svuotare endpoint e disabilitare il Worker.

Ogni scheda conserva un identificativo temporaneo in sessionStorage. La scelta sul consenso resta in localStorage e si modifica dal pulsante laterale. Le visite non identificano persone uniche. Aggiornamento ogni 30 secondi e al cambio di visibilità, durata cumulativa per apertura, giorno di apertura italiano. I PDF sono raggruppati per visualizzatore. Non si salvano IP, query, user agent o coordinate esatte nel DB. La zona è stimata dalla rete, con punti arrotondati a mezzo grado, mediati per regione nel report. Pulizia giornaliera dopo 90 giorni. Mappa Leaflet con tessere OpenStreetMap nel report. Il filtro dei bot è indicativo e richieste simulate possono alterare i conteggi. Aggiornare pages.json per nuove pagine e ridistribuire il Worker.
