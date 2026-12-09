// Binders · archivio dati
// Due modalità con la stessa interfaccia:
//  - "demo": tutto sul dispositivo (localStorage), nessun account. Parte da sola se Firebase non è configurato.
//  - "cloud": Firebase Auth (email e password) + Firestore, multi-utente.
// Modello Firestore:
//  users/{uid}/binders/{binderId}   il binder completo (privato: solo il proprietario)
//  vetrine/{binderId}               copia pubblica in sola lettura, se il proprietario la pubblica
(function () {
  "use strict";
  var cfg = window.FIREBASE_CONFIG;
  var cloud = !!(cfg && cfg.apiKey && window.firebase);
  var LS = "binders.v1.";
  // localStorage può mancare o rifiutare (navigazione privata, anteprime): in quel caso i dati restano in memoria
  var mem = {}, lsOk = (function () { try { localStorage.setItem("binders.t", "1"); localStorage.removeItem("binders.t"); return true; } catch (e) { return false; } })();
  var ls = {
    getItem: function (k) { if (!lsOk) return k in mem ? mem[k] : null; try { return localStorage.getItem(k); } catch (e) { return null; } },
    // se il browser rifiuta la scrittura (spazio finito) l'errore arriva all'app: niente «Salvato» falso
    setItem: function (k, v) { if (!lsOk) { mem[k] = v; return; } try { localStorage.setItem(k, v); } catch (e) { var er = new Error("spazio"); er.code = "spazio"; throw er; } },
    removeItem: function (k) { delete mem[k]; if (lsOk) try { localStorage.removeItem(k); } catch (e) {} }
  };

  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  // la vetrina non porta i dati privati della mancolista (prezzi massimi, note private)
  function publicCopy(b) {
    var p = clone(b);
    p.pages.forEach(function (pg) { pg.s.forEach(function (s) { delete s.max; delete s.prio; delete s.priv; }); });
    delete p.publicId;
    return p;
  }

  // ---------- demo ----------
  var demo = {
    mode: "demo",
    user: function () { return { uid: "demo", email: null, demo: true }; },
    onAuth: function (cb) { cb(demo.user()); },
    signUp: function () { return Promise.reject(new Error("In modalità demo non servono account.")); },
    signIn: function () { return Promise.reject(new Error("In modalità demo non servono account.")); },
    signOut: function () { return Promise.resolve(); },
    list: function () {
      var ids = JSON.parse(ls.getItem(LS + "index") || "[]");
      return Promise.resolve(ids.map(function (id) { return JSON.parse(ls.getItem(LS + "b." + id) || "null"); }).filter(Boolean));
    },
    get: function (id) { return Promise.resolve(JSON.parse(ls.getItem(LS + "b." + id) || "null")); },
    save: function (b) {
      b.updated = Date.now();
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
  var api = demo;
  if (cloud) {
    firebase.initializeApp(cfg);
    var auth = firebase.auth(), fs = firebase.firestore();
    try { fs.enablePersistence().catch(function () {}); } catch (e) {}
    var current = null;
    // interruttore remoto: config/flags su Firestore prevale su flags.js
    window.BINDERS_FLAGS_READY = fs.collection("config").doc("flags").get().then(function (d) {
      if (d.exists) Object.assign(window.BINDERS_FLAGS || (window.BINDERS_FLAGS = {}), d.data());
    }).catch(function () {});
    var col = function () { return fs.collection("users").doc(current.uid).collection("binders"); };
    api = {
      mode: "cloud",
      user: function () { return current; },
      onAuth: function (cb) { auth.onAuthStateChanged(function (u) { current = u ? { uid: u.uid, email: u.email } : null; cb(current); }); },
      signUp: function (email, pw) { return auth.createUserWithEmailAndPassword(email, pw); },
      signIn: function (email, pw) { return auth.signInWithEmailAndPassword(email, pw); },
      reset: function (email) { return auth.sendPasswordResetEmail(email); },
      signOut: function () { return auth.signOut(); },
      list: function () { return col().orderBy("updated", "desc").get().then(function (qs) { var a = []; qs.forEach(function (d) { a.push(d.data()); }); return a; }); },
      get: function (id) { return col().doc(id).get().then(function (s) { return s.exists ? s.data() : null; }); },
      save: function (b) {
        b.updated = Date.now(); b.owner = current.uid;
        var batch = fs.batch();
        batch.set(col().doc(b.id), b);
        var v = fs.collection("vetrine").doc(b.id);
        if (b.pubblico) { var p = publicCopy(b); p.owner = current.uid; batch.set(v, p); }
        else if (b.eraPubblico) batch.delete(v);
        delete b.eraPubblico;
        return batch.commit().then(function () { return b; });
      },
      remove: function (id) {
        var batch = fs.batch(); batch.delete(col().doc(id)); batch.delete(fs.collection("vetrine").doc(id));
        return batch.commit();
      },
      vetrina: function (id) { return fs.collection("vetrine").doc(id).get().then(function (s) { return s.exists ? s.data() : null; }); }
    };
  }
  api.newId = uid;
  api.clone = clone;
  window.BindersStore = api;
})();
