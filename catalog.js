// Binders · catalogo carte (TCGdex), cercato sul dispositivo
// Scarica una volta l'elenco delle carte (solo testo: id, numero, nome, link all'immagine) e dei set,
// in italiano e in inglese, e lo tiene in memoria e nella cache del browser per 7 giorni.
// Le immagini NON vengono scaricate né copiate: restano link diretti ad assets.tcgdex.net.
(function () {
  "use strict";
  var API = "https://api.tcgdex.net/v2/";
  var TTL = 7 * 24 * 3600 * 1000, CACHE = "binders-catalogo-v1";
  var lingue = ["it", "en"], dati = null, caricamento = null;

  function norm(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/δ/g, "delta").replace(/[^a-z0-9]+/g, "");
  }
  function parole(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
      .split(/[^a-z0-9]+/).filter(Boolean);
  }
  function numero(s) { var m = String(s).match(/^0*(\d+)/); return m ? m[1] : String(s).toLowerCase(); }

  async function prendi(url) {
    var stamp = "binders.cat." + url;
    try {
      if (window.caches) {
        var c = await caches.open(CACHE), hit = await c.match(url), ts = +localStorage.getItem(stamp) || 0;
        if (hit && Date.now() - ts < TTL) return await hit.json();
        var r = await fetch(url); if (!r.ok) throw new Error("rete");
        await c.put(url, r.clone()); try { localStorage.setItem(stamp, String(Date.now())); } catch (e) {}
        return await r.json();
      }
    } catch (e) { /* cache non disponibile: si va in rete */ }
    var r2 = await fetch(url); if (!r2.ok) throw new Error("rete"); return r2.json();
  }

  async function carica() {
    if (dati) return dati;
    if (caricamento) return caricamento;
    caricamento = (async function () {
      var parti = await Promise.all(lingue.map(function (l) {
        return Promise.all([prendi(API + l + "/cards"), prendi(API + l + "/sets")]).then(function (x) { return { l: l, carte: x[0], set: x[1] }; });
      }));
      var setInfo = {}, ordine = {}, carte = [], visti = {};
      parti.forEach(function (p) {
        p.set.forEach(function (s, i) {
          var k = p.l + "|" + s.id;
          setInfo[k] = { nome: s.name, tot: s.cardCount && (s.cardCount.official || s.cardCount.total) };
          if (ordine[s.id] == null || p.l === "en") ordine[s.id] = i; // ordine di uscita dei set
        });
      });
      parti.forEach(function (p) {
        p.carte.forEach(function (c) {
          var setId = String(c.id).slice(0, Math.max(0, String(c.id).lastIndexOf("-")));
          var chiave = c.id;
          // stessa carta in italiano e in inglese: si tiene una voce sola, con l'italiano davanti
          if (visti[chiave]) { var g = visti[chiave]; if (!g.alt) { g.alt = { l: p.l, name: c.name }; if (norm(c.name) !== g.n) { g.n2 = norm(c.name); g.w = g.w.concat(parole(c.name)); } } if (!g.image && c.image) g.image = c.image; return; }
          var si = setInfo[p.l + "|" + setId] || setInfo["en|" + setId] || setInfo["it|" + setId] || {};
          var v = { id: c.id, l: p.l, name: c.name, localId: c.localId, num: numero(c.localId), image: c.image || "",
            setId: setId, setNome: si.nome || setId, setTot: si.tot, ord: ordine[setId] == null ? -1 : ordine[setId],
            n: norm(c.name), w: parole(c.name), sn: norm(si.nome) + " " + norm(setId) };
          visti[chiave] = v; carte.push(v);
        });
      });
      var elencoSet = {};
      Object.keys(setInfo).forEach(function (k) {
        var l = k.slice(0, 2), id = k.slice(3), si = setInfo[k], e = elencoSet[id];
        if (!e) elencoSet[id] = { id: id, nome: si.nome, nomeEn: l === "en" ? si.nome : "", tot: si.tot, l: l, ord: ordine[id] == null ? -1 : ordine[id] };
        else { if (l === "it") { e.nome = si.nome; e.l = "it"; } else e.nomeEn = si.nome; if (!e.tot) e.tot = si.tot; }
      });
      var sets = Object.keys(elencoSet).map(function (id) { var e = elencoSet[id]; e.n = norm(e.nome) + " " + norm(e.nomeEn) + " " + norm(id); return e; });
      sets.sort(function (a, b) { return b.ord - a.ord; });
      dati = { carte: carte, totale: carte.length, sets: sets, perId: visti };
      return dati;
    })();
    try { return await caricamento; } catch (e) { caricamento = null; throw e; }
  }

  // «Lapras 16», «lapras 016/091», «Feraligatr Expedition», «hooh», «ricerca accademica»
  function cerca(q, opz) {
    if (!dati) return [];
    opz = opz || {};
    var t = String(q || "").trim(); if (!t) return [];
    var nums = [], testo = [];
    t.split(/\s+/).forEach(function (x) {
      var m = x.match(/^#?0*(\d+)(?:\/\d+)?$/);
      if (m) nums.push(m[1]); else testo.push(x);
    });
    var qn = norm(testo.join(" ")), toks = testo.map(norm).filter(Boolean);
    var out = [];
    for (var i = 0; i < dati.carte.length; i++) {
      var c = dati.carte[i];
      if (opz.lingua && c.l !== opz.lingua && !(c.alt && c.alt.l === opz.lingua)) continue;
      if (opz.soloImmagini && !c.image) continue;
      if (nums.length && nums.indexOf(c.num) < 0) continue;
      var score = 0, ok = true;
      if (qn) {
        // nome intero: uguale, all'inizio, dentro (anche il nome nell'altra lingua)
        if (c.n === qn || c.n2 === qn) score += 100;
        else if (c.n.indexOf(qn) === 0 || (c.n2 && c.n2.indexOf(qn) === 0)) score += 15;
        var attaccato = c.n.indexOf(qn) >= 0 || (c.n2 && c.n2.indexOf(qn) >= 0);
        // ogni parola deve comparire nel nome o nel set; una parola intera vale più di un inizio di parola
        for (var k = 0; k < toks.length && ok; k++) {
          var tk = toks[k];
          if (c.w.some(function (w) { return w === tk; })) score += 40;
          else if (c.w.some(function (w) { return w.indexOf(tk) === 0; })) score += 20;
          else if (c.n.indexOf(tk) >= 0 || (c.n2 && c.n2.indexOf(tk) >= 0)) score += 5;
          else if (c.sn.indexOf(tk) >= 0) score += 4;
          else ok = false;
        }
        if (!ok && attaccato) { ok = true; score += 30; } // «hooh», «mrmime»: tutto attaccato
      }
      if (!ok || (!qn && !nums.length)) continue;
      if (c.l === "it") score += 1;
      if (c.image) score += 1;
      out.push({ c: c, s: score });
    }
    out.sort(function (a, b) { return b.s - a.s || b.c.ord - a.c.ord; });
    var res = out.map(function (x) { return x.c; });
    // nessuna carta con tutte le parole: risultati simili, con almeno metà delle parole (le più lunghe contano di più)
    if (!res.length && toks.length > 1) {
      var sim = [];
      for (var j = 0; j < dati.carte.length; j++) {
        var d = dati.carte[j];
        if (opz.lingua && d.l !== opz.lingua && !(d.alt && d.alt.l === opz.lingua)) continue;
        if (nums.length && nums.indexOf(d.num) < 0) continue;
        var hit = 0, peso = 0;
        toks.forEach(function (tk) { if (tk.length < 3) return;
          if (d.w.some(function (w) { return w === tk; })) { hit++; peso += tk.length * 2; }
          else if (d.w.some(function (w) { return w.indexOf(tk) === 0; })) { hit++; peso += tk.length; } });
        if (hit && hit * 2 >= toks.filter(function (tk) { return tk.length >= 3; }).length) sim.push({ c: d, s: peso * 10 + hit + (d.l === "it" ? 1 : 0) });
      }
      sim.sort(function (a, b) { return b.s - a.s || b.c.ord - a.c.ord; });
      res = sim.map(function (x) { return x.c; }); res.simili = true;
    }
    return res;
  }

  // set per nome o codice: «151», «spada scudo», «sv03.5»; i più recenti per primi
  function cercaSet(q) {
    if (!dati) return [];
    var t = parole(q).map(norm);
    if (!t.length) return dati.sets.slice();
    return dati.sets.filter(function (s) { return t.every(function (w) { return s.n.indexOf(w) >= 0; }); });
  }
  window.Catalogo = { carica: carica, cerca: cerca, cercaSet: cercaSet, norm: norm,
    perId: function (id) { return dati ? dati.perId[id] || null : null; },
    set: function (id) { if (!dati) return null; for (var i = 0; i < dati.sets.length; i++) if (dati.sets[i].id === id) return dati.sets[i]; return null; },
    pronto: function () { return !!dati; } };
})();
