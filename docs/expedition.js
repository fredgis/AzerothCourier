const expedition = (() => {
  const $ = id => document.getElementById(id);
  const journal = $('journal');
  const feuille = $('feuillet');
  const cle = 'courrier-azeroth.passport.v1';
  const profil = { timbres: [], films: [], objets: [], badges: [], vol: 0 };
  const { niveaux, haltes, fins, signes, postes } = routes;
  const image = id => `art/quest/${id}.webp`;
  const icone = id => `<img alt="" src="${image(id)}">`;
  const nom = i => tr(signes[i][1], signes[i][2]);
  const indice = i => tr(signes[i][3], signes[i][4]);
  const rune = i => `<img class="glyphe" src="${image(signes[i][0])}" alt="${nom(i)}" title="${nom(i)}">`;
  const nomLieu = i => tr(...haltes[i].nom);
  const liste = ids => ids.map(id => `<span>${id}</span>`).join('');
  const bouton = (act, label, id = '', style = '') => `<button type="button" class="${style}" data-act="${act}" data-id="${id}">${label}</button>`;
  const inclure = (a, id) => { if (!a.includes(id)) a.push(id); };
  const total = () => plis.filter(pli => pli.reponse).length;
  const recolte = () => routes.fragments(cas, total());
  const cartes = () => recolte() === cas.tuiles.length;
  const disponible = i => cas.encre && total() >= haltes[i].numero;
  const lettres = () => cas.trouves.filter(Boolean).length;
  const resolue = () => cartes() && routes.assemble(cas);
  let cas, plis, phase, page, selection, poste, derniereMarque;
  let stockage = true;
  try {
    const memoire = JSON.parse(localStorage.getItem(cle));
    if (memoire) {
      for (const k of ['timbres', 'films', 'objets', 'badges']) {
        if (Array.isArray(memoire[k])) profil[k] = [...new Set(memoire[k].filter(id => typeof id === 'string'))];
      }
      profil.timbres = profil.timbres.filter(id => Object.hasOwn(postes, id));
      profil.films = profil.films.filter(id => [...haltes, ...fins].some(s => s.id === id));
      if (Number.isInteger(memoire.vol)) profil.vol = memoire.vol;
    }
  } catch { stockage = false; }
  profil.films.forEach(cinematheque.decouvrir);

  function conserver() {
    try { localStorage.setItem(cle, JSON.stringify(profil)); } catch { stockage = false; }
    document.dispatchEvent(new Event('courrier-save'));
  }

  function ajouterFilm(id) {
    inclure(profil.films, id);
    cinematheque.decouvrir(id);
  }

  function debut(dossier, tournee) {
    cas = dossier;
    plis = tournee;
    poste = null;
    selection = null;
    derniereMarque = null;
    document.body.dataset.niveau = cas.mode;
    habiller();
  }

  function livraison(pli) {
    if (pli.reponse === pli.id) inclure(profil.timbres, pli.id);
    if (total() === plis.length && plis.every(p => p.reponse === p.id)) inclure(profil.badges, 'perfect');
  }

  function signaler(etape = phase) {
    phase = etape;
    const n = total();
    $('nom-niveau').textContent = tr(...niveaux[cas.mode].nom);
    $('niveau').title = tr('Choose the route difficulty', 'Choisir la difficulté de la tournée');
    $('nb-timbres').textContent = `${profil.timbres.length}/16`;
    const action = $('indice-postal');
    const piste = haltes.some((h, i) => n === h.numero && !cas.trouves[i]);
    const fragment = n && recolte() > routes.fragments(cas, n - 1);
    const coffre = routes.pret(cas, n) && !cas.fin;
    const aFaire = !cas.encre || haltes.some((h, i) => disponible(i) && !cas.trouves[i]) || (cartes() && !resolue()) || coffre;
    $('ouvrir-enquete').classList.toggle('appel', aFaire);
    $('ouvrir-enquete').title = tr(`Mystery: ${lettres()}/3 signs, ${recolte()}/${cas.tuiles.length} pieces`, `Enquête : ${lettres()}/3 signes, ${recolte()}/${cas.tuiles.length} fragments`);
    action.hidden = phase !== 'reponse' || (!piste && !fragment && !coffre);
    action.textContent = coffre ? tr('The vault', 'Le coffre') : piste ? tr('New clue!', 'Indice !')
      : tr(`Chart ${recolte()}/${cas.tuiles.length}`, `Carte ${recolte()}/${cas.tuiles.length}`);
    action.dataset.page = coffre ? 'lock' : !piste && fragment ? 'chart' : 'case';
  }

  function memoriser() {
    signaler();
    conserver();
  }

  function message(text) {
    $('message-journal').textContent = text;
    const feedback = $('echo');
    if (feedback) feedback.textContent = text;
  }

  function film(id) {
    return `<div class="scene-mystere"><div class="ecrin" data-film="${id}"><img src="${cinematheque.affiche(id)}" alt=""></div>${bouton('pause', 'Pause', '', 'pause-scene')}</div>`;
  }

  function encres() {
    return `<section class="revelation">
      <div class="lettre-secrete">
        <h3>${tr('To the night courier,', 'Au coursier de nuit,')}</h3>
        <p>${tr('If you’re reading this, I missed the last airship. Someone tore up the chart. I hid the way to my chest in the mail.', 'Si tu lis ceci, j’ai raté le dernier dirigeable. Quelqu’un a déchiré la carte. J’ai caché le chemin de mon coffre dans le courrier.')}</p>
        <button id="billet-secret" data-act="heat">${iconePli()}<span>${tr('Hold this scrap to the flame', 'Approche ce fragment de la flamme')}</span></button>
        <p class="signature">Pip Copperwing</p>
      </div>
      <div class="foyer"><button data-act="heat" id="bougie"><img src="art/quest/candle.webp" alt=""><i class="flamme grande"></i><i class="flamme petite"></i><span>${tr('Reveal the ink', 'Révéler l’encre')}</span></button>
      <p>${tr('Drag the envelope to the candle, or tap the flame.', 'Glisse l’enveloppe sur la bougie ou touche la flamme.')}</p></div>
    </section>`;
  }

  function iconePli() { return '<img src="art/pli.webp" alt="">'; }

  function regleOrdre() {
    if (cas.mode !== 'mythic') return tr('Read the chart from I to III. Set the outer wheel first, then the middle, then the inner.', 'Lis la carte de I à III. Règle la roue extérieure, puis celle du milieu, puis la roue intérieure.');
    const sens = cas.inverse ? 'III → II → I' : 'I → II → III';
    return tr(`Outer to inner: ${sens}. Replace each mark with the next one in the key. After the peaks comes the sun.`, `De l’extérieur vers le centre : ${sens}. Remplace chaque signe par le suivant dans la clé. Après les sommets vient le soleil.`);
  }

  function enquete() {
    if (!cas.encre) return encres();
    if (cas.fin) return epilogue();
    if (cas.coffre) return destin();
    const n = total();
    return `<section class="pistes"><div class="pli-chauffe">
      <div><h3>${tr('Three marks in the Barrens', 'Trois signes dans les Tarides')}</h3>
      <p>${tr('“My letters know the way. At stops 4, 8 and 12, follow the sender’s clue into a landscape. Find the mark that answers the riddle.”', '« Mes lettres connaissent la route. Aux étapes 4, 8 et 12, suis l’indice de l’expéditeur dans un paysage. Trouve le signe qui répond à son énigme. »')}</p></div>
      <p class="encre">${regleOrdre()}</p></div>
      <div class="haltes">${haltes.map((h, i) => {
        const trouve = cas.trouves[i];
        const origine = disponible(i) ? destinations[plis[h.numero - 1].id].nom : '';
        return `<button data-act="look" data-id="${i}" ${disponible(i) ? '' : 'disabled'}>
          <img src="${cinematheque.affiche(h.id, true)}" alt="">
          <strong>${nomLieu(i)}</strong>
          <span>${trouve ? rune(cas.glyphes[i]) + nom(cas.glyphes[i]) : disponible(i) ? tr(`Clue from ${origine}`, `Indice : ${origine}`) : tr(`Opens at letter ${h.numero}`, `À la lettre ${h.numero}`)}</span></button>`;
      }).join('')}</div>
      <div class="etapes">${bouton('chart', resolue() ? tr('Read chart', 'Lire la carte') : tr(`Assemble chart · ${recolte()}/${cas.tuiles.length}`, `Reconstituer la carte · ${recolte()}/${cas.tuiles.length}`))}
      ${routes.pret(cas, n) ? bouton('lock', tr('Open the vault', 'Ouvrir le coffre'), '', 'action') : `<span>${tr(`${n}/16 letters · ${lettres()}/3 marks`, `${n}/16 lettres · ${lettres()}/3 signes`)}</span>`}
      ${n < 16 ? bouton('return', tr('Back to the mail', 'Retour au courrier'), '', 'action') : ''}</div>
      ${n === 16 && !routes.pret(cas, n) ? `<p class="rappel">${tr('Find all three marks and restore the chart to reach the vault.', 'Retrouve les trois signes et reconstitue la carte pour atteindre le coffre.')}</p>` : ''}</section>`;
  }

  function observer(i) {
    const cible = cas.glyphes[i];
    const h = haltes[i];
    const points = [[16, 46], [49, 67], [83, 29], [67, 44], [33, 25]];
    const enigme = cas.mode === 'apprentice' ? tr(`Find this mark: ${nom(cible)}.`, `Trouve ce signe : ${nom(cible)}.`) : indice(cible);
    return `<section class="observation"><h3>${nomLieu(i)}</h3><p>${enigme}</p>
      <div class="pan-quete">${film(h.id)}${cas.options[i].map((g, k) => `<button class="apparition" data-act="mark" data-id="${g}" style="left:${points[k][0]}%;top:${points[k][1]}%;animation-delay:-${k * 1.23}s" aria-label="${nom(g)}">${rune(g)}</button>`).join('')}</div>
      <div class="etapes">${bouton('case', tr('Back to the letter', 'Retour au pli'))}<span id="echo">${tr('Select a mark. Pause the film to study it.', 'Choisis un signe. Mets le film en pause pour mieux le voir.')}</span></div></section>`;
  }

  function carte() {
    const fini = resolue();
    const regle = niveaux[cas.mode];
    const colonnes = regle.colonnes, lignes = regle.lignes;
    const pieces = cas.tuiles.map((id, k) => {
      const place = k === id && !cas.angles[id];
      const x = (id % colonnes) / (colonnes - 1), y = Math.floor(id / colonnes) / (lignes - 1);
      return `<button class="tuile ${place && cas.mode === 'apprentice' ? 'juste' : ''}" data-act="tile" data-id="${k}" aria-pressed="${selection === k}" aria-label="${tr('Piece', 'Fragment')} ${k+1}" ${!cartes() || fini ? 'disabled' : ''}>${k < recolte() ? `<span style="background-size:${colonnes * 100}% ${lignes * 100}%;background-position:${x * 100}% ${y * 100}%;rotate:${cas.angles[id] * 90}deg"></span>` : '<i>?</i>'}</button>`;
    }).join('');
    const texte = !cartes() ? tr('Each batch of letters brings a scrap, even if a delivery goes astray. Collect them all by letter 12.', 'Chaque lot de lettres rapporte un fragment, même si un pli se perd. Tu auras tout à la lettre 12.') : fini ? regleOrdre() :
      tr('Pick two pieces to swap them. Match the roads, coasts and gilded edges.', 'Sélectionne deux fragments pour les échanger. Fais coïncider routes, côtes et bordures dorées.');
    return `<section class="deux-colonnes"><div class="puzzle ${fini ? 'resolu' : ''}" style="--cols:${colonnes};--rows:${lignes}">${pieces}</div>
      <div class="notice"><h3>${tr('The Barrens', 'Les Tarides')}</h3><p>${texte}</p>
      ${cartes() && !fini && cas.mode === 'mythic' ? `<p>${tr('The scraps can also be upside down. Select one and rotate it with R.', 'Les fragments sont aussi pivotés. Sélectionne une pièce et tourne-la avec R.')}</p>${bouton('rotate',tr('Rotate 90°', 'Tourner de 90°'))}` : ''}
      ${fini ? legende(true) : `<p id="echo">${tr('Chart pieces', 'Fragments')} : ${recolte()} / ${cas.tuiles.length}</p>`}
      <div class="etapes">${bouton('case', tr('The 17th Letter', 'Le 17e pli'))}${!cartes() ? bouton('return',tr('Continue route','Reprendre'), '', 'action') : ''}
      ${fini && routes.pret(cas, total()) && !cas.coffre ? bouton('lock', tr('To the vault', 'Au coffre'), '', 'action') : ''}</div></div></section>`;
  }

  function legende(ordonnee) {
    return `<ol class="legende">${(ordonnee ? [2, 0, 1] : [0, 1, 2]).map(i => `<li><b>${ordonnee ? haltes[i].repere : ''}</b>${nomLieu(i)} ${cas.trouves[i] ? rune(cas.glyphes[i]) + nom(cas.glyphes[i]) : '?'}</li>`).join('')}</ol>`;
  }

  function coffre() {
    const n = niveaux[cas.mode].symboles;
    const noms = tr(['Outer', 'Middle', 'Inner'], ['Extérieur', 'Milieu', 'Centre']);
    const anneaux = cas.roues.map((v,i) => `<div class="roue" style="--rayon:${55 - i * 16}%;--sens:${-360*v/n}deg">${signes.slice(0,n).map((_,k) => {
      const t = k * 2 * Math.PI / n;
      return `<span style="left:${50+50*Math.sin(t)}%;top:${50-50*Math.cos(t)}%">${rune(k)}</span>`;
    }).join('')}</div>`).join('');
    const loi = cas.mode === 'apprentice' ? tr('Three independent wheels. Match the sequence below at the top.', 'Trois roues indépendantes. Aligne la suite ci-dessous en haut.') : cas.mode === 'courier' ? tr('The outer wheel also turns the middle one.', 'La roue extérieure entraîne aussi celle du milieu.') : tr('Each wheel also turns the next: outer → middle → inner → outer.', 'Chaque roue entraîne aussi la suivante : extérieur → milieu → centre → extérieur.');
    return `<section class="deux-colonnes serrure"><div><div class="coffre" aria-hidden="true">${anneaux}<b></b></div>
      <div class="molettes">${noms.map((label, i) => `<div><span>${label}</span><div><button data-act="turn" data-id="${i}" data-delta="-1" aria-label="${label} −">‹</button><span>${rune(cas.roues[i])}</span><button data-act="turn" data-id="${i}" data-delta="1" aria-label="${label} +">›</button></div></div>`).join('')}</div></div>
      <div class="notice"><h3>${tr('Pip’s vault', 'Le coffre de Pip')}</h3><p>${regleOrdre()}</p><p>${loi}</p>
      ${cas.mode === 'mythic' ? `<div class="alphabet">${signes.map((_,i)=>rune(i)).join('')}</div>` : ''}
      ${legende(cas.mode !== 'mythic')}
      <p id="echo">${tr('Align the three marks at the gold pointer.', 'Aligne les trois signes sous la pointe dorée.')}</p>
      <div class="etapes">${bouton('chart', tr('Chart', 'Carte'))}${bouton('reset', tr('Reset', 'Réinitialiser'))}${bouton('unlock', tr('Unlock', 'Ouvrir'), '', 'action')}</div></div></section>`;
  }

  function destin() {
    return `<section class="pistes"><h3>${tr('One letter. Three ways home.', 'Un pli. Trois chemins de retour.')}</h3>
      <p>${tr('The chest holds a ledger of forgotten names and a message from Pip: “I am stranded. Send the last letter and bring us home.” Choose one ending for this route.', 'Le coffre contient un registre de noms oubliés et un mot de Pip : « Je suis bloqué. Envoie le dernier pli et ramène-nous chez nous. » Choisis une seule fin pour cette tournée.')}</p>
      <div class="haltes">${fins.map((f,i)=>`<button data-act="finish" data-id="${i}"><img alt="" src="${cinematheque.affiche(f.id,true)}"><strong>${tr(...f.choix)}</strong><span>${tr('Reward', 'Récompense')} : ${objet(f.objet)}</span></button>`).join('')}</div></section>`;
  }

  function epilogue() {
    const f = fins.find(x => x.id === cas.fin);
    return `<section class="observation"><h3>${tr(...f.nom)}</h3>${film(f.id)}<p>${tr(...f.histoire)}</p>
      <div class="etapes"><b>${tr('Unlocked', 'Débloqué')} : ${objet(f.objet)}</b>${bouton('passport', tr('Equip reward', 'Équiper'), '', 'action')}${bouton('return',tr('Return','Retour'))}</div></section>`;
  }

  function atlas() {
    const visites = plis.filter(p => p.reponse);
    const id = poste || visites.at(-1)?.id;
    const lieu = visites.find(p => p.id === id);
    const lignes = visites.map(p => postes[p.id].join(',')).join(' ');
    const pins = Object.entries(postes).map(([key,[x,y]]) => {
      const index = visites.findIndex(p => p.id === key);
      const nomVille = destinations[key].nom;
      return `<button class="point ${index < 0 ? '' : visites[index].reponse===key ? 'reussi' : 'perdu'}" data-act="post" data-id="${key}" aria-pressed="${id === key}" aria-label="${nomVille}" title="${nomVille}" style="left:${x}%;top:${y}%">${index < 0 ? '◆' : index+1}</button>`;
    }).join('');
    return `<section class="atlas"><div class="rouleau"><div class="monde">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${lignes}"/></svg>
      <span style="left:18%;top:60%">Kalimdor</span><span style="left:83%;top:58%">${tr('Eastern Kingdoms','Royaumes de l’Est')}</span><span style="left:49%;top:13%">${tr('Northrend','Norfendre')}</span><span style="left:10%;top:94%">${tr('Outland','Outreterre')}</span>${pins}
      <button data-act="chart" class="point secret" style="left:23%;top:54%" title="${tr('The Barrens','Les Tarides')}" aria-label="${tr('Chart of the Barrens','Carte des Tarides')}">✦</button>
      </div></div><div class="notice"><h3>${id ? destinations[id].nom : tr('Azeroth by post', 'La poste en Azeroth')}</h3>
      <img class="carte-photo" alt="" src="${cinematheque.affiche(id || 'tarides',true)}">
      <p>${lieu ? lieu.lettre[3] : tr('Select a post office. Each answered letter adds a stop to the map. The gold star leads to the Barrens.', 'Choisis un bureau de poste. Chaque réponse ajoute une étape à la carte. L’étoile dorée mène aux Tarides.')}</p>
      ${id ? bouton('watch',tr('Visit', 'Visiter'),id) : ''}
      ${bouton('chart',tr(`Barrens chart · ${recolte()}/${cas.tuiles.length}`,`Tarides · ${recolte()}/${cas.tuiles.length}`))}</div></section>`;
  }

  function objet(id) {
    return {jade:tr('Jade seal','Sceau de jade'),frost:tr('Frost vellum','Vélin givré'),violet:tr('Astral quill','Plume astrale'),owl:tr('Pip’s owl','Chouette de Pip'),drake:tr('Star drake','Dragonnet astral')}[id];
  }
  function objets() {
    return [
      ['jade', profil.timbres.length >= 4, tr('4 stamps','4 timbres')], ['frost',profil.timbres.length >= 10,tr('10 stamps','10 timbres')],
      ...fins.map(f => [f.objet,profil.films.includes(f.id),tr(...f.nom)])
    ];
  }
  function habiller() {
    const equipe = objets().filter(([id,libre]) => libre && profil.objets.includes(id)).map(([id]) => id);
    for (const id of ['jade','frost','violet']) document.body.classList.toggle(id, equipe.includes(id));
    const animal = equipe.find(id => id === 'owl' || id === 'drake');
    $('familier').hidden = !animal;
    $('familier').className = animal || '';
  }

  function passeport() {
    const vignettes = Object.keys(postes).map(id => {
      const obtenu = profil.timbres.includes(id);
      return `<button class="timbre" data-act="watch" data-id="${id}" ${obtenu ? '' : 'disabled'}><img src="${cinematheque.affiche(id,true)}" alt=""><span>${destinations[id].nom}</span></button>`;
    }).join('');
    const prix = objets().map(([id,libre,comment]) => `<button data-act="equip" data-id="${id}" aria-pressed="${profil.objets.includes(id)}" ${libre?'':'disabled'}>${icone(id)}<span>${objet(id)}<small>${libre ? profil.objets.includes(id) ? tr('Equipped','Équipé') : tr('Equip','Équiper') : comment}</small></span></button>`).join('');
    const exploits = [['perfect',tr('Perfect route','Tournée parfaite')],['pilot',tr('Ace pilot','As du ciel')],['pure',tr('First key, first try','Sans faute au coffre')],['mythic',tr('Mythic courier','Coursier mythique')],['three',tr('All three endings','Les trois fins')]];
    return `<section class="collection"><h3>${profil.timbres.length} / 16 ${tr('stamps','timbres')}</h3><p>${tr('Deliver a letter correctly to keep its stamp. Select a stamp to revisit the city.', 'Chaque bonne livraison rapporte son timbre. Sélectionne un timbre pour revoir la ville.')}</p>
      <div class="album">${vignettes}</div><div class="garde-robe">${prix}</div>
      <h3>${tr('Secret honors','Distinctions secrètes')} · ${profil.badges.length}/${exploits.length}</h3>
      <div class="exploits">${liste(exploits.map(([id,label]) => profil.badges.includes(id) ? `✦ ${label}` : '◇ ?'))}</div>
      <p>${stockage ? tr('Saved in this browser.','Enregistré dans ce navigateur.') : tr('Storage unavailable. Session only.','Stockage indisponible. Session uniquement.')}</p></section>`;
  }

  function modes() {
    const descriptions = {
      apprentice: tr('Named clues, four map pieces and independent wheels.', 'Signes nommés, quatre fragments et roues indépendantes.'),
      courier: tr('Riddles, six map pieces and two linked wheels.', 'Énigmes, six fragments et deux roues liées.'),
      mythic: tr('Five hidden marks per film. Rotate nine scraps, decipher a shifted alphabet and master three interlocked wheels.', 'Cinq marques par film. Oriente neuf fragments, déchiffre un alphabet décalé et manœuvre trois roues couplées.')
    };
    return `<section class="pistes"><h3>${tr('Choose your route', 'Choisis ta tournée')}</h3><p>${tr('Starting a route replaces this run and mystery. Stamps, honors and unlocked endings stay in your passport.', 'Une nouvelle tournée remplace la partie et l’enquête en cours. Timbres, succès et fins restent dans le passeport.')}</p>
      <div class="haltes niveaux">${Object.entries(niveaux).map(([id,regle],i) => `<button data-act="level" data-id="${id}" class="${id===cas.mode?'actuel':''}">
        <img alt="" src="${cinematheque.affiche(['pitons','dalaran','suramar'][i],true)}"><strong>${tr(...regle.nom)}</strong><span>${regle.choix} ${tr('cities', 'villes')} · ${regle.objectif}/10 ${tr('rings', 'anneaux')}</span><p>${descriptions[id]}</p><b>${id===cas.mode?tr('Current','Actuel'):tr('Select','Choisir')}</b></button>`).join('')}</div><div id="choix-niveau" class="etapes"></div></section>`;
  }

  const sections = { case: enquete, chart: carte, atlas, modes, passport: passeport, lock: coffre };
  function afficher(section, id) {
    if (section === 'look' && !disponible(id)) return;
    if (section === 'lock' && (!routes.pret(cas, total()) || cas.coffre)) return;
    if (section !== 'chart') selection = null;
    page = section;
    const onglet = ['look','chart','lock'].includes(page) ? 'case' : page === 'watch' ? 'passport' : page;
    for (const nav of journal.querySelectorAll('[data-page]')) nav.setAttribute('aria-pressed', String(nav.dataset.page === onglet));
    $('chapitre').textContent = {case:tr('The 17th Letter','Le 17e pli'),atlas:tr('Postal atlas','Atlas postal'),passport:tr('Passport','Passeport'),modes:tr('Difficulty','Difficulté')}[onglet];
    cinematheque.liberer(feuille);
    if (section === 'look') {
      derniereMarque = id;
      feuille.innerHTML = observer(id);
    } else if (section === 'watch') {
      feuille.innerHTML = `<section class="observation"><h3>${destinations[id].nom}</h3>${film(id)}${bouton('atlas',tr('Atlas','Atlas'))} ${bouton('passport',tr('Passport','Passeport'))}</section>`;
    } else feuille.innerHTML = sections[section]();
    const ecrin = feuille.querySelector('[data-film]');
    if (ecrin) ecrin.append(cinematheque.creer(ecrin.dataset.film));
    if (!journal.open) journal.showModal();
    cinematheque.actualiser();
    sonorisation.contexte(onglet === 'case' && !cas.fin ? 'encre-de-lune' : 'retour-au-port');
    feuille.scrollTop = 0;
    $('chapitre').focus({preventScroll:true});
  }

  function reconstituer(k) {
    if (!cartes() || resolue()) return;
    if (k === 'rotate') {
      if (selection === null) return message(tr('Select a piece first.', 'Sélectionne un fragment.'));
      const tuile = cas.tuiles[selection];
      cas.angles[tuile] = (cas.angles[tuile] + 1) % 4;
    } else if (selection === null) selection = k;
    else {
      [cas.tuiles[k], cas.tuiles[selection]] = [cas.tuiles[selection], cas.tuiles[k]];
      selection = null;
    }
    const complet = resolue();
    sonorisation.lecture(complet ? 'parfait' : 'papier');
    memoriser();
    afficher('chart');
    if (!complet) {
      const actif = selection ?? k;
      feuille.querySelector(`[data-act="tile"][data-id="${actif}"]`)?.focus({preventScroll:true});
      message(selection === null ? tr('Pieces exchanged.', 'Fragments échangés.') : tr('Pick its partner.', 'Choisis le second fragment.'));
    } else message(tr('Chart restored!', 'Carte reconstituée !'));
  }

  function agir(el) {
    if (!el || el.disabled) return;
    const act = el.dataset.act, id = el.dataset.id, i = Number(id);
    if (Object.hasOwn(sections,act)) return afficher(act);
    switch (act) {
      case 'heat':
        cas.encre = true;
        sonorisation.lecture('serie');
        memoriser(); afficher('case'); break;
      case 'return': journal.close(); break;
      case 'look': afficher('look',i); break;
      case 'pause': cinematheque.basculer(); break;
      case 'mark': {
        if (i !== cas.glyphes[derniereMarque]) {
          el.disabled = true;
          sonorisation.lecture('vent');
          return message(tr('That glow faded. Try another mark.', 'La lueur s’éteint. Essaie un autre signe.'));
        }
        cas.trouves[derniereMarque] = true;
        ajouterFilm(haltes[derniereMarque].id);
        sonorisation.lecture('parfait'); memoriser(); afficher('case');
        message(`${nomLieu(derniereMarque)} : ${nom(i)}`); break;
      }
      case 'tile': reconstituer(i); break;
      case 'rotate': reconstituer('rotate'); break;
      case 'post': {
        const defilement = feuille.querySelector('.rouleau').scrollLeft;
        poste = id; afficher('atlas');
        feuille.querySelector('.rouleau').scrollLeft = defilement;
        feuille.querySelector(`[data-act="post"][data-id="${id}"]`).focus({preventScroll:true}); break;
      }
      case 'watch': afficher('watch',id); break;
      case 'turn':
        routes.tourner(cas,i,Number(el.dataset.delta)); cas.tours++;
        sonorisation.lecture('piece'); memoriser();
        for (let j = 0; j < 3; j++) {
          const angle = -360 * cas.roues[j] / niveaux[cas.mode].symboles;
          feuille.querySelectorAll('.roue')[j].style.setProperty('--sens',`${angle}deg`);
          feuille.querySelectorAll('.molettes .glyphe')[j].parentElement.innerHTML = rune(cas.roues[j]);
        }
        message(cas.roues.map(nom).join(' · ')); break;
      case 'reset': cas.roues = [...cas.depart];memoriser();afficher('lock');break;
      case 'unlock':
        if (!routes.resolu(cas)) {
          cas.erreurs++; memoriser(); sonorisation.lecture('retour');
          const corrects = routes.combinaison(cas).filter((v,k) => cas.roues[k] === v).length;
          return message(cas.mode === 'mythic' ? tr('Locked. Check the order and the shift.', 'Fermé. Vérifie le sens et le décalage.') : tr(`${corrects}/3 aligned. Try again.`, `${corrects}/3 alignés. Essaie encore.`));
        }
        cas.coffre = true;
        if (!cas.erreurs) inclure(profil.badges,'pure');
        if (cas.mode === 'mythic') inclure(profil.badges,'mythic');
        sonorisation.lecture('grade'); memoriser(); afficher('case'); break;
      case 'finish':
        if (cas.fin || !cas.coffre) return;
        cas.fin = fins[i].id;
        ajouterFilm(cas.fin);
        if (fins.every(f => profil.films.includes(f.id))) inclure(profil.badges,'three');
        memoriser(); afficher('case'); break;
      case 'equip':
        if (profil.objets.includes(id)) profil.objets = profil.objets.filter(n => n !== id);
        else {
          if (['drake','owl'].includes(id)) profil.objets = profil.objets.filter(n => !['drake','owl'].includes(n));
          profil.objets.push(id);
        }
        habiller(); conserver(); afficher('passport');
        feuille.querySelector(`[data-act="equip"][data-id="${id}"]`).focus(); break;
      case 'level':
        $('choix-niveau').innerHTML = bouton('start',tr(`Start new ${niveaux[id].nom[0]} route`, `Nouvelle tournée : ${niveaux[id].nom[1]}`),id,'action');
        $('choix-niveau').firstElementChild.focus();break;
      case 'start':
        journal.close();
        document.dispatchEvent(new CustomEvent('nouvelle-route',{detail:id}));break;
    }
  }

  $('comptoir').addEventListener('click', e => {
    const el = e.target.closest('[data-page]');
    if (el) afficher(el.dataset.page);
  });
  $('indice-postal').addEventListener('click', e => afficher(e.currentTarget.dataset.page));
  journal.addEventListener('click', e => {
    const onglet = e.target.closest('[data-page]');
    if (onglet) return afficher(onglet.dataset.page);
    agir(e.target.closest('[data-act]'));
  });
  journal.addEventListener('keydown', e => {
    if (e.altKey || e.metaKey || e.ctrlKey || e.repeat) return;
    if (e.key.toLowerCase() === 'r' && page === 'chart' && cas.mode === 'mythic') reconstituer('rotate');
    if (e.key.toLowerCase() === 'p' && feuille.querySelector('video')) cinematheque.basculer();
  });
  journal.addEventListener('close', () => {
    if (journal.open) return;
    selection = null;
    glisse = null;
    cinematheque.liberer(feuille);
    feuille.replaceChildren();
    sonorisation.contexte();
  });
  let glisse;
  feuille.addEventListener('pointerdown', e => {
    const note = e.target.closest('#billet-secret, .tuile:enabled');
    if (!note || !e.isPrimary || e.button !== 0) return;
    const cibles = note.id === 'billet-secret' ? [$('bougie')] : Array.from(feuille.querySelectorAll('.tuile'));
    glisse = { note, x:e.clientX, y:e.clientY, cibles: cibles.map(b => [b,b.getBoundingClientRect()]) };
    note.setPointerCapture(e.pointerId);
  });
  feuille.addEventListener('pointermove', e => {
    if (!glisse || !e.isPrimary) return;
    glisse.note.classList.add('souleve');
    glisse.note.style.translate = `${e.clientX-glisse.x}px ${e.clientY-glisse.y}px`;
  });
  function deposer(e) {
    if (!glisse || !e.isPrimary) return;
    const {note,cibles,x,y} = glisse;
    glisse = null;
    note.classList.remove('souleve');
    note.style.removeProperty('translate');
    if (e.type !== 'pointerup' || Math.hypot(x-e.clientX,y-e.clientY)<6) return;
    const cible = cibles.find(([,rect]) => e.clientX>=rect.left && e.clientX<=rect.right && e.clientY>=rect.top && e.clientY<=rect.bottom)?.[0];
    note.disabled = true;
    if (cible && cible !== note) {
      if (note.classList.contains('tuile')) selection = Number(note.dataset.id);
      agir(cible);
    }
    else requestAnimationFrame(()=>{note.disabled=false;});
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) feuille.addEventListener(type,deposer);
  document.addEventListener('vol-reussi', event => {
    profil.vol = Math.max(profil.vol, event.detail);
    if (event.detail === 10) inclure(profil.badges,'pilot');
  });
  return { debut, livraison, signaler, conserver, afficher, get dossier() {return cas;} };
})();
