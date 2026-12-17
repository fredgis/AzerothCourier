(() => {
  const parId = id => document.getElementById(id);
  const villes = Object.keys(destinations);
  const taille = villes.length;
  const clePartie = 'courrier-azeroth.route.v2';
  const cleRecord = mode => `courrier-azeroth.record.${taille}${mode === 'courier' ? '' : '.' + mode}`;
  const reserves = new Map();
  const choisir = liste => liste[Math.floor(Math.random() * liste.length)];
  const modele = parId('carte').content.firstElementChild;
  const choix = parId('choix');
  const suivi = parId('suivi');
  const archives = parId('archives');
  const papier = parId('papier');
  const sceau = papier.querySelector('.sceau');
  const envol = parId('ouvrir-vol');
  const suite = parId('suite');
  const guide = parId('guide');
  const tutoriel = parId('tutoriel');
  const souvenir = parId('souvenir');
  const cinema = parId('cinema');
  const vol = parId('vol');
  const journal = parId('journal');
  const fenetre = parId('fenetre');
  const reduire = matchMedia('(prefers-reduced-motion: reduce)');
  let tournee = [];
  let paysages = [];
  let demande = 0;
  let numero = 0;
  let score = 0;
  let record = 0;
  let nouveauRecord = false;
  let sessionSeulement = false;
  let phase = 'lecture';

  const melanger = routes.melange;

  function sauvegarder() {
    try {
      const plis = tournee.map(({ id, variante, propositions, reponse, ecartee, paysage }) =>
        ({ id, variante, propositions, reponse, ecartee, paysage }));
      localStorage.setItem(clePartie, JSON.stringify({ plis, numero, phase, paysages, nouveauRecord,
        reserves: [...reserves], billets: volPostal.billets, dossier: expedition.dossier }));
    } catch { sessionSeulement = true; }
  }

  function charger() {
    try {
      const s = JSON.parse(localStorage.getItem(clePartie));
      if (!s || !routes.valide(s.dossier) || !Number.isInteger(s.numero) || s.numero < 0 || s.numero >= taille ||
          !['lecture','reponse','bilan'].includes(s.phase) || (s.phase === 'bilan' && s.numero !== taille - 1) ||
          !Number.isInteger(s.billets) || s.billets < 0 || s.billets > 3 || !Array.isArray(s.plis) ||
          s.plis.length !== taille || new Set(s.plis.map(p => p.id)).size !== taille) return null;
      const lieux = ['tarides', ...villes];
      if (s.paysages.length !== lieux.length || !lieux.every(id => s.paysages.includes(id))) return null;
      const nb = routes.niveaux[s.dossier.mode].choix;
      const valide = s.plis.every((p, i) => villes.includes(p.id) && Number.isInteger(p.variante) && destinations[p.id].lettres[p.variante]
        && Array.isArray(p.propositions) && p.propositions.length === nb && new Set(p.propositions).size === nb
        && p.propositions.includes(p.id) && p.propositions.every(id => villes.includes(id))
        && (p.ecartee === null || (p.propositions.includes(p.ecartee) && p.ecartee !== p.id))
        && (p.paysage === undefined || lieux.includes(p.paysage))
        && (i < s.numero || (i === s.numero && s.phase !== 'lecture') ? p.propositions.includes(p.reponse) && p.reponse !== p.ecartee : p.reponse === null));
      if (!valide) return null;
      for (const [id, pile] of s.reserves) {
        if (villes.includes(id) && Array.isArray(pile) && pile.every(i => Number.isInteger(i) && destinations[id].lettres[i])) reserves.set(id, pile);
      }
      return s;
    } catch { return null; }
  }

  function retirerPlan(plan) {
    cinematheque.liberer(plan);
    plan.remove();
  }

  function retirerAnciensPlans(plan) {
    while (plan?.previousElementSibling) retirerPlan(plan.previousElementSibling);
  }

  async function panorama(ville) {
    const version = ++demande;
    if (fenetre.lastElementChild?.dataset.ville === ville) return;
    const vue = new Image();
    vue.alt = '';
    vue.src = cinematheque.affiche(ville);
    try {
      await vue.decode();
    } catch {
      vue.src = `art/${ville === 'tarides' ? 'bureau' : ville}.webp`;
    }
    if (version !== demande) return;

    // Si un fondu est interrompu, repartir du plan le plus visible, sans empiler les animations.
    const entrant = fenetre.lastElementChild;
    if (entrant?.previousElementSibling) {
      const discret = Number(getComputedStyle(entrant).opacity) < .5 ? entrant : entrant.previousElementSibling;
      retirerPlan(discret);
      if (fenetre.lastElementChild.dataset.ville === ville) return cinematheque.actualiser();
    }

    const plan = document.createElement('div');
    plan.className = 'panorama';
    plan.dataset.ville = ville;
    plan.append(vue, cinematheque.creer(ville));
    const nombre = { forgefer: 26, gadgetzan: 16, hurlevent: 4, pitons: 7, tarides: 0, gilneas: 0, boralus: 0 }[ville] ?? 12;
    for (let i = 0; i < nombre; i++) {
      const particule = document.createElement('i');
      particule.style.left = `${(i % 7 + Math.random()) * 100 / 7}%`;
      particule.style.setProperty('--hauteur', `${Math.random() * 100}%`);
      particule.style.setProperty('--echelle', .6 + Math.random() * .8);
      particule.style.animationDelay = `${-Math.random() * 16}s`;
      plan.append(particule);
    }
    fenetre.append(plan);
    if (reduire.matches) retirerAnciensPlans(plan);
    cinematheque.actualiser();
  }

  // Les deux traductions d'un pli partagent le même indice dans la pioche.
  function piocher(id) {
    if (!reserves.get(id)?.length) {
      const pile = melanger(destinations[id].lettres.map((_, i) => i));
      const precedente = tournee.find(pli => pli.id === id)?.variante;
      if (pile.at(-1) === precedente) pile.unshift(pile.pop());
      reserves.set(id, pile);
    }
    return reserves.get(id).pop();
  }

  function nouvelleTournee(mode, reprise = null) {
    const premiere = tournee.length === 0;
    const spec = routes.niveaux[mode];
    const lots = reprise?.plis ?? melanger(villes).map(id => {
      const variante = piocher(id);
      const autres = villes.filter(ville => ville !== id);
      const propositions = [id, ...melanger(autres).slice(0, spec.choix - 1)];
      return { id, variante, propositions: melanger(propositions), reponse: null, ecartee: null };
    });
    tournee = lots.map(pli => ({...pli, get lettre() { return destinations[pli.id].lettres[pli.variante]; }}));
    paysages = reprise?.paysages ?? (premiere ? ['tarides', 'pitons', ...melanger(villes.filter(id => id !== 'pitons'))] : melanger(['tarides', ...villes]));
    numero = reprise?.numero ?? 0;
    const reponse = reprise?.phase === 'reponse' ? tournee[numero].reponse : null;
    if (reponse) tournee[numero].reponse = null;
    score = tournee.filter(p => p.id === p.reponse).length;
    nouveauRecord = Boolean(reprise?.nouveauRecord);
    expedition.debut(reprise?.dossier ?? routes.nouveau(mode), tournee);
    volPostal.recharger(mode, reprise?.billets);
    record = 0;
    try {
      const n = Number(localStorage.getItem(cleRecord(mode)));
      if (Number.isInteger(n) && n >= 0 && n <= taille) record = n;
    } catch { sessionSeulement = true; }
    parId('score').textContent = score;
    parId('record').textContent = record;
    archives.hidden = true;
    archives.replaceChildren();
    choix.hidden = false;
    suivi.hidden = false;
    suivi.replaceChildren(...tournee.map(() => document.createElement('li')));
    if (reprise?.phase === 'bilan') return terminer(true);
    ouvrir(premiere);
    if (reponse) expedier(reponse);
    else sauvegarder();
  }

  function afficher(etat) {
    phase = etat;
    parId('lettre').hidden = etat !== 'lecture';
    parId('reponse').hidden = etat !== 'reponse';
    parId('bilan').hidden = etat !== 'bilan';
    envol.hidden = etat !== 'lecture';
    if (numero || etat !== 'lecture') parId('initiation').hidden = true;
    sceau.disabled = etat !== 'lecture';
    papier.classList.toggle('murloc', etat === 'lecture' && Boolean(tournee[numero].lettre[4]));
    traduireTournee();
    expedition.signaler(etat);
    cinematheque.actualiser();
    if (reduire.matches) return;
    const entree = etat === 'lecture';
    // Ne pas transformer le parent des boutons après la fermeture d'un dialogue.
    const cible = parId({ lecture: 'lettre', reponse: 'verdict', bilan: 'grade' }[etat]);
    cible.getAnimations().forEach(animation => animation.cancel());
    cible.animate([
      { opacity: 0.5, transform: entree ? 'rotate(-3deg) translateY(-18px) scale(.94)' : 'scale(.96)' },
      { opacity: 1, transform: 'none' }
    ], { duration: entree ? 490 : 250, easing: 'cubic-bezier(.17,.84,.28,1)' });
  }

  function progression() {
    const libelles = {
      livree: tr('delivered', 'livrée'), erreur: tr('misdirected', 'mal adressée'),
      actuelle: tr('current', 'en cours'), attente: tr('pending', 'à venir')
    };
    tournee.forEach((pli, i) => {
      const etat = pli.reponse ? (pli.reponse === pli.id ? 'livree' : 'erreur') : i === numero ? 'actuelle' : 'attente';
      const marque = suivi.children[i];
      marque.className = etat;
      marque.setAttribute('aria-label', `${tr('Letter', 'Lettre')} ${i + 1}: ${libelles[etat]}`);
      marque.title = marque.getAttribute('aria-label');
    });
  }

  function traduireTournee() {
    if (sessionSeulement) parId('record').parentElement.title = tr('Best this session', 'Record de cette session');
    if (phase === 'bilan') return traduireBilan();
    const pli = tournee[numero];
    const [salutation, message, signature, anecdote] = pli.lettre;
    parId('numero').textContent = `${tr('Letter', 'Lettre')} ${numero + 1} / ${taille}`;
    parId('salutation').textContent = salutation;
    parId('message').textContent = message;
    parId('signature').textContent = signature;
    pli.propositions.forEach((ville, i) => {
      const bouton = choix.children[i];
      const nom = destinations[ville].nom;
      bouton.querySelector('.ville').textContent = nom;
      if (ville === pli.ecartee) bouton.setAttribute('aria-label', `${nom}: ${tr('ruled out', 'ville écartée')}`);
      else if (pli.reponse && (ville === pli.id || ville === pli.reponse)) {
        const etat = ville === pli.id ? tr('correct destination', 'bonne destination') : tr('wrong destination', 'mauvaise destination');
        bouton.setAttribute('aria-label', `${nom}: ${etat}`);
      }
    });
    progression();
    if (phase === 'lecture') {
      volPostal.afficherBillets(Boolean(pli.ecartee));
      const restantes = pli.propositions.length - 1;
      parId('question').textContent = pli.ecartee ? tr(`Cities left: ${restantes}`, `Villes restantes : ${restantes}`) : tr('Where should this letter go?', 'Où envoyer cette lettre\u00a0?');
      parId('annonce').textContent = pli.ecartee ? `${destinations[pli.ecartee].nom}: ${tr('ruled out', 'ville écartée')}.` : '';
      return;
    }
    const verdict = pli.reponse === pli.id ? tr('Delivered!', 'Bien livré !') : tr('Return to sender!', 'Retour à l’expéditeur !');
    const adresse = `${tr('Destination:', 'Destination :')} ${destinations[pli.id].nom}`;
    parId('verdict').textContent = verdict;
    parId('anecdote').textContent = anecdote;
    parId('etape').textContent = numero === taille - 1 ? tr('See my rank', 'Voir mon grade') : tr('Next letter', 'Lettre suivante');
    parId('question').textContent = adresse;
    parId('annonce').textContent = `${verdict} ${adresse}. ${anecdote} Score: ${score}.`;
  }

  function ouvrir(premiere = false) {
    const { lettre, propositions } = tournee[numero];
    // Remettre la vue choisie en queue pour privilégier les lieux les moins récents.
    const paysage = tournee[numero].paysage || paysages.find(id => !propositions.includes(id) && id !== tournee[numero - 1]?.id
      && (!numero || id !== fenetre.lastElementChild?.dataset.ville));
    paysages = [...paysages.filter(id => id !== paysage), paysage];
    tournee[numero].paysage = paysage;
    panorama(paysage);
    cinematheque.liberer(choix);
    choix.replaceChildren(...propositions.map((id, index) => {
      const bouton = modele.cloneNode(true);
      const vue = bouton.querySelector('.vue');
      vue.src = cinematheque.affiche(id, true);
      vue.addEventListener('error', () => { vue.src = cinematheque.affiche(id); }, { once: true });
      vue.after(cinematheque.creer(id, true));
      bouton.querySelector('.repere').textContent = index + 1;
      bouton.classList.toggle('nom-long', id === 'pitons');
      if (id === tournee[numero].ecartee) {
        bouton.disabled = true;
        bouton.classList.add('ecartee');
        bouton.removeAttribute('aria-keyshortcuts');
      }
      bouton.setAttribute('aria-keyshortcuts', String(index + 1));
      bouton.addEventListener('click', () => expedier(id));
      return bouton;
    }));
    afficher('lecture');
    if (!premiere) {
      sonorisation.lecture(lettre[4] ? 'bulles' : 'papier');
      parId('lettre').focus({ preventScroll: true });
      papier.scrollIntoView({ block: 'nearest' });
    }
  }

  function expedier(id) {
    const pli = tournee[numero];
    if (phase !== 'lecture' || id === pli.ecartee) return;
    panorama(pli.id);
    pli.reponse = id;
    const juste = id === pli.id;
    if (juste) score++;
    parId('score').textContent = score;
    parId('verdict').className = juste ? 'livree' : 'erreur';
    pli.propositions.forEach((ville, i) => {
      const bouton = choix.children[i];
      bouton.disabled = true;
      if (ville !== pli.id && ville !== id) return;
      const bonne = ville === pli.id;
      bouton.classList.add(bonne ? 'livree' : 'erreur');
      const marque = document.createElement('i');
      marque.className = `icone ${bonne ? 'coche' : 'croix'}`;
      bouton.querySelector('.repere').replaceChildren(marque);
    });
    expedition.livraison(pli);
    afficher('reponse');
    expedition.conserver();
    if (!reduire.matches) {
      sceau.animate([
        { transform: 'scale(1.44) rotate(12deg)', opacity: .35 },
        { transform: 'scale(.91)', opacity: 1, offset: .32 },
        { transform: 'scale(1.06)', offset: .59 },
        { transform: 'none' }
      ], { duration: 335, easing: 'ease-out' });
      if (juste) {
        document.querySelector('.scores img').animate([
          { transform: 'none' }, { transform: 'translateY(-7px) rotateY(180deg) scale(1.2)' },
          { transform: 'rotateY(360deg)' }
        ], { duration: 570, easing: 'ease-in-out' });
      }
    }
    sonorisation.lecture(juste ? 'livree' : 'retour');
    suite.focus({ preventScroll: true });
    papier.scrollIntoView({ block: 'nearest' });
  }

  function relire(pli, i) {
    const nom = destinations[pli.id].nom;
    const [salut, texte, signature, anecdote] = pli.lettre;
    parId('paysage').src = cinematheque.affiche(pli.id);
    parId('adresse').textContent = nom;
    const resultat = pli.id === pli.reponse ? tr('delivered', 'bien livrée') : `${tr('wrong stamp', 'mauvais cachet')} (${destinations[pli.reponse].nom})`;
    parId('resultat').textContent = `${tr('Letter', 'Lettre')} ${i + 1}: ${resultat}`;
    parId('extrait').textContent = `${salut}\n${texte}\n${signature}`;
    parId('histoire').textContent = anecdote;
    souvenir.showModal();
    cinematheque.actualiser();
    sonorisation.lecture('papier');
  }

  function traduireBilan() {
    const grades = [
      [1, tr('Grand Postmaster of Azeroth', 'Grand maître des postes d’Azeroth')],
      [.8, tr('Postmaster of Dalaran', 'Maître de poste de Dalaran')],
      [.6, tr('Kirin Tor Courier', 'Coursier du Kirin Tor')],
      [.3, tr('Traveling Mail Carrier', 'Facteur itinérant')], [0, tr('Goblin Trainee', 'Gobelin stagiaire')]
    ];
    const grade = grades.find(([minimum]) => score / taille >= minimum)[1];
    const fin = tr('Route complete', 'Fin de tournée');
    const resultat = nouveauRecord ? tr('New record!', 'Nouveau record !') : `${tr('Best:', 'Record :')} ${record} / ${taille}.`;
    const bilan = `${score} / ${taille} ${tr('delivered.', 'à la bonne adresse.')} ${resultat}`;
    parId('numero').textContent = fin;
    parId('grade').textContent = grade;
    parId('total').textContent = bilan;
    parId('annonce').textContent = `${fin}. ${grade}. ${bilan}`;
    parId('question').textContent = tr('Read the letters again', 'Relire les lettres');
    tournee.forEach((pli, i) => {
      const etat = pli.id === pli.reponse ? tr('delivered', 'livrée') : tr('misdirected', 'mal adressée');
      const bouton = archives.children[i];
      bouton.title = `${tr('Letter', 'Lettre')} ${i + 1}: ${destinations[pli.id].nom}, ${etat}`;
      bouton.setAttribute('aria-label', bouton.title);
    });
  }

  function terminer(reprise = false) {
    panorama('dalaran');
    if (!reprise) nouveauRecord = score > record;
    if (nouveauRecord) {
      record = score;
      parId('record').textContent = record;
      try { localStorage.setItem(cleRecord(expedition.dossier.mode), String(record)); }
      catch { sessionSeulement = true; }
    }
    choix.hidden = true;
    suivi.hidden = true;
    archives.replaceChildren(...tournee.map((pli, i) => {
      const juste = pli.id === pli.reponse;
      const bouton = document.createElement('button');
      bouton.type = 'button';
      bouton.setAttribute('aria-haspopup', 'dialog');
      const vue = new Image();
      vue.src = cinematheque.affiche(pli.id, true);
      vue.alt = '';
      const signe = document.createElement('i');
      signe.className = `icone ${juste ? 'coche' : 'croix'}`;
      bouton.className = juste ? 'livree' : 'erreur';
      bouton.append(vue, signe);
      bouton.addEventListener('click', () => relire(pli, i));
      return bouton;
    }));
    archives.hidden = false;
    afficher('bilan');
    sauvegarder();
    sonorisation.lecture('grade');
    parId(expedition.dossier.fin ? 'rejouer' : 'fin-mystere').focus();
  }

  envol.addEventListener('click', () => {
    const pli = tournee[numero];
    if (phase !== 'lecture' || pli.ecartee) return;
    volPostal.ouvrir(pli.paysage, () => {
      pli.ecartee = choisir(pli.propositions.filter(id => id !== pli.id));
      const bouton = choix.children[pli.propositions.indexOf(pli.ecartee)];
      bouton.disabled = true;
      bouton.classList.add('ecartee');
      bouton.removeAttribute('aria-keyshortcuts');
      traduireTournee();
      expedition.conserver();
      cinematheque.actualiser();
      return destinations[pli.ecartee].nom;
    });
  });
  document.addEventListener('languechange', () => {
    traduireTournee();
    expedition.signaler();
  });
  document.addEventListener('courrier-save', sauvegarder);
  document.addEventListener('nouvelle-route', e => nouvelleTournee(e.detail));

  function lierSceau(cachet, villes) {
    let prise;
    cachet.addEventListener('pointerdown', event => {
      if (cachet.disabled || !event.isPrimary || event.button !== 0) return;
      const cibles = Array.from(villes.querySelectorAll('button:enabled'), bouton => ({
        bouton, cadre: bouton.getBoundingClientRect()
      }));
      prise = { id: event.pointerId, x: event.clientX, y: event.clientY, cibles };
      cachet.setPointerCapture(event.pointerId);
    });
    function survol(event) {
      const { clientX: x, clientY: y } = event;
      return prise.cibles.find(({ cadre }) => x >= cadre.left && x <= cadre.right && y >= cadre.top && y <= cadre.bottom)?.bouton;
    }
    cachet.addEventListener('pointermove', event => {
      if (prise?.id !== event.pointerId) return;
      const dx = event.clientX - prise.x;
      const dy = event.clientY - prise.y;
      if (!prise.deplace && Math.hypot(dx, dy) < 6) return;
      prise.deplace = true;
      cachet.classList.add('en-main');
      cachet.style.translate = `${dx}px ${dy}px`;
      const cible = survol(event);
      for (const { bouton } of prise.cibles) bouton.classList.toggle('cible', bouton === cible);
    });
    function deposer(event) {
      if (prise?.id !== event.pointerId) return;
      const cible = event.type === 'pointerup' && prise.deplace ? survol(event) : null;
      for (const { bouton } of prise.cibles) bouton.classList.remove('cible');
      cachet.classList.remove('en-main');
      cachet.style.removeProperty('translate');
      prise = null;
      cible?.click();
    }
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) cachet.addEventListener(type, deposer);
    cachet.addEventListener('click', () => {
      if (!cachet.disabled) villes.querySelector('button:enabled')?.focus();
    });
  }
  lierSceau(sceau, choix);
  lierSceau(parId('sceau-essai'), parId('postes-essai'));

  suite.addEventListener('click', () => {
    if (phase !== 'reponse') return;
    if (numero === taille - 1) return terminer();
    numero++;
    ouvrir();
    sauvegarder();
  });
  parId('rejouer').addEventListener('click', () => {
    if (expedition.dossier.encre && !expedition.dossier.fin) return expedition.afficher('modes');
    nouvelleTournee(expedition.dossier.mode);
  });
  parId('fin-mystere').addEventListener('click', () => expedition.afficher('case'));
  parId('aide').addEventListener('click', () => {
    guide.showModal();
    cinematheque.actualiser();
    sonorisation.lecture('papier');
  });
  function reprendreLivraison() {
    if (phase === 'reponse' && !document.querySelector('dialog[open]')) suite.focus({ preventScroll: true });
  }
  for (const dialogue of [guide, tutoriel, cinema, vol, journal]) {
    dialogue.addEventListener('close', reprendreLivraison);
    // Sur Échap, le navigateur rend le focus au déclencheur avant d'émettre close.
    dialogue.addEventListener('cancel', e => {
      if (phase !== 'reponse') return;
      e.preventDefault();
      dialogue.close();
      reprendreLivraison();
    });
  }
  for (const dialogue of [guide, tutoriel, souvenir]) {
    dialogue.addEventListener('click', event => {
      if (event.target !== dialogue) return;
      const rect = dialogue.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialogue.close();
    });
  }
  document.addEventListener('keydown', event => {
    if (event.repeat && event.key === 'Enter') event.preventDefault();
    if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
    const raccourci = event.key.toLowerCase();
    if (raccourci === 'm') return sonorisation.basculer();
    if (tutoriel.open || souvenir.open || vol.open || journal.open) return;
    if (raccourci === 't' && !cinema.open && event.target !== parId('partition')) return parId('tuto-guide').click();
    if (guide.open) return;
    if (raccourci === 'v') return cinematheque.basculerSalle();
    if (raccourci === 'p') return cinematheque.basculer();
    if (cinema.open) return;
    const page = { j:'case', a:'atlas', b:'passport' }[raccourci];
    if (page) return expedition.afficher(page);
    if (phase === 'reponse' && event.key === 'Enter' && event.target === document.body) {
      event.preventDefault();
      return suite.click();
    }
    if (phase !== 'lecture') return;
    if (raccourci === 'f') return envol.click();
    // Le code physique fonctionne aussi sur la rangée & é " des claviers AZERTY.
    const touche = /^(?:Digit|Numpad)([1-4])$/.exec(event.code);
    if (touche) {
      event.preventDefault();
      choix.children[Number(touche[1]) - 1]?.click();
    }
  });

  fenetre.addEventListener('animationend', event => {
    if (event.animationName === 'fondu') retirerAnciensPlans(event.target);
  });
  reduire.addEventListener('change', () => {
    if (!reduire.matches) return;
    retirerAnciensPlans(fenetre.lastElementChild);
    document.querySelector('main').getAnimations({ subtree: true }).forEach(animation => animation.cancel());
  });
  const reprise = charger();
  nouvelleTournee(reprise?.dossier.mode ?? 'courier', reprise);
})();
