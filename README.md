# Binders · demo 0.2

Web app per progettare, completare e raccontare binder di carte collezionabili. Prodotto separato dal binder Johto di Leo, che resta personale e non viene toccato.

## Cosa fa la v0.1
- Più binder per utente, con pagine da 4, 9 o 12 tasche, da zero o da template (Viaggio a tappe, Una pagina per artista, Una linea per riga).
- Scheda tasca: carta o stampa, nome, set e numero, immagine (link o foto compressa), stato (da trovare / ordinata / nel binder), priorità, prezzo massimo privato, nota.
- Per i binder Pokémon: ricerca nel catalogo pubblico TCGdex (solo nel browser dell'utente; da rivedere con il parere legale prima del Pro).
- Mancolista ordinata per stato e priorità, con budget e ricerche pronte su Cardmarket, eBay e Vinted.
- Struttura: tappe (gruppi di pagine con titolo, capitolo e racconto) e titoli delle pagine; export JSON.
- Vetrina «Viaggio»: racconto pubblico in sola lettura con copertina, numeri, indice, tappe e pagine, link e QR da stampare. Prezzi e priorità non sono pubblicati.

## Novità della 0.2 (dall'analisi UX)
- Binder di esempio neutro, suggerimento sulla prima tasca, apertura in cima alla pagina.
- Stato con un tocco sul pallino o con la «Modalità spunta», con «Annulla» per 5 secondi su ogni modifica.
- Vista «Sfoglia» a doppia pagina; mancolista a schede sul telefono con filtri, «Presa!» e «Copia lista»; importi in euro.
- «Importa binder» ed «Esporta tutti»; avviso chiaro se lo spazio del browser è finito.
- In demo la vetrina si apre solo sul dispositivo: niente link né QR finché non ci sono gli account.
- Pagina «Info e privacy», avvisi di non affiliazione e attribuzione TCGdex, interruttore del catalogo (`flags.js`).
- Font e libreria QR ospitati nel sito: nessuna richiesta a Google o a CDN; tutto il sito è `noindex`.

## Modalità
- **Demo** (`firebase-config.js` vuoto): niente account, dati solo sul dispositivo; la vetrina si apre solo lì.
- **Cloud**: crea un NUOVO progetto Firebase (non `binder-johto`), attiva Authentication → Email/Password e Firestore, incolla la configurazione in `firebase-config.js` e le regole di `firestore.rules`.

## Dati (cloud)
- `users/{uid}/binders/{id}`: il binder, solo il proprietario.
- `vetrine/{id}`: copia pubblica senza prezzi né priorità; la legge chiunque, la scrive solo il proprietario.

## Prove
`python3 ../test/e2e.py` crea un binder, compila tre tasche, controlla mancolista, tappe e vetrina, e fa gli screenshot.
