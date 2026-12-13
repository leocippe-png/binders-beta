// Binders · archivio dati
// Due archivi con la stessa interfaccia:
//  - "demo": tutto sul dispositivo (localStorage), nessun account. È quello attivo finché non si accede.
//  - "cloud": Firebase Auth (email e password) + Firestore, attivo dopo l'accesso, se Firebase è configurato.
// Modello Firestore:
//  users/{uid}/binders/{binderId}   il binder completo (privato: solo il proprietario)
//  vetrine/{binderId}               copia pubblica in sola lettura, se il proprietario la pubblica
//  config/flags                     interruttori dell'app (solo lettura)
//  attesa/{email}                   lista d'attesa (solo creazione)
//  contatti/{auto}                   contatti e segnalazioni (solo creazione)
(function () {
  "use strict";
  var cfg = window.FIREBASE_CONFIG;
  var hasCloud = !!(cfg && cfg.apiKey && window.firebase);
  var LS = "binders.v1.";

  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  // la vetrina non porta i dati privati della mancolista (prezzi massimi, priorità)
  function publicCopy(b) {
    var p = clone(b);
    p.pages.forEach(function (pg) { pg.s.forEach(function (s) { delete s.max; delete s.prio; delete s.priv; }); });
    delete p.publicId; delete p.eraPubblico;
    return p;
  }

  // ---------- memoria del dispositivo ----------
  // localStorage può mancare o rifiutare (navigazione privata, anteprime): in quel caso i dati restano in memoria
  var mem = {}, lsOk = (function () { try { localStorage.setItem("binders.t", "1"); localStorage.removeItem("binders.t"); return true; } catch (e) { return false; } })();
  var ls = {
    getItem: function (k) { if (!lsOk) return k in mem ? mem[k] : null; try { return localStorage.getItem(k); } catch (e) { return null; } },
    // se il browser rifiuta la scrittura (spazio finito) l'errore arriva all'app: niente «Salvato» falso
    setItem: function (k, v) { if (!lsOk) { mem[k] = v; return; } try { localStorage.setItem(k, v); } catch (e) { var er = new Error("spazio"); er.code = "spazio"; throw er; } },
    removeItem: function (k) { delete mem[k]; if (lsOk) try { localStorage.removeItem(k); } catch (e) {} }
  };
  var local = {
    list: function () {
      var ids = JSON.parse(ls.getItem(LS + "index") || "[]");
      return Promise.resolve(ids.map(function (id) { return JSON.parse(ls.getItem(LS + "b." + id) || "null"); }).filter(Boolean));
    },
    get: function (id) { return Promise.resolve(JSON.parse(ls.getItem(LS + "b." + id) || "null")); },
    save: function (b) {
      b.updated = Date.now(); delete b.eraPubblico;
      ls.setItem(LS + "b." + b.id, JSON.stringify(b));
      var ids = JSON.parse(ls.getItem(LS + "index") || "[]");
      if (ids.indexOf(b.id) < 0) { ids.unshift(b.id); ls.setItem(LS + "index", JSON.stringify(ids)); }
      ls.removeItem(LS + "v." + b.id); // le copie delle versioni precedenti non servono più
      return Promise.resolve(b);
    },
    remove: function (id) {
      ls.removeItem(LS + "b." + id); ls.removeItem(LS + "v." + id);
      var ids = JSON.parse(ls.getItem(LS + "index") || "[]").filter(function (x) { return x !== id; });
      ls.setItem(LS + "index", JSON.stringify(ids));
      return Promise.resolve();
    },
    vetrina: function (id) { var b = JSON.parse(ls.getItem(LS + "b." + id) || "null"); return Promise.resolve(b && b.pubblico ? publicCopy(b) : null); }
  };

  // ---------- cloud ----------
  var cloud = null, auth = null, fs = null, current = null;
  if (hasCloud) {
    firebase.initializeApp(cfg);
    auth = firebase.auth(); fs = firebase.firestore();
    try { auth.useDeviceLanguage(); } catch (e) {}
    // interruttori remoti: config/flags su Firestore prevale su flags.js
    window.BINDERS_FLAGS_READY = fs.collection("config").doc("flags").get().then(function (d) {
      if (d.exists) Object.assign(window.BINDERS_FLAGS || (window.BINDERS_FLAGS = {}), d.data());
    }).catch(function () {});
    var col = function () { return fs.collection("users").doc(current.uid).collection("binders"); };
    cloud = {
      list: function () { return col().orderBy("updated", "desc").get().then(function (qs) { var a = []; qs.forEach(function (d) { a.push(d.data()); }); return a; }); },
      get: function (id) { return col().doc(id).get().then(function (s) { return s.exists ? s.data() : null; }); },
      save: function (b) {
        b.updated = Date.now(); b.owner = current.uid;
        var era = b.eraPubblico; delete b.eraPubblico;
        var batch = fs.batch();
        batch.set(col().doc(b.id), b);
        var v = fs.collection("vetrine").doc(b.id);
        if (b.pubblico) { var p = publicCopy(b); p.owner = current.uid; batch.set(v, p); }
        else if (era) batch.delete(v);
        return batch.commit().then(function () { return b; });
      },
      remove: function (id, eraPubblico) {
        var batch = fs.batch(); batch.delete(col().doc(id));
        if (eraPubblico) batch.delete(fs.collection("vetrine").doc(id));
        return batch.commit();
      },
      vetrina: function (id) { return fs.collection("vetrine").doc(id).get().then(function (s) { return s.exists ? s.data() : null; }); }
    };
  }

  function active() { return current && cloud ? cloud : local; }
  var api = {
    get mode() { return current && cloud ? "cloud" : "demo"; },
    cloudDisponibile: hasCloud,
    user: function () { return current; },
    onAuth: function (cb) {
      if (!hasCloud) { cb(null); return; }
      auth.onAuthStateChanged(function (u) { current = u ? { uid: u.uid, email: u.email, verificata: u.emailVerified } : null; cb(current); });
    },
    signUp: function (email, pw) { return auth.createUserWithEmailAndPassword(email, pw).then(function (r) { try { r.user.sendEmailVerification(); } catch (e) {} return r; }); },
    signIn: function (email, pw) { return auth.signInWithEmailAndPassword(email, pw); },
    reset: function (email) { return auth.sendPasswordResetEmail(email); },
    signOut: function () { return hasCloud ? auth.signOut() : Promise.resolve(); },
    list: function () { return active().list(); },
    get: function (id) { return active().get(id); },
    save: function (b) { return active().save(b); },
    remove: function (id, eraPubblico) { return active().remove(id, eraPubblico); },
    // la vetrina si cerca prima nel cloud (link condivisi), poi sul dispositivo
    vetrina: function (id) {
      // se la rete non risponde entro 4 secondi si guarda sul dispositivo
      var c = cloud ? Promise.race([cloud.vetrina(id).catch(function () { return null; }), new Promise(function (r) { setTimeout(function () { r(null); }, 4000); })]) : Promise.resolve(null);
      return c.then(function (v) { return v || local.vetrina(id); });
    },
    // binder rimasti sul dispositivo, da portare nell'account dopo l'accesso
    locali: function () { return local.list(); },
    porta: function (b) { var copia = clone(b); copia.eraPubblico = false; return cloud.save(copia).then(function () { return local.remove(b.id); }); },
    // invia di nuovo l'email di conferma dell'indirizzo
    verifica: function () { return auth.currentUser ? auth.currentUser.sendEmailVerification() : Promise.resolve(); },
    // elimina l'account: prima tutti i binder e le vetrine, poi l'utente. Se l'accesso è vecchio serve la password.
    eliminaAccount: async function (password) {
      var u = auth.currentUser; if (!u) throw new Error("nessun account");
      if (password) await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email, password));
      var lista = await cloud.list();
      for (var i = 0; i < lista.length; i++) await cloud.remove(lista[i].id, !!lista[i].pubblico);
      await u.delete();
    },
    // lista d'attesa: un documento per email, solo creazione
    attesa: function (email, dati) {
      if (!fs) return Promise.reject(new Error("chiusa"));
      var e = String(email || "").trim().toLowerCase();
      return fs.collection("attesa").doc(e).set(Object.assign({ email: e, quando: firebase.firestore.FieldValue.serverTimestamp() }, dati || {}));
    },
    // contatti e segnalazioni: un documento nuovo per messaggio, solo creazione
    contatta: function (d) {
      if (!fs) return Promise.reject(new Error("chiusa"));
      var u = firebase.auth().currentUser;
      return fs.collection("contatti").add({
        tipo: d.tipo, testo: String(d.testo || "").trim().slice(0, 2000),
        email: String(d.email || "").trim().toLowerCase().slice(0, 254),
        rif: String(d.rif || "").slice(0, 80), pagina: String(d.pagina || "").slice(0, 200),
        uid: u ? u.uid : "", quando: firebase.firestore.FieldValue.serverTimestamp()
      });
    }
  };
  api.newId = uid;
  api.clone = clone;
  window.BindersStore = api;
})();
