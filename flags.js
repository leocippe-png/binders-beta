// Binders · interruttori
// In modalità demo valgono questi valori. In modalità cloud si leggono dal documento Firestore config/flags,
// che solo l'amministratore modifica dalla console: così il catalogo si spegne per tutti senza un rilascio.
window.BINDERS_FLAGS = {
  // ricerca nel catalogo TCGdex e immagini TCGdex nelle tasche e nelle vetrine
  tcgdex: true,
  // indirizzo per le segnalazioni (rimozione contenuti, diritti). Vuoto: il link «Segnala» non compare.
  contatto: ""
};
