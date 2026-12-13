// Binders · importazione in blocco
// Prepara una lista di carte da mettere nelle tasche: un set (base, master, solo le speciali),
// tutte le carte di un illustratore, tutte le carte di uno o più Pokémon, o una lista incollata.
// Nomi e numeri vengono dal catalogo TCGdex già scaricato; per i filtri (illustratore, Pokémon,
// varianti, rarità) si fa una richiesta a TCGdex per volta. Le immagini restano link diretti.
(function () {
  "use strict";
  var API = "https://api.tcgdex.net/v2/";
  var memo = {};

  function prendi(url) {
    if (memo[url]) return memo[url];
    memo[url] = fetch(url).then(function (r) {
      if (r.status === 404) return null;
      if (!r.ok) throw new Error("rete");
      return r.json();
    }).catch(function (e) { delete memo[url]; throw e; });
    return memo[url];
  }
  function q(s) { return encodeURIComponent(s); }
  function numero(localId) { var m = String(localId).match(/^0*(\d+)$/); return m ? +m[1] : null; }
  function confronto(a, b) {
    return (a.ord - b.ord) || ((numero(a.localId) || 9999) - (numero(b.localId) || 9999)) || String(a.localId).localeCompare(String(b.localId));
  }

  // una carta del catalogo (o, se manca, dai dati di TCGdex) nella forma usata dall'importazione
  function voce(id, riserva) {
    var c = window.Catalogo && Catalogo.perId && Catalogo.perId(id);
    if (c) return { id: id, name: c.name, l: c.l, alt: c.alt || null, localId: c.localId, setId: c.setId, setNome: c.setNome, setTot: c.setTot, image: c.image, ord: c.ord };
    var r = riserva || {}, setId = String(id).slice(0, String(id).lastIndexOf("-"));
    return { id: id, name: r.name || id, l: "en", alt: null, localId: r.localId || "", setId: setId, setNome: r.setNome || setId, setTot: r.setTot, image: r.image || "", ord: -1 };
  }

  // Le rarità «speciali» (nomi inglesi di TCGdex): illustrazioni, full art, secret, iper rare…
  var SPECIALI = ["Illustration rare", "Special illustration rare", "Hyper rare", "Ultra Rare", "Secret Rare", "Double rare",
    "Shiny rare", "Shiny Ultra Rare", "Shiny rare V", "Shiny rare VMAX", "Amazing Rare", "Radiant Rare", "Full Art Trainer",
    "Rare Holo LV.X", "Rare PRIME", "LEGEND", "ACE SPEC Rare", "Mega Hyper Rare", "Classic Collection", "Black White Rare",
    "Holo Rare V", "Holo Rare VMAX", "Holo Rare VSTAR", "Crown", "One Star", "Two Star", "Three Star", "One Shiny", "Two Shiny"];

  // ---- set: base (numerazione ufficiale), master (tutte + varianti), speciali (rarità alte e fuori numerazione)
  async function set(setId, tipo, opz) {
    opz = opz || {};
    var dati = (await prendi(API + "en/sets/" + q(setId))) || (await prendi(API + "it/sets/" + q(setId)));
    if (!dati || !dati.cards) throw new Error("set");
    var ufficiali = dati.cardCount && dati.cardCount.official || 0;
    var carte = dati.cards.map(function (c) { return voce(c.id, { name: c.name, localId: c.localId, image: c.image, setNome: dati.name, setTot: ufficiali }); });
    if (tipo === "base") {
      var base = carte.filter(function (c) { var n = numero(c.localId); return n != null && (!ufficiali || n <= ufficiali); });
      if (base.length) carte = base; // set senza numerazione (promo): si tengono tutte
    } else if (tipo === "speciali") {
      var rare = (await prendi(API + "en/cards?set.id=eq:" + q(setId) + "&rarity=" + q(SPECIALI.join("|")))) || [];
      var ids = {}; rare.forEach(function (c) { ids[c.id] = 1; });
      carte = carte.filter(function (c) { var n = numero(c.localId); return ids[c.id] || n == null || (ufficiali && n > ufficiali); });
    }
    var out = [];
    if (tipo === "master") {
      var rev = {}, prima = {};
      if (opz.reverse !== false && dati.cardCount && dati.cardCount.reverse) ((await prendi(API + "en/cards?set.id=" + q(setId) + "&variants.reverse=true")) || []).forEach(function (c) { rev[c.id] = 1; });
      if (opz.primaEd !== false && dati.cardCount && dati.cardCount.firstEd) ((await prendi(API + "en/cards?set.id=" + q(setId) + "&variants.firstEdition=true")) || []).forEach(function (c) { prima[c.id] = 1; });
      var dopo = [];
      carte.forEach(function (c) {
        out.push(c);
        var extra = [];
        if (prima[c.id]) extra.push(Object.assign({}, c, { variante: "1ª edizione" }));
        if (rev[c.id]) extra.push(Object.assign({}, c, { variante: "Reverse" }));
        if (opz.variantiInFondo) dopo = dopo.concat(extra); else out = out.concat(extra);
      });
      out = out.concat(dopo);
    } else out = carte;
    return { titolo: dati.name, carte: out, ufficiali: ufficiali, totale: dati.cards.length };
  }

  // ---- illustratore
  var illustratori = null;
  async function elencoIllustratori() {
    if (illustratori) return illustratori;
    var l = (await prendi(API + "en/illustrators")) || [];
    // TCGdex contiene qualche nome sporco (virgolette ripetute): si tengono quelli puliti
    illustratori = l.filter(function (n) { return n && n.length < 60 && (n.match(/"/g) || []).length <= 2; }).sort(function (a, b) { return a.localeCompare(b); });
    return illustratori;
  }
  async function artista(nome) {
    var l = (await prendi(API + "en/cards?illustrator=eq:" + q(nome))) || [];
    var carte = l.map(function (c) { return voce(c.id, c); }).sort(confronto);
    return { titolo: nome, carte: carte };
  }

  // ---- Pokémon: dal nome al numero del Pokédex, poi tutte le carte con quel numero
  async function numeroPokedex(nome) {
    var cand = window.Catalogo ? Catalogo.cerca(nome) : [];
    var n = Catalogo.norm(nome);
    var esatta = cand.filter(function (c) { return c.n === n || c.n2 === n; });
    var prova = (esatta.length ? esatta : cand).slice(0, 4);
    for (var i = 0; i < prova.length; i++) {
      var d = await prendi(API + "en/cards/" + q(prova[i].id));
      if (d && d.dexId && d.dexId.length) return { dex: d.dexId[0], nome: prova[i].name };
    }
    return null;
  }
  async function pokemon(nomi) {
    var gruppi = [], nonTrovati = [];
    for (var i = 0; i < nomi.length; i++) {
      var p = await numeroPokedex(nomi[i]);
      if (!p) { nonTrovati.push(nomi[i]); continue; }
      var l = (await prendi(API + "en/cards?dexId=eq:" + p.dex)) || [];
      gruppi.push({ titolo: p.nome, dex: p.dex, carte: l.map(function (c) { return voce(c.id, c); }).sort(confronto) });
    }
    return { gruppi: gruppi, nonTrovati: nonTrovati };
  }

  // ---- lista incollata: una carta per riga, anche con quantità («2x Lapras 16/102»)
  function pulisci(riga) {
    return String(riga).replace(/^\s*[-*•]\s*/, "").replace(/^\s*\d+\s*[x×]\s*/i, "").replace(/\s*[x×]\s*\d+\s*$/i, "")
      .replace(/\(\s*x?\d+\s*\)\s*$/i, "").replace(/[;,\t]+/g, " ").trim();
  }
  function lista(testo, opz) {
    opz = opz || {};
    var righe = String(testo || "").split(/\r?\n/).map(pulisci).filter(function (r) { return r && !/^#/.test(r); });
    var carte = [];
    righe.forEach(function (r) {
      if (opz.senzaCatalogo || !window.Catalogo || !Catalogo.pronto()) { carte.push({ manuale: true, name: r, riga: r }); return; }
      var res = Catalogo.cerca(r);
      if (res.length) carte.push(Object.assign(voce(res[0].id), { riga: r, incerta: !!res.simili }));
      else carte.push({ manuale: true, name: r, riga: r });
    });
    return { carte: carte, righe: righe.length };
  }

  // ---- dalla voce alla tasca del binder
  function nomeIn(c, lingua) {
    if (c.manuale) return c.name;
    if (lingua === "en") return c.l === "en" ? c.name : (c.alt && c.alt.l === "en" ? c.alt.name : c.name);
    return c.l === "it" ? c.name : (c.alt && c.alt.l === "it" ? c.alt.name : c.name);
  }
  function linguaUsata(c, lingua) {
    if (c.manuale) return "";
    var ha = function (l) { return c.l === l || (c.alt && c.alt.l === l); };
    return ha(lingua) ? lingua : c.l;
  }
  function immagineIn(c, lingua) {
    if (!c.image) return "";
    var l = linguaUsata(c, lingua), img = c.image.replace(/\/(it|en)\//, "/" + l + "/");
    return img + "/high.webp";
  }
  function tasca(c, lingua, st) {
    if (c.manuale) return { t: "c", n: c.name, set: "", img: "", st: st || 0, prio: 2, note: "" };
    var l = linguaUsata(c, lingua), si = window.Catalogo && Catalogo.set ? Catalogo.set(c.setId) : null;
    var setNome = si ? (l === "en" ? si.nomeEn || si.nome : (si.l === "it" ? si.nome : c.setNome)) : c.setNome;
    var set = setNome + " " + c.localId + (c.setTot ? "/" + c.setTot : "") + (l !== "it" ? " · " + l.toUpperCase() : "") + (c.variante ? " · " + c.variante : "");
    return { t: "c", n: nomeIn(c, lingua) + (c.variante ? " (" + c.variante + ")" : ""), set: set, img: immagineIn(c, lingua), st: st || 0, prio: 2, note: "", cid: c.id + (c.variante ? "#" + c.variante : "") };
  }

  window.BindersImport = { set: set, artista: artista, pokemon: pokemon, lista: lista, illustratori: elencoIllustratori,
    tasca: tasca, nomeIn: nomeIn, immagineIn: immagineIn, SPECIALI: SPECIALI };
})();
