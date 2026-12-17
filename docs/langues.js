let destinations;
const tr = (en, fr) => document.documentElement.lang === 'fr' ? fr : en;

(() => {
  const cle = 'courrier-azeroth.langue';
  const bouton = document.getElementById('langue');
  const description = document.querySelector('meta[name="description"]');
  const descriptionEN = description.content;
  const textes = Array.from(document.querySelectorAll('[data-fr]'), el => [el, el.textContent]);
  const noms = Array.from(document.querySelectorAll('[data-label-fr]'), el => [el, el.getAttribute('aria-label')]);
  const titres = Array.from(document.querySelectorAll('[data-title-fr]'), el => [el, el.title]);

  function appliquer(langue) {
    document.documentElement.lang = langue;
    destinations = tr(destinationsEN, destinationsFR);
    for (const [el, en] of textes) el.textContent = tr(en, el.dataset.fr);
    for (const [el, en] of noms) {
      const nom = tr(en, el.dataset.labelFr);
      el.setAttribute('aria-label', nom);
      if (el.tagName === 'BUTTON') el.title = nom;
    }
    for (const [el, en] of titres) el.title = tr(en, el.dataset.titleFr);
    const titre = tr('The Azeroth Courier', 'Le Courrier d’Azeroth');
    document.title = `${titre} | ${tr('Dalaran Post Office', 'Poste de Dalaran')}`;
    description.content = tr(descriptionEN, 'Livre 16 lettres à travers Azeroth et pilote un pli ailé dans un slalom magique. Trois vols par tournée pour gagner des indices.');
    const logo = tr('enseigne-en.webp', 'enseigne.webp');
    document.querySelector('h1 source').srcset = `art/mobile/${logo}`;
    const image = document.querySelector('h1 img');
    image.src = `art/${logo}`;
    image.alt = titre;
    bouton.lang = tr('fr', 'en');
    bouton.textContent = tr('FR', 'EN');
    bouton.title = tr('Jouer en français', 'Play in English');
    bouton.setAttribute('aria-label', `${bouton.textContent} : ${bouton.title}`);
    document.dispatchEvent(new Event('languechange'));
  }

  let langue = 'en';
  try {
    if (localStorage.getItem(cle) === 'fr') langue = 'fr';
  } catch { /* Offline storage may be disabled. */ }
  appliquer(langue);
  bouton.addEventListener('click', () => {
    appliquer(bouton.lang);
    try { localStorage.setItem(cle, document.documentElement.lang); } catch { /* Session only. */ }
  });
})();
