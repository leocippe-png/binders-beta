// Binders · «Info e privacy» e «Termini d'uso» (bozze del 13 dicembre 2026, da far rivedere a un avvocato prima del lancio pubblico)
(function () {
  function contatto(c) {
    if (!c) return "<i>indirizzo in arrivo</i>";
    if (c.charAt(0) === "#") return 'il <a href="' + c + '">modulo Contatti e segnalazioni</a>';
    return '<a href="mailto:' + c + '">' + c + '</a>';
  }

  window.BINDERS_INFO = function (c) {
    return '' +
    '<h1>Info e privacy</h1><p class="muted">Aggiornata il 13 dicembre 2026</p>' +
    '<h2>Che cos\'è</h2><p>Binders è una web app per progettare, completare e raccontare binder di carte collezionabili. È in <b>beta</b>: gratuita, può avere errori, cambiare o chiudere con preavviso.</p>' +
    '<h2>Chi è il titolare</h2><p>Il titolare del trattamento è Leonardo Cipriani, persona fisica, Italia. Contatto: ' + contatto(c) + '. Usalo per domande, segnalazioni o per esercitare i tuoi diritti.</p>' +

    '<h2>Senza account</h2><p>Binder, note, prezzi massimi e foto restano nella memoria del tuo browser (localStorage), su questo dispositivo: non li riceviamo. Per cancellarli usa «Elimina binder» oppure cancella i dati del sito dal browser. In navigazione privata o cancellando i dati del browser i binder si perdono.</p>' +

    '<h2>Con un account</h2><ul>' +
      '<li><b>Quali dati</b>: email e password (cifrata, non la vediamo), data di creazione e ultimo accesso; i tuoi binder con nomi delle carte, stati, note, prezzi massimi, priorità e le foto che carichi; le vetrine che decidi di pubblicare.</li>' +
      '<li><b>Perché</b>: per fornirti il servizio che chiedi creando l\'account (esecuzione del contratto) e per proteggerlo da abusi (legittimo interesse).</li>' +
      '<li><b>Dove</b>: i binder sono su Google Cloud Firestore nella regione europea di Milano (europe-west8). Il sistema di accesso, Firebase Authentication, tratta email e password cifrata negli Stati Uniti: Google aderisce al Data Privacy Framework UE-USA, che rende possibile il trasferimento.</li>' +
      '<li><b>Chi li tratta per noi</b>: Google (Firebase) come responsabile del trattamento. Nessun dato viene venduto o usato per pubblicità.</li>' +
      '<li><b>Per quanto</b>: finché tieni l\'account. Da «Il mio account» puoi esportare tutti i dati ed eliminare l\'account: binder e vetrine vengono cancellati subito, le copie di sicurezza dei fornitori entro i loro tempi tecnici.</li>' +
      '<li><b>Vetrine pubbliche</b>: le vedono tutti quelli che hanno il link, senza prezzi né priorità. Non compaiono nei motori di ricerca. Le note delle tasche invece sono visibili.</li>' +
    '</ul>' +

    '<h2>Contatti e segnalazioni</h2><p>Se ci scrivi dal modulo, salviamo il messaggio, il tipo di richiesta, l\'eventuale vetrina segnalata, l\'email solo se la indichi e, se hai fatto l\'accesso, l\'identificativo del tuo account. Li usiamo solo per rispondere e gestire la richiesta e li cancelliamo entro 12 mesi dalla chiusura. Sono conservati in Firestore a Milano e li legge solo il titolare.</p>' +
    '<h2>Lista d\'attesa</h2><p>Se ti iscrivi, salviamo la tua email e le risposte facoltative (gioco e prezzo preferito) solo per avvisarti dell\'apertura e capire l\'interesse. Puoi chiedere la cancellazione in qualsiasi momento.</p>' +

    '<h2>Servizi esterni</h2><p>Caratteri e librerie sono ospitati nel sito. Il browser si collega solo a: <b>GitHub Pages</b> (GitHub, Inc., USA), che ospita il sito e registra l\'IP per sicurezza; <b>Firebase</b> (Google), se usi un account o apri una vetrina condivisa; <b>TCGdex</b>, solo nei binder Pokémon, per il catalogo delle carte e le immagini; il sito di un\'immagine, se ne incolli il link. Ricevono l\'indirizzo IP e dati tecnici del browser. Regole: <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener">GitHub</a>, <a href="https://firebase.google.com/support/privacy" target="_blank" rel="noopener">Firebase</a>, <a href="https://www.tcgdex.net/terms-and-conditions" target="_blank" rel="noopener">TCGdex</a>.</p>' +
    '<p>I link della mancolista aprono Cardmarket, eBay e Vinted, con le loro regole. <b>Non sono link di affiliazione</b>: Binders non riceve commissioni.</p>' +

    '<h2>Cookie</h2><p>Nessun cookie di profilazione, statistica o pubblicità. Usiamo solo strumenti tecnici: la memoria del browser per i binder e l\'accesso, e la cache per l\'uso offline. Per questo non c\'è un banner.</p>' +

    '<h2>I tuoi diritti</h2><p>Puoi chiedere accesso, rettifica, cancellazione, limitazione, portabilità e opporti al trattamento tramite ' + contatto(c) + '. Esportazione ed eliminazione le trovi già in «Il mio account». Puoi anche rivolgerti al <a href="https://www.garanteprivacy.it" target="_blank" rel="noopener">Garante per la protezione dei dati personali</a>.</p>' +

    '<h2>Marchi e immagini</h2><p>Binders è un progetto indipendente. Non è prodotto, sponsorizzato, approvato né affiliato con The Pokémon Company, Nintendo, Creatures Inc., GAME FREAK, Wizards of the Coast, Bandai, Ravensburger, Disney o altri titolari dei giochi citati. Pokémon e i nomi dei personaggi sono marchi di Nintendo; gli altri marchi appartengono ai rispettivi titolari e sono citati solo per indicare con quali giochi l\'app è compatibile. Le immagini delle carte restano dei rispettivi titolari.</p>' +
    '<p>Catalogo e immagini: TCGdex (tcgdex.net), progetto open source non ufficiale. Le immagini sono caricate direttamente da TCGdex: Binders non le copia né le ospita.</p>' +
    '<p>Caratteri: Bricolage Grotesque, Inter, JetBrains Mono e Newsreader (SIL Open Font License). Librerie: qrcode-generator (MIT), Firebase JS SDK (Apache 2.0).</p>' +
    '<h2>Età</h2><p>Per creare un account devi avere almeno 14 anni. Sotto i 14 anni usa Binders senza account, insieme a un genitore.</p>';
  };

  window.BINDERS_TERMINI = function (c) {
    return '' +
    '<h1>Termini d\'uso</h1><p class="muted">Versione beta, 13 dicembre 2026</p>' +
    '<h2>1. Il servizio</h2><p>Binders permette di progettare binder di carte collezionabili, segnare le carte che hai e quelle che ti mancano e condividere una vetrina in sola lettura. Durante la beta il servizio è gratuito, fornito «così com\'è», e può cambiare, interrompersi o chiudere. Ti avviseremo con un preavviso ragionevole prima di una chiusura, così potrai esportare i tuoi dati.</p>' +
    '<h2>2. Account</h2><p>Per creare un account devi avere almeno 14 anni e dare un\'email valida. Sei responsabile della password e di quello che succede con il tuo account. Puoi eliminarlo in qualsiasi momento da «Il mio account».</p>' +
    '<h2>3. I tuoi contenuti</h2><p>I binder, le note e le foto restano tuoi. Ci dai solo il permesso di salvarli, mostrarli a te e, se pubblichi una vetrina, mostrarli a chi ha il link, per tutto il tempo in cui il contenuto resta nel servizio.</p>' +
    '<p>Carica solo foto e testi che hai il diritto di usare. Non pubblicare contenuti illeciti, offensivi, dati personali di altri, pubblicità o materiale che violi diritti di terzi, comprese immagini di carte che non hai il diritto di diffondere.</p>' +
    '<h2>4. Immagini e marchi di terzi</h2><p>Il catalogo carte usa dati e immagini di TCGdex, mostrati direttamente dal loro sito. Le illustrazioni e i marchi dei giochi appartengono ai loro titolari. Binders non è affiliato con loro e non concede alcun diritto su quei contenuti.</p>' +
    '<h2>5. Segnalazioni e rimozione</h2><p>Se un contenuto viola la legge o i tuoi diritti, segnalalo tramite ' + contatto(c) + ' indicando il link della vetrina e il motivo (dalla vetrina, il link «Segnala un contenuto» compila già il riferimento). Esaminiamo ogni segnalazione e possiamo rimuovere contenuti o sospendere account che violano questi termini, spiegando il motivo a chi li ha pubblicati.</p>' +
    '<h2>6. Responsabilità</h2><p>Facciamo il possibile perché il servizio funzioni e i dati siano al sicuro, ma durante la beta possono esserci errori o perdite di dati: esporta regolarmente i tuoi binder. Nei limiti consentiti dalla legge, Binders non risponde di danni indiretti. Restano sempre salvi i diritti che la legge riconosce ai consumatori.</p>' +
    '<h2>7. Prezzi futuri</h2><p>La beta è gratuita. Se in futuro arriveranno funzioni a pagamento, ti avviseremo prima e potrai scegliere: nessun addebito avverrà senza il tuo consenso esplicito.</p>' +
    '<h2>8. Modifiche e legge</h2><p>Possiamo aggiornare questi termini: ti avviseremo nell\'app delle modifiche importanti. Si applica la legge italiana; per i consumatori resta competente il foro del luogo di residenza.</p>' +
    '<p>Domande: ' + contatto(c) + '.</p>';
  };
})();
