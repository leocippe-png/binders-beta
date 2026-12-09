// Binders · template di curatela
// Un template prepara struttura e titoli; le carte le sceglie l'utente. Nessun contenuto di terzi.
window.BINDERS_TEMPLATES = [
  {
    id: "viaggio",
    nome: "Viaggio a tappe",
    desc: "Il binder come un racconto: copertina, tappe di due pagine e un finale. Pensato per la vetrina col QR.",
    applica: function (b) {
      var n = b.pages.length;
      var parti = [
        { title: "Il viaggio comincia", cap: "Inizio", desc: "La prima pagina: il frontespizio, il titolo, il personaggio o la carta da cui parte tutto.", len: 1 }
      ];
      var resto = n - 2, k = 1;
      while (resto > 0) { var l = Math.min(2, resto); parti.push({ title: "Tappa " + k, cap: "Il viaggio", desc: "Racconta qui questa tappa: un luogo, un tema, un momento.", len: l }); resto -= l; k++; }
      if (n > 1) parti.push({ title: "Il finale", cap: "Fine", desc: "La pagina che chiude il binder: la carta più importante, o quella che ti ha fatto iniziare.", len: 1 });
      var p = 1;
      b.tappe = parti.map(function (t) { var o = { id: "t" + p, title: t.title, cap: t.cap, desc: t.desc, from: p, to: p + t.len - 1 }; p += t.len; return o; });
      b.pages[0].h = "Frontespizio";
      b.pages[n - 1].h = n > 1 ? "Il finale" : b.pages[0].h;
      b.sottotitolo = "Un viaggio in " + n + " pagine.";
      return b;
    }
  },
  {
    id: "artisti",
    nome: "Una pagina per artista",
    desc: "Ogni pagina è dedicata a un illustratore: scegli le sue carte più belle, una per tasca.",
    applica: function (b) {
      b.pages.forEach(function (p, i) { p.h = "Artista " + (i + 1); });
      b.tappe = [{ id: "t1", title: "Gli illustratori", cap: "", desc: "Una pagina per ogni artista, le carte scelte per l'illustrazione.", from: 1, to: b.pages.length }];
      return b;
    }
  },
  {
    id: "linee",
    nome: "Una linea per riga",
    desc: "Per i binder da 9 tasche: ogni riga è una famiglia di tre carte dallo stesso set.",
    applica: function (b) {
      b.pages.forEach(function (p) { p.h = "Tre linee, una per riga"; });
      return b;
    }
  }
];

// Binder di esempio neutro: nessun gioco reale, nessuna immagine di terzi.
// Le illustrazioni sono disegni semplici generati qui, per far vedere com'è un binder compilato.
window.BINDERS_ESEMPIO = function (newBinder, newId) {
  function art(c1, c2, shape) {
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 63 88"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs>' +
      '<rect width="63" height="88" rx="4" fill="#fdfcf8"/><rect x="4" y="4" width="55" height="80" rx="3" fill="url(#g)"/>' + shape + '</svg>';
    return "data:image/svg+xml;utf8," + encodeURIComponent(s);
  }
  var monte = '<path d="M4 70 L22 38 L32 52 L44 30 L59 70 Z" fill="#ffffff" fill-opacity=".85"/>';
  var sole = '<circle cx="44" cy="26" r="9" fill="#fff4c2"/><path d="M4 66 Q31 54 59 66 V84 H4 Z" fill="#ffffff" fill-opacity=".7"/>';
  var onda = '<path d="M4 58 Q15 50 26 58 T48 58 T59 58 V84 H4 Z" fill="#ffffff" fill-opacity=".75"/><path d="M4 68 Q15 60 26 68 T48 68 T59 68 V84 H4 Z" fill="#ffffff" fill-opacity=".55"/>';
  var faro = '<rect x="27" y="34" width="9" height="36" fill="#fff"/><path d="M25 34 L31.5 24 L38 34 Z" fill="#fff"/><path d="M4 70 H59 V84 H4 Z" fill="#ffffff" fill-opacity=".6"/>';
  var bosco = '<path d="M12 70 L20 44 L28 70 Z M26 70 L35 38 L44 70 Z M40 70 L48 48 L56 70 Z" fill="#ffffff" fill-opacity=".8"/>';
  var stella = '<path d="M31.5 24 L36 38 L50 38 L39 47 L43 61 L31.5 52 L20 61 L24 47 L13 38 L27 38 Z" fill="#fff" fill-opacity=".9"/>';
  var b = newBinder({ nome: "Esempio · Il giro del mondo", gioco: "Altro", pagine: 5, tasche: 9 });
  b.sottotitolo = "Un binder di esempio: cinque pagine, tre tappe, carte immaginarie.";
  b.tappe = [
    { id: "e1", cap: "Partenza", title: "Il porto", desc: "La prima pagina: il mare, il faro e la carta da cui parte tutto.", from: 1, to: 1 },
    { id: "e2", cap: "Il viaggio", title: "Montagne e boschi", desc: "Una pagina per le cime, una per i boschi. Le carte di ogni riga vengono dallo stesso set.", from: 2, to: 3 },
    { id: "e3", cap: "Arrivo", title: "Il cielo di notte", desc: "Il finale, con le carte più rare.", from: 4, to: 5 }
  ];
  var dati = [
    [1, "Il porto", [["Faro sulla scogliera", "p", faro, "#3a6ea5", "#9cc3e6", 2], ["Onda lunga", "c", onda, "#2b7a8c", "#8fd3d9", 2], ["Gabbiano", "c", sole, "#e98b5f", "#f8d5a3", 1], ["Barca a vela", "c", onda, "#355c9e", "#b5cdf0", 0, 4, 1]]],
    [2, "Le cime", [["Vetta all'alba", "c", monte, "#c06c84", "#f8b195", 2], ["Ghiacciaio", "c", monte, "#4b79a1", "#cfe3f5", 2], ["Rifugio", "c", monte, "#6c5b7b", "#c9b6d6", 1], ["Aquila", "c", sole, "#a0522d", "#f2c38f", 0, 12, 1], ["Camoscio", "c", monte, "#7a6a53", "#d8c9a7", 0, 6, 2]]],
    [3, "I boschi", [["Sentiero", "c", bosco, "#2f6b4f", "#a8d5b5", 2], ["Fungo rosso", "c", bosco, "#8c3b3b", "#e8b4a0", 2], ["Volpe", "c", bosco, "#c2622d", "#f3c79b", 2], ["Cervo", "c", bosco, "#5b4636", "#c9a98a", 0, 9, 2]]],
    [4, "Le stelle", [["Stella polare", "c", stella, "#1f2a5a", "#4f5fa8", 2], ["Cometa", "c", stella, "#2a1f5a", "#7b5fa8", 0, 25, 1], ["Luna piena", "c", sole, "#1d2b4f", "#6c7fb3", 1]]],
    [5, "Il finale", [["Aurora", "c", stella, "#0f3b3a", "#4fb3a2", 0, 40, 1], ["Diario di viaggio", "p", sole, "#8a6d3b", "#e8d3a2", 2]]]
  ];
  dati.forEach(function (d) {
    var p = b.pages[d[0] - 1]; p.h = d[1];
    d[2].forEach(function (c, k) {
      p.s[k] = { t: c[1], n: c[0], set: c[1] === "p" ? "Stampa d'arte" : "Set di esempio " + (10 + k) + "/90", img: art(c[3], c[4], c[2]), st: c[5], prio: c[7] || 2, note: "" };
      if (c[6] != null) p.s[k].max = c[6];
    });
  });
  b.esempio = true;
  return b;
};
