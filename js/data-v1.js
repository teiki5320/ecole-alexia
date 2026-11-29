/* =====================================================================
   La Malle à costumes — accès aux données (v1)

   TOUT ce qui lit ou écrit des données passe par ce fichier.
   Aujourd'hui : stockage dans le navigateur (localStorage), avec les
   données d'exemple de la maquette.

   Pour brancher plus tard un stockage partagé entre bénévoles, il suffit
   de réécrire l'intérieur des fonctions de l'objet `Data` (en bas),
   sans changer leur nom, leurs paramètres ni ce qu'elles renvoient.
   Toutes renvoient une promesse : un vrai serveur peut donc répondre
   plus tard sans rien changer dans app-v1.js.

   Forme des données renvoyées par Data.toutCharger() :
   {
     items:   [{ id, name, cat, size, desc, tint, photo }]
     rentals: [{ id, itemId, child, classe, parent, phone, from, to,
                 status, by, deposit, created, back }]
              status : 'demande' | 'réservé' | 'en cours' | 'rendu' | 'refusé'
              from / to / back : dates 'AAAA-MM-JJ'
     log:     [{ who, what, t }]          (le plus récent en premier)
     inv:     { marques: { [itemId]: 'ok' | 'abime' | 'manque' },
                date: 'AAAA-MM-JJ' | null, par: prénom | null }
   }
   ===================================================================== */
const Data = (() => {
  const CLE = 'malle-a-costumes-donnees';
  const CLE_BENEVOLE = 'malle-a-costumes-benevole';
  const TINTS = ['#FDE3D3', '#D7F0EC', '#DCEBFB', '#FEF3C7', '#E8E4FB', '#F3E6D8'];
  const JOUR = 86400000;

  /* ---------- outils internes ---------- */
  const iso = d => {
    const x = new Date(d);
    return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  };
  const aujourdhui = () => iso(Date.now());
  const dans = n => { const x = new Date(); x.setDate(x.getDate() + n); return iso(x); };
  const uid = () => Math.random().toString(36).slice(2, 9);
  const copie = o => JSON.parse(JSON.stringify(o));

  function donneesExemple() {
    const items = [
      ['Pirate', 'Déguisement', '6-8 ans', 'Chemise, gilet, bandeau, sabre en mousse'],
      ['Dinosaure', 'Déguisement', '4-6 ans', 'Combinaison à capuche avec queue'],
      ['Chevalier', 'Déguisement', '8-10 ans', 'Tunique, cape, casque, épée et bouclier en mousse'],
      ['Couronne dorée', 'Accessoire', 'Taille unique', 'Couronne réglable'],
      ['Fée', 'Déguisement', '4-6 ans', 'Robe, ailes et baguette'],
      ['Chapeau de cow-boy', 'Accessoire', 'Enfant', 'Chapeau en feutre'],
      ['Princesse', 'Déguisement', '6-8 ans', 'Robe longue et diadème'],
      ['Cape de sorcier', 'Accessoire', 'Enfant', 'Cape à capuche étoilée'],
      ['Super-héros', 'Déguisement', '8-10 ans', 'Combinaison, cape et masque'],
      ['Lion', 'Déguisement', '3-5 ans', 'Combinaison avec crinière']
    ].map((a, i) => ({ id: 'i' + i, name: a[0], cat: a[1], size: a[2], desc: a[3], tint: TINTS[i % 6], photo: null }));
    const r = (itemId, child, classe, parent, from, to, status, by, deposit) => ({
      id: uid(), itemId, child, classe, parent, phone: '06 12 34 56 78', from, to, status, by, deposit,
      created: Date.now() - Math.random() * 3 * JOUR
    });
    const rentals = [
      r('i0', 'Inès', 'CE1', 'M. Martin', dans(-14), dans(-3), 'en cours', 'Karim', true),
      r('i3', 'Awa', 'CP', 'Mme Diallo', dans(-8), dans(-1), 'en cours', 'Sophie', false),
      r('i1', 'Jules', 'MS', 'Mme Robin', dans(-3), dans(3), 'en cours', 'Julie', true),
      r('i6', 'Rose', 'CE2', 'M. Lefèvre', dans(-1), dans(5), 'en cours', 'Sophie', true),
      r('i4', 'Lina', 'GS', 'Mme Petit', dans(7), dans(14), 'demande', null, false),
      r('i5', 'Tom', 'CE1', 'Mme Roy', dans(2), dans(9), 'demande', null, false),
      r('i9', 'Nino', 'PS', 'M. Bernard', dans(-20), dans(-12), 'rendu', 'Karim', true)
    ];
    const log = [
      { who: 'Julie', what: 'a ajouté Lion (3-5 ans) au catalogue', t: Date.now() - 26 * 3600000 },
      { who: 'Karim', what: 'a enregistré le retour de Lion, état OK', t: Date.now() - 20 * 3600000 },
      { who: 'Sophie', what: 'a loué Princesse à Rose, CE2', t: Date.now() - 3 * 3600000 }
    ];
    return { items, rentals, log, inv: { marques: {}, date: null, par: null } };
  }

  function ecrire(b) {
    try { localStorage.setItem(CLE, JSON.stringify(b)); }
    catch (e) { throw new Error("Mémoire pleine : impossible d'enregistrer (photo trop lourde ?)"); }
  }
  function lire() {
    try { const b = JSON.parse(localStorage.getItem(CLE)); if (b && b.items) return b; } catch (e) { }
    const b = donneesExemple();
    try { ecrire(b); } catch (e) { }
    return b;
  }

  let base = lire();

  // Applique une modification sur une copie, l'enregistre, puis la garde.
  // Si l'enregistrement échoue, rien n'est changé.
  function modifier(fn) {
    const b = copie(base);
    const res = fn(b);
    ecrire(b);
    base = b;
    return copie(res === undefined ? null : res);
  }
  function journaliser(b, qui, quoi) { b.log.unshift({ who: qui || 'Famille', what: quoi, t: Date.now() }); }
  function article(b, id) {
    const i = b.items.find(x => x.id === id);
    if (!i) throw new Error('Article introuvable');
    return i;
  }
  function trouverLocation(b, id, statutAttendu) {
    const r = b.rentals.find(x => x.id === id);
    if (!r) throw new Error('Location introuvable');
    if (statutAttendu && r.status !== statutAttendu) throw new Error('Cette location a déjà été traitée');
    return r;
  }

  /* ---------- fonctions publiques ---------- */
  return {
    /** Tout lire d'un coup (articles, locations, journal, inventaire). */
    async toutCharger() {
      return copie(base);
    },

    /* --- Articles --- */
    async listerArticles() { return copie(base.items); },
    async lireArticle(id) { return copie(base.items.find(x => x.id === id) || null); },
    /** { name, cat, size, desc, photo } — photo : image en data URL ou null */
    async ajouterArticle({ name, cat, size, desc, photo }, benevole) {
      return modifier(b => {
        const i = { id: uid(), name, cat, size, desc: desc || '—', tint: TINTS[b.items.length % 6], photo: photo || null };
        b.items.unshift(i);
        journaliser(b, benevole, `a ajouté ${name} (${size}) au catalogue`);
        return i;
      });
    },

    /* --- Locations --- */
    async listerLocations() { return copie(base.rentals); },
    /** Demande d'une famille : { itemId, parent, child, classe, phone, from, to } */
    async creerDemande({ itemId, parent, child, classe, phone, from, to }) {
      if (to < from) throw new Error('La date de retour est avant le retrait');
      return modifier(b => {
        const i = article(b, itemId);
        const r = { id: uid(), itemId, child, classe, parent, phone, from, to, status: 'demande', by: null, deposit: false, created: Date.now() };
        b.rentals.push(r);
        journaliser(b, parent, `a demandé ${i.name} pour ${child}, ${classe}`);
        return r;
      });
    },
    /** La demande passe en « réservé ». */
    async accepterDemande(id, benevole) {
      return modifier(b => {
        const r = trouverLocation(b, id, 'demande');
        r.status = 'réservé'; r.by = benevole;
        journaliser(b, benevole, `a accepté la demande de ${r.parent} pour ${article(b, r.itemId).name}`);
        return r;
      });
    },
    async refuserDemande(id, benevole) {
      return modifier(b => {
        const r = trouverLocation(b, id, 'demande');
        r.status = 'refusé'; r.by = benevole;
        journaliser(b, benevole, `a refusé la demande de ${r.parent} pour ${article(b, r.itemId).name}`);
        return r;
      });
    },
    /** Location au comptoir : { itemId, child, classe, parent, phone, jours, deposit } */
    async louerAuComptoir({ itemId, child, classe, parent, phone, jours, deposit }, benevole) {
      return modifier(b => {
        const i = article(b, itemId);
        if (b.rentals.some(x => x.itemId === itemId && x.status === 'en cours')) throw new Error('Cet article est déjà loué');
        const r = { id: uid(), itemId, child, classe, parent, phone, from: aujourdhui(), to: dans(jours), status: 'en cours', by: benevole, deposit: !!deposit, created: Date.now() };
        b.rentals.push(r);
        journaliser(b, benevole, `a loué ${i.name} à ${child}, ${classe}`);
        return r;
      });
    },
    /** « Retiré » : la famille est venue chercher l'article, la location démarre. */
    async marquerRetire(id, benevole) {
      return modifier(b => {
        const r = trouverLocation(b, id, 'réservé');
        r.status = 'en cours'; r.by = benevole;
        journaliser(b, benevole, `a remis ${article(b, r.itemId).name} à la famille de ${r.child}`);
        return r;
      });
    },
    /** « Rendu » : l'article redevient disponible. */
    async marquerRendu(id, benevole) {
      return modifier(b => {
        const r = trouverLocation(b, id, 'en cours');
        r.status = 'rendu'; r.back = aujourdhui();
        journaliser(b, benevole, `a enregistré le retour de ${article(b, r.itemId).name} (${r.child})`);
        return r;
      });
    },

    /* --- Inventaire --- */
    async lireInventaire() { return copie(base.inv); },
    /** etat : 'ok' | 'abime' | 'manque' | null (efface) */
    async marquerInventaire(itemId, etat) {
      return modifier(b => {
        if (etat) b.inv.marques[itemId] = etat; else delete b.inv.marques[itemId];
        return b.inv;
      });
    },
    async recommencerInventaire() {
      return modifier(b => { b.inv.marques = {}; return b.inv; });
    },
    /** Enregistre la date et le bénévole, note le résultat dans le journal. */
    async terminerInventaire(benevole) {
      return modifier(b => {
        const v = Object.values(b.inv.marques);
        const m = v.filter(x => x === 'manque').length, a = v.filter(x => x === 'abime').length;
        b.inv = { marques: {}, date: aujourdhui(), par: benevole };
        journaliser(b, benevole, `a terminé l'inventaire : ${m} manquant${m > 1 ? 's' : ''}, ${a} abîmé${a > 1 ? 's' : ''}`);
        return { manquants: m, abimes: a };
      });
    },

    /* --- Journal --- */
    async listerJournal() { return copie(base.log); },

    /* --- Démo --- */
    async reinitialiserDemo() {
      base = donneesExemple();
      ecrire(base);
      try { localStorage.removeItem(CLE_BENEVOLE); } catch (e) { }
    },

    /* --- Prénom du bénévole : propre à chaque appareil, pas partagé --- */
    lireBenevole() { try { return localStorage.getItem(CLE_BENEVOLE) || null; } catch (e) { return null; } },
    definirBenevole(prenom) {
      try { if (prenom) localStorage.setItem(CLE_BENEVOLE, prenom); else localStorage.removeItem(CLE_BENEVOLE); } catch (e) { }
    }
  };
})();
