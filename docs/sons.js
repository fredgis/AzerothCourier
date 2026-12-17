const sonorisation = (() => {
  const bouton = document.getElementById('son');
  const libelle = document.getElementById('etat-son');
  const ecoute = document.getElementById('ecoute');
  const musique = document.getElementById('musique');
  const effets = document.getElementById('effets');
  const alerte = document.getElementById('alerte');
  const pistes = new Map();
  const partition = document.getElementById('partition');
  const accueil = 'la-veille-des-coursiers';
  const morceaux = new Set(Array.from(partition.options).slice(1).map(option => option.value));
  let air = accueil;
  let chapitre = accueil;
  const format = new Audio().canPlayType('audio/flac') ? 'flac' : 'mp3';
  const volumesNuls = () => !musique.valueAsNumber && !effets.valueAsNumber;
  let actif = false;

  function niveau(nom) {
    return (morceaux.has(nom) ? musique : effets).valueAsNumber / 100;
  }

  function lecture(nom) {
    if (!actif || document.hidden || !niveau(nom)) return;
    if (!pistes.has(nom)) {
      const son = new Audio(`audio/${nom}.${format}`);
      son.loop = morceaux.has(nom);
      pistes.set(nom, son);
    }
    const piste = pistes.get(nom);
    piste.volume = niveau(nom);
    if (!piste.loop) piste.currentTime = 0;
    piste.play().catch(erreur => {
      if (erreur.name === 'AbortError' || !actif || document.hidden) return;
      regler(false);
      alerte.hidden = false;
    });
  }

  function ambiance() {
    pistes.forEach(piste => piste.pause());
    lecture(air);
  }

  function contexte(nom) {
    chapitre = nom || accueil;
    const suivant = partition.value === 'auto' ? chapitre : partition.value;
    if (suivant === air) return;
    pistes.get(air)?.pause();
    air = suivant;
    lecture(air);
  }

  function etiquettes() {
    document.getElementById('format-son').textContent = tr('Stereo', 'Stéréo') + (format === 'flac' ? ' · FLAC 24 bits / 48 kHz' : ' · MP3 320 kb/s');
    const invite = actif ? tr('Mute sound', 'Couper le son') : tr('Enable sound', 'Activer le son');
    alerte.textContent = tr('Cannot play audio. Check the audio folder and your browser permissions.', 'Lecture audio impossible. Vérifie le dossier audio et les autorisations de ton navigateur.');
    bouton.setAttribute('aria-pressed', String(actif));
    bouton.title = `${invite} (M)`;
    libelle.textContent = invite;
    ecoute.textContent = invite;
  }

  function regler(etat) {
    actif = etat;
    alerte.hidden = true;
    etiquettes();
    ambiance();
  }

  function basculer() {
    if (!actif && volumesNuls()) {
      musique.value = musique.defaultValue;
      effets.value = effets.defaultValue;
    }
    regler(!actif);
  }

  bouton.addEventListener('click', basculer);
  ecoute.addEventListener('click', basculer);
  partition.addEventListener('change', () => contexte(chapitre));
  for (const curseur of [musique, effets]) {
    curseur.addEventListener('input', () => {
      if (!actif) return;
      if (volumesNuls()) return regler(false);
      pistes.forEach((piste, nom) => {
        piste.volume = niveau(nom);
        if (!piste.volume) piste.pause();
      });
      if (curseur === musique && pistes.get(air)?.paused !== false) lecture(air);
    });
  }
  document.addEventListener('visibilitychange', ambiance);
  document.addEventListener('languechange', etiquettes);
  etiquettes();
  return { lecture, basculer, contexte };
})();
