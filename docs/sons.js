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
  let courante = null;
  let fondu = null;

  function niveau(nom) {
    return (morceaux.has(nom) ? musique : effets).valueAsNumber / 100;
  }

  function pistePour(nom) {
    if (!pistes.has(nom)) {
      const son = new Audio(`audio/${nom}.${format}`);
      son.loop = morceaux.has(nom);
      pistes.set(nom, son);
    }
    return pistes.get(nom);
  }

  function lecture(nom) {
    if (!actif || document.hidden || !niveau(nom)) return;
    const piste = pistePour(nom);
    piste.volume = niveau(nom);
    piste.currentTime = 0;
    piste.play().catch(erreur => {
      if (erreur.name === 'AbortError' || !actif || document.hidden) return;
      alerte.hidden = false;
    });
  }

  function mixer() {
    const volume = niveau(air);
    if (!fondu) {
      if (courante) courante.volume = volume;
      return;
    }
    // Courbe à puissance constante, aussi en lecture directe depuis le disque.
    const t = fondu.position;
    const angle = t * t * (3 - 2 * t) * Math.PI / 2;
    if (courante) courante.volume = volume * Math.cos(angle);
    fondu.entrante.volume = volume * Math.sin(angle);
  }

  function avancer(instant) {
    const cible = pistes.get(air);
    const troisieme = cible !== courante && cible !== fondu.entrante;
    // En cas de détour rapide, revenir vers la piste dominante avant de lancer la suivante.
    const retour = courante && (cible === courante || (troisieme && fondu.position < .5));
    const duree = troisieme ? 420 : courante ? 1600 : 440;
    const pas = Math.min(80, Math.max(0, instant - fondu.dernier)) / duree;
    fondu.dernier = instant;
    fondu.position = Math.max(0, Math.min(1, fondu.position + (retour ? -pas : pas)));
    mixer();
    if (retour ? fondu.position > 0 : fondu.position < 1) {
      fondu.image = requestAnimationFrame(avancer);
      return;
    }
    if (retour) fondu.entrante.pause();
    else {
      courante?.pause();
      courante = fondu.entrante;
    }
    fondu = null;
    if (troisieme) jouerMusique();
  }

  function jouerMusique() {
    if (!actif || document.hidden || !niveau(air)) {
      if (fondu) {
        cancelAnimationFrame(fondu.image);
        fondu.entrante.pause();
        fondu = null;
      }
      courante?.pause();
      courante = null;
      return;
    }
    const entrante = pistePour(air);
    if (fondu) {
      if (fondu.image !== null || fondu.entrante === entrante) return;
      fondu.entrante.pause();
      fondu = null;
    }
    if (courante === entrante) return;
    const transition = { entrante, position: 0, image: null };
    fondu = transition;
    entrante.volume = 0;
    // La piste sortante continue tant que la suivante n'a pas réellement démarré.
    entrante.play().then(() => {
      if (fondu !== transition) return;
      transition.dernier = performance.now();
      transition.image = requestAnimationFrame(avancer);
    }).catch(erreur => {
      if (fondu !== transition) return;
      fondu = null;
      if (erreur.name === 'AbortError') return;
      if (!courante) regler(false);
      alerte.hidden = false;
    });
  }

  function ambiance() {
    if (!actif || document.hidden) pistes.forEach(piste => { if (!piste.loop) piste.pause(); });
    jouerMusique();
  }

  function contexte(nom) {
    // Le signal close d'un écran peut arriver après l'ouverture du suivant.
    if (!nom && document.querySelector('#journal[open], #vol[open]')) return;
    chapitre = nom || accueil;
    const suivant = partition.value === 'auto' ? chapitre : partition.value;
    if (suivant === air) return;
    air = suivant;
    jouerMusique();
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
      if (curseur === musique) {
        mixer();
        jouerMusique();
      } else {
        pistes.forEach((piste, nom) => {
          if (piste.loop) return;
          piste.volume = niveau(nom);
          if (!piste.volume) piste.pause();
        });
      }
    });
  }
  document.addEventListener('visibilitychange', ambiance);
  document.addEventListener('languechange', etiquettes);
  etiquettes();
  return { lecture, basculer, contexte };
})();
