const routes = (() => {
  const niveaux = {
    apprentice: { nom: ['Apprentice', 'Apprenti'], choix: 2, objectif: 5, colonnes: 2, lignes: 2, symboles: 4, marques: 2 },
    courier: { nom: ['Courier', 'Messager'], choix: 3, objectif: 7, colonnes: 3, lignes: 2, symboles: 6, marques: 3 },
    mythic: { nom: ['Mythic', 'Mythique'], choix: 4, objectif: 8, colonnes: 3, lignes: 3, symboles: 7, marques: 5 }
  };
  const signes = [
    ['sun', 'Sun', 'Soleil', 'At noon I shorten every shadow.', 'À midi, je raccourcis toutes les ombres.'],
    ['moon', 'Moon', 'Lune', 'I borrow my light and change my face each night.', 'J’emprunte ma lumière et change de visage chaque nuit.'],
    ['tide', 'Waves', 'Vagues', 'I break on the shore without leaving a shard.', 'Je me brise sur le rivage sans laisser un seul éclat.'],
    ['star', 'Star', 'Étoile', 'Sailors steer by my points when the sky goes dark.', 'Mes branches guident les marins quand le ciel s’assombrit.'],
    ['leaf', 'Leaf', 'Feuille', 'Green in spring, I sail on the autumn wind.', 'Verte au printemps, je vole au vent de l’automne.'],
    ['eye', 'Eye', 'Œil', 'A lid closes over me, but I am no chest.', 'Je me ferme sous une paupière et je regarde sans parler.'],
    ['peak', 'Peaks', 'Sommets', 'Clouds rest on my shoulders. Snow crowns my head.', 'Les nuages se posent sur mes épaules et la neige me couronne.']
  ];
  const haltes = [
    { id: 'crossroads', nom: ['The Crossroads', 'La Croisée'], numero: 4, repere: 'II', x: 47, y: 32 },
    { id: 'ratchet', nom: ['Ratchet', 'Cabestan'], numero: 8, repere: 'III', x: 78, y: 60 },
    { id: 'oasis', nom: ['Lushwater Oasis', 'Oasis luxuriante'], numero: 12, repere: 'I', x: 23, y: 68 }
  ];
  const postes = {
    pitons: [15, 51], orgrimmar: [25, 44], darnassus: [13, 10], exodar: [6, 22], gadgetzan: [23, 77],
    hurlevent: [81, 65], forgefer: [84, 52], lune: [90, 16], fossoyeuse: [80, 29], gilneas: [78, 39], baie: [82, 83],
    dalaran: [51, 42], suramar: [56, 36], boralus: [68, 45], dazaralor: [52, 63], shattrath: [10, 89]
  };
  const fins = [
    { id: 'wings', nom: ['The last airship', 'Le dernier dirigeable'], choix: ['Trust the sky captain', 'Confier le pli au capitaine'],
      histoire: ['You slip the manifest into the captain’s hand. Just before dawn, the last airship turns back. Pip and the lost mail are on board.', 'Tu glisses le registre au capitaine. À l’aube, le dernier dirigeable fait demi-tour. Pip et le courrier perdu sont à bord.'], objet: 'violet' },
    { id: 'hearth', nom: ['The keeper of names', 'La gardienne des noms'], choix: ['Give it to the owl', 'Confier le pli à la chouette'],
      histoire: ['The owl remembers every name in the ledger. One by one, letters find their homes. At your desk she leaves one last note: “Made it home. Pip.”', 'La chouette connaît chaque nom du registre. Les lettres retrouvent leurs foyers. Elle dépose un dernier mot sur ton bureau : « Bien rentré. Pip. »'], objet: 'owl' },
    { id: 'stars', nom: ['A sky full of letters', 'Un ciel de lettres'], choix: ['Release the letters', 'Libérer les lettres'],
      histoire: ['You leave the chest open. The letters fold themselves into a constellation that shows Pip the way home. A tiny drake follows the trail to your desk.', 'Tu laisses le coffre ouvert. Les lettres se plient en une constellation qui guide Pip jusqu’à chez lui. Un petit dragon suit leur trace jusqu’à ton bureau.'], objet: 'drake' }
  ];

  function melange(items) {
    const liste = [...items];
    for (let i = liste.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [liste[i], liste[j]] = [liste[j], liste[i]];
    }
    return liste;
  }

  function combinaison(cas) {
    const ordre = cas.inverse ? [1, 0, 2] : [2, 0, 1];
    return ordre.map(i => cas.mode === 'mythic' ? (cas.glyphes[i] + 1) % signes.length : cas.glyphes[i]);
  }

  function tourner(cas, roue, pas) {
    const total = niveaux[cas.mode].symboles;
    const deplacer = i => { cas.roues[i] = (cas.roues[i] + pas + total) % total; };
    deplacer(roue);
    // Le cycle à trois roues reste soluble : le déterminant du couplage vaut 2, premier avec 7.
    if (cas.mode === 'mythic' || (cas.mode === 'courier' && roue === 0)) deplacer((roue + 1) % 3);
  }

  function nouveau(mode) {
    const regle = niveaux[mode];
    const stock = Array.from({ length: regle.symboles }, (_, i) => i);
    const glyphes = melange(stock).slice(0, 3);
    const options = glyphes.map(g => melange([g, ...melange(stock.filter(i => i !== g)).slice(0, regle.marques - 1)]));
    const pieces = Array.from({ length: regle.colonnes * regle.lignes }, (_, i) => i);
    const tuiles = melange(pieces);
    if (tuiles.every((id, i) => i === id)) tuiles.push(tuiles.shift());
    const angles = pieces.map(() => mode === 'mythic' ? Math.floor(Math.random() * 4) : 0);
    if (mode === 'mythic' && !angles.some(Boolean)) angles[0] = 1;
    const cas = {
      mode, glyphes, options, tuiles, angles, inverse: mode === 'mythic' && Math.random() < .5,
      encre: false, trouves: [false, false, false], coffre: false, fin: null, erreurs: 0, tours: 0
    };
    cas.roues = combinaison(cas);
    const decalages = mode === 'mythic' ? melange([3, 3, 2]) : mode === 'courier' ? [2, 1, 2] : [1, 1, 1];
    decalages.forEach((nombre, i) => {
      const sens = Math.random() < .5 ? -1 : 1;
      for (let k = 0; k < nombre; k++) tourner(cas, i, sens);
    });
    cas.depart = [...cas.roues];
    return cas;
  }

  const fragments = (cas, plis) => Math.floor(cas.tuiles.length * Math.min(12, plis) / 12);
  const assemble = cas => cas.tuiles.every((tile, i) => tile === i && cas.angles[i] === 0);
  const resolu = cas => combinaison(cas).every((valeur, i) => cas.roues[i] === valeur);
  const pret = (cas, plis) => plis === 16 && cas.encre && cas.trouves.every(Boolean) && assemble(cas);

  function valide(cas) {
    if (!cas || !Object.hasOwn(niveaux, cas.mode)) return false;
    const spec = niveaux[cas.mode];
    const longueur = spec.lignes * spec.colonnes;
    const liste = (a, n, borne) => Array.isArray(a) && a.length === n && a.every(x => Number.isInteger(x) && x >= 0 && x < borne);
    return liste(cas.tuiles, longueur, longueur) && new Set(cas.tuiles).size === longueur && liste(cas.angles, longueur, 4) &&
      liste(cas.glyphes, 3, spec.symboles) && liste(cas.roues, 3, spec.symboles) && liste(cas.depart, 3, spec.symboles) &&
      Array.isArray(cas.trouves) && cas.trouves.length === 3 && Array.isArray(cas.options) && cas.options.length === 3 &&
      cas.options.every((a, i) => liste(a, spec.marques, spec.symboles) && a.includes(cas.glyphes[i])) &&
      (cas.fin === null || fins.some(f => f.id === cas.fin));
  }

  return { niveaux, signes, postes, haltes, fins, nouveau, valide, melange, combinaison, tourner, fragments, assemble, resolu, pret };
})();
