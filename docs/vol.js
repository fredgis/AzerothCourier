const volPostal = (() => {
  const parId = id => document.getElementById(id);
  const vol = parId('vol');
  const piste = parId('piste');
  const messager = parId('courrier-volant');
  const horizon = parId('horizon-vol');
  const pieces = parId('pieces');
  const jalons = parId('resultats-vol');
  const info = parId('pilotage');
  const retour = parId('retour-vol');
  const aide = parId('consigne-vol');
  const depart = parId('decoller');
  const pause = parId('pause-vol');
  const sansChrono = parId('sans-chrono');
  const reduction = matchMedia('(prefers-reduced-motion: reduce)');
  const limite = 3;
  const total = 10;
  let objectif = 7;
  const touches = new Set();
  const borner = (n, min, max) => Math.max(min, Math.min(max, n));
  let billets = limite;
  let etat = 'ferme';
  let recompense, animation, precedent, temps, hauteur, vitesse, pointeur;
  let parcours = [];
  let passage, prises, serie, recordSerie, parfaits;
  let largeurPiste = 0, hauteurPiste = 0;

  function recharger(niveau, reste = limite) {
    objectif = routes.niveaux[niveau].objectif;
    billets = reste;
  }

  function afficherBillets(gagne = false) {
    const bouton = parId('ouvrir-vol');
    bouton.disabled = gagne || !billets;
    bouton.classList.toggle('epuise', !billets && !gagne);
    let libelle = billets ? tr('Fly for a hint', 'Vol bonus') : tr('No flights', 'Vols épuisés');
    if (gagne) libelle = tr('Hint earned', 'Indice gagné');
    parId('invite-vol').textContent = libelle;
    parId('billets').textContent = `${billets}/${limite}`;
    bouton.title = tr(`Flights left: ${billets} of ${limite}`, `Vols restants : ${billets} sur ${limite}`);
  }

  function arreter() {
    cancelAnimationFrame(animation);
    animation = null;
    touches.clear();
    pointeur = null;
    messager.classList.remove('poussee');
  }

  function consigne(mode, titre, detail, action) {
    arreter();
    etat = mode;
    vol.classList.toggle('suspendu', mode === 'pause');
    piste.inert = true;
    pause.hidden = true;
    info.hidden = true;
    retour.hidden = true;
    parId('titre-vol').textContent = titre;
    parId('detail-vol').textContent = detail;
    parId('budget-vol').textContent = tr(`Flights left: ${billets}/${limite}`, `Vols restants : ${billets}/${limite}`);
    parId('option-vol').hidden = mode !== 'pret' && mode !== 'rate';
    depart.textContent = action;
    aide.hidden = false;
    depart.focus({ preventScroll: true });
    cinematheque.actualiser();
  }

  function ouvrir(paysage, gagner) {
    if (!billets || vol.open) return;
    recompense = gagner;
    sansChrono.checked = reduction.matches;
    parId('compteur-vol').textContent = `0 / ${total}`;
    messager.hidden = true;
    const image = new Image();
    image.alt = '';
    image.src = cinematheque.affiche(paysage);
    horizon.replaceChildren(image, cinematheque.creer(paysage));
    vol.showModal();
    sonorisation.contexte('ailes-du-vent');
    consigne('pret', tr('Fly for a hint', 'Vol bonus'),
      tr(`Pass through ${objectif} of 10 rings. Hold the screen or Space to climb, release to dive. Blue rings move! Each takeoff costs one flight.`,
         `Traverse ${objectif} anneaux sur 10. Maintiens le doigt ou Espace pour monter, relâche pour descendre. Les bleus bougent ! Chaque décollage coûte un vol.`),
      tr('Take off', 'Décoller'));
  }

  // Les anneaux et la lettre partagent le même repère, indépendant des pixels et du débit d’images.
  const distance = t => .365 * t + .0075 * t * t;
  const altitude = (porte, t) => porte.centre + porte.amplitude * Math.sin(t * porte.frequence + porte.phase);

  function preparerParcours() {
    let centre = .5;
    let instant = 2.18;
    pieces.replaceChildren();
    jalons.replaceChildren();
    parcours = Array.from({ length: total }, (_, i) => {
      if (i) instant += 1.62 - .068 * i;
      const sens = centre < .39 ? 1 : centre > .61 ? -1 : Math.random() < .5 ? -1 : 1;
      centre = borner(centre + sens * (.21 + Math.random() * .16), .19, .81);
      const rayon = .14 - .0055 * i + (objectif === 5 ? .027 : objectif === 8 ? -.012 : 0);
      const amplitude = i < (objectif === 5 ? 6 : objectif === 8 ? 1 : 3) ? 0 : .04 + .006 * (i - 3);
      const cadre = document.createElement('div');
      cadre.className = amplitude ? 'anneau mobile' : 'anneau';
      cadre.style.height = `${rayon * 200}%`;
      const piece = new Image();
      piece.alt = '';
      piece.src = 'art/piece.webp';
      cadre.append(piece);
      cadre.hidden = true;
      pieces.append(cadre);
      jalons.append(document.createElement('i'));
      return { cadre, instant, centre, rayon, amplitude, phase: Math.random() * 2 * Math.PI, frequence: 1.8 + Math.random() };
    });
  }

  function dessiner() {
    messager.style.transform = `translateY(${hauteur * hauteurPiste}px) rotate(${vitesse * 20}deg)`;
    for (const porte of parcours) {
      const x = .18 + distance(porte.instant) - distance(temps);
      const visible = x >= -.15 && x < 1.15;
      porte.cadre.hidden = !visible;
      if (visible) porte.cadre.style.transform = `translate(${x * largeurPiste}px, ${altitude(porte, temps) * hauteurPiste}px)`;
    }
  }

  new ResizeObserver(([entree]) => {
    largeurPiste = entree.contentRect.width;
    hauteurPiste = entree.contentRect.height;
    if (vol.open && parcours.length) dessiner();
  }).observe(piste);

  function franchir(porte, y) {
    const ecart = Math.abs(altitude(porte, porte.instant) - y) / porte.rayon;
    const gagne = ecart <= 1;
    const parfait = ecart <= .32;
    const resultat = gagne ? 'gagne' : 'rate';
    porte.cadre.classList.add(resultat);
    jalons.children[passage].className = resultat;
    passage++;
    serie = gagne ? serie + 1 : 0;
    recordSerie = Math.max(serie, recordSerie);
    if (gagne) prises++;
    if (parfait) parfaits++;
    messager.classList.toggle('serie', serie >= 3);
    parId('compteur-vol').textContent = `${prises} / ${total}`;
    retour.className = resultat;
    const message = parfait ? tr('Bullseye!', 'Plein centre !') : gagne ? tr('Through!', 'Bravo !') : tr('Missed!', 'Raté !');
    retour.textContent = message + (serie >= 2 ? ` ×${serie}` : '');
    retour.hidden = false;
    sonorisation.lecture(!gagne ? 'vent' : parfait ? 'parfait' : serie >= 3 ? 'serie' : 'piece');
    if (!reduction.matches) {
      retour.animate([{ opacity: 1, transform: 'scale(1.12)' }, { opacity: 1, offset: .58 }, { opacity: 0, transform: 'translateY(-10px)' }],
        { duration: 760, fill: 'forwards' });
    }
  }

  function terminer() {
    const stats = tr(`${prises}/${total} rings, ${parfaits} bullseyes. Best streak: ${recordSerie}.`, `${prises}/${total} anneaux, ${parfaits} en plein centre. Meilleure série : ${recordSerie}.`);
    const fermer = tr('Back to the letter', 'Retour à la lettre');
    if (prises >= objectif) {
      document.dispatchEvent(new CustomEvent('vol-reussi', { detail: prises }));
      const ville = recompense();
      consigne('gagne', prises === total ? tr('Perfect flight!', 'Vol parfait !') : tr('Hint earned!', 'Indice gagné !'),
        `${stats} ${tr('Ruled out:', 'Ville écartée :')} ${ville}.`, fermer);
    } else if (billets) {
      consigne('rate', tr('Landing missed', 'Atterrissage manqué'),
        `${stats} ${tr('Try again for one flight, or save it for later.', 'Réessaie pour un vol ou garde-le pour plus tard.')}`, tr('Fly again', 'Revoler'));
    } else {
      consigne('fin', tr('Out of flights', 'Vols épuisés'),
        `${stats} ${tr('Finish the route with the clues in the letters.', 'Termine la tournée avec les indices des lettres.')}`, fermer);
    }
  }

  function direction() {
    if (pointeur) return pointeur.sens;
    if (touches.has('ArrowDown')) return 1;
    return touches.size ? -1 : 0;
  }

  function planifier() {
    if (etat !== 'vol' || animation != null || (sansChrono.checked && !direction())) return;
    precedent = performance.now();
    animation = requestAnimationFrame(animer);
  }

  function animer(instant) {
    animation = null;
    if (etat !== 'vol' || !vol.open) return;
    const commande = direction();
    messager.classList.toggle('poussee', commande < 0);
    if (sansChrono.checked && !commande) return;
    const dt = borner((instant - precedent) / 1000, 0, .065) * (sansChrono.checked ? .66 : 1);
    precedent = instant;
    const avant = hauteur;
    temps += dt;
    const acceleration = commande < 0 ? -2.95 : commande > 0 ? 3.15 : 1.79;
    vitesse = borner(vitesse + (acceleration - 1.6 * vitesse) * dt, -.79, .79);
    hauteur = borner(hauteur + vitesse * dt, .04, .96);
    if (hauteur === .04 || hauteur === .96) vitesse = 0;
    const porte = parcours[passage];
    if (temps >= porte.instant) {
      // Mesurer le passage exact même si l'anneau a traversé la lettre entre deux images.
      const fraction = 1 - (temps - porte.instant) / dt;
      franchir(porte, avant + (hauteur - avant) * fraction);
    }
    dessiner();
    if (passage === total) return terminer();
    animation = requestAnimationFrame(animer);
  }

  function partir() {
    if (etat === 'gagne' || etat === 'fin') return vol.close();
    if (etat === 'vol') return;
    if (etat !== 'pause') {
      if (!billets) return;
      billets--;
      afficherBillets();
      document.dispatchEvent(new Event('courrier-save'));
      passage = prises = serie = recordSerie = parfaits = temps = vitesse = 0;
      hauteur = .5;
      messager.classList.remove('serie');
      preparerParcours();
      parId('compteur-vol').textContent = `0 / ${total}`;
      sonorisation.lecture('envol');
    }
    etat = 'vol';
    vol.classList.remove('suspendu');
    aide.hidden = true;
    piste.inert = false;
    messager.hidden = false;
    pause.hidden = false;
    piste.classList.toggle('precision', sansChrono.checked);
    parId('descendre').hidden = !sansChrono.checked;
    info.textContent = sansChrono.checked
      ? tr(`Hold ↑ or ↓ to fly. Release to freeze. Goal: ${objectif} rings.`, `Maintiens ↑ ou ↓ pour voler. Relâche pour figer. Objectif : ${objectif} anneaux.`)
      : tr(`Hold to climb, release to dive. Goal: ${objectif} rings.`, `Maintiens pour monter, relâche pour descendre. Objectif : ${objectif} anneaux.`);
    info.hidden = false;
    parId('monter').focus({ preventScroll: true });
    cinematheque.actualiser();
    dessiner();
    planifier();
  }

  function suspendre() {
    if (etat === 'vol') consigne('pause', tr('Flight paused', 'Vol en pause'),
      tr('Resume without using another flight.', 'Reprends sans dépenser de vol supplémentaire.'), tr('Resume', 'Reprendre'));
  }

  for (const bouton of piste.querySelectorAll('button')) {
    bouton.addEventListener('pointerdown', event => {
      if (etat !== 'vol' || !event.isPrimary || event.button !== 0) return;
      bouton.setPointerCapture(event.pointerId);
      pointeur = { id: event.pointerId, sens: bouton.id === 'monter' ? -1 : 1 };
      planifier();
    });
    bouton.addEventListener('lostpointercapture', event => {
      if (pointeur?.id === event.pointerId) pointeur = null;
    });
  }
  vol.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key.toLowerCase() === 'p' && !event.repeat) {
      if (etat === 'pause') partir();
      else suspendre();
    }
    if (etat !== 'vol' || !['Space', 'ArrowUp', 'ArrowDown'].includes(event.code)) return;
    if (event.code === 'Space' && !piste.contains(event.target)) return;
    event.preventDefault();
    touches.add(event.code);
    planifier();
  });
  vol.addEventListener('keyup', event => touches.delete(event.code));
  depart.addEventListener('click', partir);
  pause.addEventListener('click', suspendre);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && vol.open) suspendre();
  });
  window.addEventListener('blur', suspendre);
  reduction.addEventListener('change', () => {
    if (!vol.open || !reduction.matches) return;
    suspendre();
    sansChrono.checked = true;
  });
  vol.addEventListener('close', () => {
    if (vol.open) return;
    arreter();
    etat = 'ferme';
    parcours = [];
    cinematheque.liberer(horizon);
    sonorisation.contexte();
    horizon.replaceChildren();
    pieces.replaceChildren();
    jalons.replaceChildren();
    if (parId('ouvrir-vol').disabled) document.querySelector('.destination:enabled')?.focus({ preventScroll: true });
  });
  return { ouvrir, recharger, afficherBillets, get billets() { return billets; } };
})();
