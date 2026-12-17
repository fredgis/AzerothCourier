const cinematheque = (() => {
  const salle = document.getElementById('cinema');
  const ecran = document.getElementById('ecran');
  const vol = document.getElementById('vol');
  const horizon = document.getElementById('horizon-vol');
  const journal = document.getElementById('journal');
  const pellicule = document.getElementById('pellicule');
  const bouton = document.getElementById('lecture-film');
  const fenetre = document.getElementById('fenetre');
  const bureau = document.querySelector('.bureau');
  const reduction = matchMedia('(prefers-reduced-motion: reduce)');
  const lieux = [...new Set(['tarides', 'pitons', 'dalaran', 'forgefer', ...Object.keys(destinations)])];
  function titre(id) {
    if (id === 'tarides') return tr('The Barrens', 'Les Tarides');
    if (id === 'pitons') return tr('Plains of Mulgore', 'Les plaines de Mulgore');
    if (id === 'forgefer') return 'Dun Morogh';
    const extra = [...routes.haltes, ...routes.fins].find(scene => scene.id === id);
    return extra ? tr(...extra.nom) : destinations[id].nom;
  }
  const fichier = id => ({ pitons: 'mulgore', forgefer: 'dun-morogh' })[id] ?? id;
  const source = (id, petit) => `video/${petit ? 'mini/' : ''}${fichier(id)}`;
  const affiche = (id, petit = false) => `${source(id, petit)}.webp`;
  let pause = reduction.matches;
  let pauseIndice = null;
  let selection = 0;

  function creer(id, miniature = false) {
    const video = document.createElement('video');
    video.className = miniature ? 'film vue' : 'film';
    video.dataset.source = `${source(id, miniature)}.mp4`;
    video.setAttribute('aria-hidden', 'true');
    video.preload = 'none';
    video.playsInline = true;
    video.loop = true;
    video.defaultMuted = video.muted = true;
    video.addEventListener('playing', () => video.classList.add('pret'));
    video.addEventListener('error', () => video.classList.remove('pret'));
    return video;
  }

  function liberer(zone) {
    for (const video of zone.querySelectorAll('video')) {
      video.pause();
      video.removeAttribute('src');
      video.load();
      video.remove();
    }
  }

  function lecture(video, lire) {
    if (!lire) {
      video.pause();
      return;
    }
    if (!video.paused || video.error) return;
    // Ne charger le MP4 qu'au moment de jouer. L'affiche reste visible en cas de refus.
    if (!video.hasAttribute('src')) video.src = video.dataset.source;
    video.play().catch(erreur => {
      if (erreur.name === 'AbortError' || !video.isConnected) return;
      video.classList.remove('pret');
      if (video.parentElement === ecran) {
        pause = true;
        actualiser();
      }
    });
  }

  function actualiser() {
    const jeuVisible = !document.hidden && !document.querySelector('dialog[open]');
    if (!journal.open || !journal.querySelector('video')) pauseIndice = null;
    const figer = pauseIndice ?? pause;
    bureau.classList.toggle('en-pause', !jeuVisible);
    for (const video of document.querySelectorAll('video.film')) {
      const parent = video.parentElement;
      const auJeu = parent === fenetre.lastElementChild || parent.matches('.destination:enabled');
      let visible = jeuVisible && auJeu;
      if (parent === ecran) visible = salle.open && !document.hidden;
      if (parent === horizon) visible = vol.open && !vol.classList.contains('suspendu') && !document.hidden;
      if (journal.contains(video)) lecture(video, journal.open && !document.hidden && !figer);
      else lecture(video, visible && !pause);
    }
    const action = pause ? tr('Play films', 'Lire les films') : tr('Pause films', 'Mettre les films en pause');
    bouton.setAttribute('aria-label', action);
    bouton.title = `${action} (P)`;
    bouton.firstElementChild.className = `icone ${pause ? 'lire' : 'pause'}`;
    journal.classList.toggle('image-fixe', figer);
    const commande = journal.querySelector('[data-act="pause"]');
    if (commande) commande.textContent = figer ? tr('Play', 'Lecture') : tr('Pause', 'Pause');
  }

  function basculer() {
    if (journal.open) pauseIndice = !(pauseIndice ?? pause);
    else pause = !pause;
    actualiser();
  }

  function projeter(index) {
    selection = (index + lieux.length) % lieux.length;
    const id = lieux[selection];
    const poster = new Image();
    poster.alt = '';
    poster.src = affiche(id);
    liberer(ecran);
    ecran.replaceChildren(poster, creer(id));
    document.getElementById('lieu').textContent = titre(id);
    Array.from(pellicule.children).forEach((choix, i) => {
      choix.setAttribute('aria-pressed', String(i === selection));
    });
    pellicule.children[selection].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    actualiser();
  }

  function basculerSalle() {
    if (salle.open) return salle.close();
    if (!pellicule.childElementCount) {
      lieux.forEach((id, index) => {
        const choix = document.createElement('button');
        choix.type = 'button';
        choix.title = titre(id);
        choix.setAttribute('aria-label', titre(id));
        const image = new Image();
        image.alt = '';
        image.src = affiche(id, true);
        choix.append(image);
        choix.addEventListener('click', () => projeter(index));
        pellicule.append(choix);
      });
    }
    salle.showModal();
    projeter(lieux.indexOf(fenetre.lastElementChild?.dataset.ville ?? 'tarides'));
  }

  document.getElementById('ouvrir-cinema').addEventListener('click', basculerSalle);
  bouton.addEventListener('click', basculer);
  salle.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key) || event.altKey || event.metaKey || event.ctrlKey) return;
    event.preventDefault();
    projeter(selection + (event.key === 'ArrowLeft' ? -1 : 1));
    pellicule.children[selection].focus({ preventScroll: true });
  });
  salle.addEventListener('close', () => {
    if (salle.open) return;
    liberer(ecran);
    ecran.replaceChildren();
  });
  document.querySelectorAll('dialog').forEach(dialogue => dialogue.addEventListener('close', actualiser));
  document.addEventListener('languechange', () => {
    pellicule.replaceChildren();
    actualiser();
  });
  document.addEventListener('visibilitychange', actualiser);
  reduction.addEventListener('change', () => {
    pause = reduction.matches;
    pauseIndice = null;
    actualiser();
  });
  function decouvrir(id) {
    if (lieux.includes(id)) return;
    lieux.push(id);
    pellicule.replaceChildren();
  }
  return { affiche, creer, liberer, actualiser, basculer, basculerSalle, decouvrir };
})();
