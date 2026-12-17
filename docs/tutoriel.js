(() => {
  const $ = id => document.getElementById(id);
  const tutoriel = $('tutoriel');
  const invitation = $('initiation');
  const cle = 'courrier-azeroth.tutorial.v1';
  const pages = tutoriel.querySelectorAll('section');
  const villes = $('postes-essai').children;
  const conseil = $('conseil-essai');
  const erreur = $('erreur-essai');
  const bougie = $('bougie-essai');
  const encre = $('encre-essai');
  let page = 0;
  try { invitation.hidden = Boolean(localStorage.getItem(cle)); } catch { /* Session only. */ }

  function afficher(index) {
    page = index;
    pages.forEach((section, i) => { section.hidden = i !== page; });
    $('retour-essai').hidden = !page;
    $('page-essai').textContent = `${page + 1}/${pages.length}`;
    if (!page) {
      erreur.hidden = true;
      conseil.textContent = tr('Drag the seal onto the right city, or tap its card.', 'Glisse le sceau sur la bonne ville ou touche sa carte.');
    }
    if (page === 1) {
      bougie.hidden = false;
      $('mot-essai').hidden = false;
      encre.hidden = true;
    }
    pages[page].querySelector('h2').focus({ preventScroll: true });
    tutoriel.scrollTop = 0;
  }

  function ouvrir() {
    $('guide').close();
    invitation.hidden = true;
    try { localStorage.setItem(cle, '1'); } catch { /* Session only. */ }
    const objectif = routes.niveaux[expedition.dossier.mode].objectif;
    $('but-essai').textContent = tr(`Stuck? Choose “Fly for a hint” (F). Pass through ${objectif} of 10 rings to rule out a wrong city.`,
      `Tu hésites ? Choisis « Vol bonus » (F). Traverse ${objectif} anneaux sur 10 pour éliminer une mauvaise adresse.`);
    $('aide').focus({ preventScroll: true });
    tutoriel.showModal();
    afficher(0);
    cinematheque.actualiser();
    sonorisation.lecture('papier');
  }

  invitation.addEventListener('click', ouvrir);
  $('tuto-guide').addEventListener('click', ouvrir);
  $('retour-essai').addEventListener('click', () => afficher(page - 1));
  villes[0].addEventListener('click', () => {
    erreur.hidden = false;
    conseil.textContent = tr('Not Orgrimmar! Try Ironforge in the snowy mountains.', 'Pas Orgrimmar ! Choisis Forgefer, dans la montagne enneigée.');
    sonorisation.lecture('retour');
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      erreur.animate([{ transform: 'scale(.78)', opacity: .5 }, { transform: 'none', opacity: 1 }],
        { duration: 245, easing: 'ease-out' });
    }
  });
  villes[1].addEventListener('click', () => {
    sonorisation.lecture('livree');
    afficher(1);
  });
  bougie.addEventListener('click', () => {
    sonorisation.lecture('serie');
    bougie.hidden = true;
    $('mot-essai').hidden = true;
    encre.hidden = false;
    $('suite-essai').focus();
  });
  $('suite-essai').addEventListener('click', () => afficher(2));
  tutoriel.addEventListener('keydown', event => {
    if (page || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
    const touche = /^(?:Digit|Numpad)([12])$/.exec(event.code);
    if (touche) {
      event.preventDefault();
      villes[Number(touche[1]) - 1].click();
    }
  });
})();
