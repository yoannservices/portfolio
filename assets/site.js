/* ═══════════════════════════════════════════════════════════
   MES PROJETS — NAVIGATION COMMUNE
   Injecte la barre du haut (retour au hub, fil d'Ariane,
   projet précédent/suivant, menu de tous les projets) et
   mémorise les projets récemment ouverts pour le hub.
   ═══════════════════════════════════════════════════════════ */

/* Icône d'onglet commune (SVG en ligne) : sans elle, chaque page réclame /favicon.ico, absent du site (404/503). */
if (document.head && !document.querySelector('link[rel~="icon"]')) document.head.append(Object.assign(document.createElement('link'), { rel: 'icon', href: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%23101a1d'/%3E%3Cpath d='M8 22l5-12 4 8 3-5 4 9z' fill='%2375d8c0'/%3E%3C/svg%3E" }));

/* Clavier AZERTY : la lettre M est sur la position physique "Semicolon" (code KeyM = la touche virgule). Les jeux lisent event.code,
   on relaie donc la lettre m comme KeyM et on ignore la touche virgule qui porte ce code. */
(function () {
  const skip = (e) => !e.isTrusted || e.ctrlKey || e.altKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName) || (e.target && e.target.isContentEditable);
  const fix = (e) => {
    if (skip(e)) return;
    const isM = e.key && e.key.toLowerCase() === 'm';
    if (isM && e.code !== 'KeyM') {
      e.stopImmediatePropagation(); e.preventDefault();
      (e.target || window).dispatchEvent(new KeyboardEvent(e.type, { key: e.key, code: 'KeyM', repeat: e.repeat, shiftKey: e.shiftKey, bubbles: true, cancelable: true }));
    } else if (!isM && e.code === 'KeyM') { e.stopImmediatePropagation(); }
  };
  addEventListener('keydown', fix, true); addEventListener('keyup', fix, true);
})();

(function () {
  'use strict';

  const CATEGORIES = {
    outils:  { label: 'Outils',        icon: '🛠️' },
    dev:     { label: 'Développement', icon: '💻' },
    loisirs: { label: 'Loisirs',       icon: '🎮' },
    educ:    { label: 'Éducation',     icon: '📚' },
  };

  // Chemins relatifs à la racine du site
  const PROJECTS = [
    { cat: 'outils',  path: 'outils/agenda/',               name: 'Agenda Semaine A/B',     desc: 'Planning interactif semaines alternées' },
    { cat: 'outils',  path: 'outils/pc-builder/',           name: 'PC Builder Pro',         desc: 'Configurateur avec profils, budget & benchmarks' },
    { cat: 'outils',  path: 'outils/conjugator/',           name: 'Conjugator',             desc: 'Analyseur de formes verbales françaises' },
    { cat: 'outils',  path: 'outils/generateur-cv/',        name: 'Générateur de CV',       desc: 'Formulaire live – export PDF' },
    { cat: 'outils',  path: 'outils/unit-converter/',       name: 'Unit Converter',         desc: "Convertisseur universel d'unités" },
    { cat: 'outils',  path: 'outils/lieux-proches/',        name: 'Lieux Proches',          desc: 'Découverte de lieux avec carte & favoris' },
    { cat: 'outils',  path: 'outils/game-tools-lab/',       name: 'Game Tools Lab',         desc: 'Suite multi-outils gaming' },
    { cat: 'outils',  path: 'outils/css-animator/',         name: 'CSS Animator',           desc: 'Éditeur visuel de @keyframes' },
    { cat: 'outils',  path: 'outils/habit-tracker/',        name: 'Habit Tracker',          desc: "Suivi d'habitudes, streaks & graphiques" },
    { cat: 'dev',     path: 'developpement/portfolio/',     name: 'Portfolio',              desc: 'Portfolio interactif 2D / 3D' },
    { cat: 'dev',     path: 'developpement/api-dashboard/', name: 'API Dashboard',          desc: 'Météo, crypto, NASA, ISS en temps réel' },
    { cat: 'educ',    path: 'education/tableau-periodique/',name: 'Tableau Périodique',     desc: '118 éléments interactifs' },
    { cat: 'educ',    path: 'education/revision/',          name: 'Révision Lycée',         desc: 'Fiches, quiz & flashcards' },
    { cat: 'outils',  path: 'outils/tier-list/',      name: 'Tier List Maker',        desc: 'Classement drag-and-drop' },
    { cat: 'outils',  path: 'outils/banc-essai-moteur/',   name: "Banc d'essai moteur",          desc: "Banc d'essai moteur, boîte et pédales" },
    { cat: 'loisirs', path: 'loisirs/face-b/', mini: true, name: 'Face B',             desc: 'Drift sur une route de montagne' },
    { cat: 'loisirs', path: 'loisirs/deux-minutes/', mini: true,      name: 'Deux Minutes',             desc: 'Drift sur une grande plateforme 3D : combos, frôlements, 2 minutes' },
    { cat: 'loisirs', path: 'loisirs/terminus/', mini: true, name: 'Terminus', desc: 'Simulateur de bus urbain : 5 bus, ville, lignes, horaires, économie et météo' },
    { cat: 'loisirs', path: 'loisirs/front-de-taille/', mini: true, name: 'Front de Taille', desc: 'Carrière : tir de mine, pelle, chargeuse, tombereau, bouteur, concasseur et camions clients' },
    { cat: 'loisirs', path: 'loisirs/piste-36/', mini: true,name: 'Piste 36',      desc: 'F-35B et PV-40 à aile basculante, vol libre' },
    { cat: 'loisirs', path: 'loisirs/route-des-cols/', mini: true, name: 'Route des Cols',        desc: 'Moto sur route de col' },
    { cat: 'loisirs', path: 'loisirs/apesanteur/', mini: true, name: 'Apesanteur',  desc: 'Roadster 3D : murs, plafonds, vol, boost et tonneaux en ville' },
    { cat: 'loisirs', path: 'loisirs/cap-libre/', mini: true, name: 'Cap Libre',  desc: 'Île 3D : 11 véhicules à choisir avec la roue (Tab)' },
    { cat: 'loisirs', path: 'loisirs/versant/', mini: true, name: 'Versant', desc: 'Snowboard, ski et wingsuit en monde ouvert de montagne' },
    { cat: 'loisirs', path: 'loisirs/creneau/', mini: true, name: 'Créneau', desc: '20 niveaux de stationnement serré, avec PNJ : ville, campagne, forêt et montagne' },
    { cat: 'loisirs', path: 'loisirs/crepuscule/', mini: true, name: 'Crépuscule', desc: 'Tir de précision au crépuscule : un bureau, un tableau de contrats, trois îles et une ville' },
    { cat: 'loisirs', path: 'loisirs/secteur-7/', mini: true, name: 'Secteur 7', desc: 'FPS d’entraînement : stand de tir, match et vagues de robots, parcours avec courses murales' },
    { cat: 'loisirs', path: 'loisirs/heros-new-york/', mini: true, name: 'Nuit Haute', desc: 'Super-héros dans une grande ville : balancement, vol, hypervitesse, Batmobile, événements' },
    { cat: 'loisirs', path: 'loisirs/nuit-blanche/', mini: true, name: 'Nuit Blanche', desc: 'Déneige un quartier de montagne la nuit : pelle, fraise et quad' },
    { cat: 'loisirs', path: 'loisirs/dernier-colis/', mini: true,         name: 'Dernier Colis',                desc: 'Trottinette, livraisons et quêtes' },
    { cat: 'loisirs', path: 'loisirs/beton-brut/', mini: true, name: 'Béton Brut', desc: 'Skatepark 3D : whips, barspins, flips et grinds' },
    { cat: 'loisirs', path: 'loisirs/ligne-de-pente/', mini: true, name: 'Ligne de Pente', desc: 'VTT de descente freestyle : pistes par graine, tricks, biomes, boutique' },
    { cat: 'loisirs', path: 'loisirs/ornieres/', mini: true, name: 'Ornières', desc: 'Rallye avec copilote : spéciales par graine, surfaces, météo, dégâts, championnat' },
    { cat: 'loisirs', path: 'loisirs/grandes-lignes/', mini: true, menu: '#setup, #modal', name: 'Grandes Lignes',      desc: 'Conduite ferroviaire : signalisation, gares et procédures' },
    { cat: 'loisirs', path: 'loisirs/premier-depart/', mini: true, name: 'Premier Départ', desc: 'Sapeur-pompier : alerte 18, FPT, lance et ARI dans une maison en feu' },
    { cat: 'loisirs', path: 'loisirs/signal-faible/', mini: true, name: 'Signal Faible',  desc: 'Drone FPV acro : tunnels, bando, course et suivi de voitures en drift' },
    { cat: 'loisirs', path: 'loisirs/point-de-corde/', mini: true,           name: 'Point de Corde',                desc: 'Simulation de F1 : 8 circuits, 19 bots, météo, stands, radio' },
    { cat: 'loisirs', path: 'loisirs/genou-a-terre/', mini: true,           name: 'Genou à Terre',                desc: 'Grand Prix moto : 8 circuits, 21 bots, inclinaison réaliste, stands, météo' },
    { cat: 'loisirs', path: 'loisirs/duel-party/', mini: true, name: 'Tête-à-tête', desc: '13 mini-duels à deux sur le même clavier (ZQSD contre flèches)' },
    { cat: 'outils',  path: 'outils/tempsavantGTAVI/', name: 'Temps avant GTA VI',     desc: "Compte à rebours jusqu'à la sortie de GTA VI" },
    { cat: 'outils',  path: 'outils/sport-live/',    name: 'Sport Live',            desc: 'Scores en direct, compos, stats et simulation 3D' },
    { cat: 'outils',  path: 'outils/music-player/',   name: 'Music Player',           desc: 'Lecteur audio & playlists' },
    { cat: 'outils',  path: 'outils/pokedex/',             name: 'Pokédex Complet',        desc: '1025 Pokémon' },
  ];

  const RECENT_KEY = 'mesprojets:recent';

  const script = document.currentScript;
  // Copie autonome (dépôt GitHub d'un seul projet) : data-project indique le projet,
  // et la navigation renvoie vers le site complet en ligne.
  const standalone = script && script.dataset.project;
  const root = standalone ? new URL('https://yoannservices.github.io/')
    : script ? new URL('../', script.src) : new URL('../../', location.href);
  const here = location.href.split(/[?#]/)[0];
  const rel = standalone ? script.dataset.project
    : decodeURIComponent(here.startsWith(root.href) ? here.slice(root.href.length) : '');
  const current = PROJECTS.find(p => rel.startsWith(p.path));

  // Jeux plein écran : bouton compact au lieu de la barre (appliqué tout de suite)
  if (current && current.mini) document.documentElement.classList.add('ui-mini');
  if (current) document.documentElement.dataset.cat = current.cat;

  // Jeux sans pause native (pause: 'freeze') : le bouton pause fige requestAnimationFrame
  let frozen = false;
  const heldFrames = [];
  const rawRaf = window.requestAnimationFrame.bind(window);
  if (current && current.pause === 'freeze') {
    window.requestAnimationFrame = cb => rawRaf(t => (frozen ? heldFrames.push(cb) : cb(t)));
  }

  // chaque projet (jeu, outil, développement, éducation) a son dépôt GitHub Pages, nommé comme son dossier ; en local, chemins du dossier web
  const online = standalone || /github\.io$/.test(location.hostname);
  const NO_REPO = ['pieces-detachees-tel']; // projets gardés en local
  function url(p) {
    if (online && !NO_REPO.includes(p.path.split('/')[1])) return `https://yoannservices.github.io/${p.path.split('/')[1]}/`;
    return new URL(p.path.endsWith('.html') ? p.path : p.path + 'index.html', root).href;
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // ── Projets récents (partagés avec le hub) ──
  if (current) {
    try {
      const list = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]').filter(x => x !== current.path);
      list.unshift(current.path);
      localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 6)));
    } catch (e) { /* stockage indisponible : on ignore */ }
  }

  function buildBar() {
    // Le hub a sa propre en-tête : pas de barre
    if (document.documentElement.classList.contains('ui-hub') || document.querySelector('.ui-bar')) return;
    const cat = current ? current.cat : document.documentElement.dataset.cat;
    if (cat && !document.documentElement.dataset.cat) document.documentElement.dataset.cat = cat;
    const catInfo = CATEGORIES[cat];

    const siblings = current ? PROJECTS.filter(p => p.cat === current.cat) : [];
    const idx = siblings.indexOf(current);
    const prev = idx >= 0 ? siblings[(idx - 1 + siblings.length) % siblings.length] : null;
    const next = idx >= 0 ? siblings[(idx + 1) % siblings.length] : null;

    const arrow = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;

    const bar = document.createElement('nav');
    bar.className = 'ui-bar';
    bar.setAttribute('aria-label', 'Navigation Mes Projets');
    bar.innerHTML = `
      <a class="ui-home" href="${root.href}index.html" title="Retour à Mes Projets">
        <span class="ui-logo" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
        <span class="ui-home-label">Mes Projets</span>
      </a>
      <div class="ui-crumbs">
        ${catInfo ? `<span class="ui-sep">/</span>
        <a class="ui-cat" href="${root.href}index.html#${cat}" title="${esc(catInfo.label)}"><span class="ui-dot"></span><span class="ui-cat-label">${esc(catInfo.label)}</span></a>` : ''}
        ${current ? `<span class="ui-sep">/</span><span class="ui-current">${esc(current.name)}</span>` : ''}
      </div>
      <div class="ui-actions">
        ${prev && siblings.length > 1 ? `<a class="ui-btn" href="${url(prev)}" title="Précédent : ${esc(prev.name)}" aria-label="Projet précédent">${arrow('M15 18l-6-6 6-6')}</a>
        <a class="ui-btn" href="${url(next)}" title="Suivant : ${esc(next.name)}" aria-label="Projet suivant">${arrow('M9 18l6-6-6-6')}</a>` : ''}
        <button class="ui-btn" type="button" aria-expanded="false" aria-haspopup="true" title="Tous les projets (Ctrl+K)">
          ${arrow('M4 6h16M4 12h16M4 18h10')}<span class="ui-btn-label">Projets</span><span class="ui-kbd">Ctrl K</span>
        </button>
      </div>
      <div class="ui-menu" hidden>
        <input type="search" placeholder="Aller à un projet…" aria-label="Rechercher un projet" />
        <div class="ui-menu-list"></div>
      </div>`;
    document.body.prepend(bar);

    const toggle = bar.querySelector('button.ui-btn');
    const menu = bar.querySelector('.ui-menu');
    const input = menu.querySelector('input');
    const listEl = menu.querySelector('.ui-menu-list');
    let focusIdx = 0;

    function render(q) {
      q = (q || '').toLowerCase().trim();
      const match = p => !q || (p.name + ' ' + p.desc + ' ' + CATEGORIES[p.cat].label).toLowerCase().includes(q);
      let html = '';
      Object.keys(CATEGORIES).forEach(c => {
        const items = PROJECTS.filter(p => p.cat === c && match(p));
        if (!items.length) return;
        html += `<div class="ui-menu-group"><span class="ui-dot" style="background:var(--cat-${c})"></span>${esc(CATEGORIES[c].label)}</div>`;
        html += items.map(p => `
          <a class="ui-menu-item${p === current ? ' is-current' : ''}" href="${url(p)}">
            <span class="ui-dot" style="background:var(--cat-${p.cat})"></span>
            <div><strong>${esc(p.name)}</strong><span>${esc(p.desc)}</span></div>
          </a>`).join('');
      });
      listEl.innerHTML = html || '<div class="ui-menu-empty">Aucun projet trouvé</div>';
      focusIdx = 0;
      highlight();
    }
    function items() { return [...listEl.querySelectorAll('.ui-menu-item')]; }
    function highlight() {
      items().forEach((el, i) => el.classList.toggle('is-focus', i === focusIdx));
    }
    function open(state) {
      menu.hidden = !state;
      toggle.setAttribute('aria-expanded', String(state));
      if (state) { input.value = ''; render(''); input.focus(); }
    }

    toggle.addEventListener('click', () => open(menu.hidden));
    input.addEventListener('input', () => render(input.value));
    // Les jeux écoutent le clavier : la saisie dans le menu ne doit pas les piloter
    ['keydown', 'keyup', 'keypress'].forEach(t => input.addEventListener(t, e => e.stopPropagation()));
    input.addEventListener('keydown', e => {
      const all = items();
      if (e.key === 'ArrowDown') { e.preventDefault(); focusIdx = Math.min(focusIdx + 1, all.length - 1); highlight(); all[focusIdx] && all[focusIdx].scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); focusIdx = Math.max(focusIdx - 1, 0); highlight(); all[focusIdx] && all[focusIdx].scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'Enter' && all[focusIdx]) { location.href = all[focusIdx].href; }
      else if (e.key === 'Escape') { e.preventDefault(); open(false); toggle.focus(); } // le document ne la reçoit pas
    });
    document.addEventListener('click', e => { if (!menu.hidden && !bar.contains(e.target)) open(false); });
    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (bar.getClientRects().length) open(menu.hidden); }
      else if (e.key === 'Escape' && !menu.hidden) { open(false); toggle.focus(); }
    });

    // Jeux plein écran : la barre n'apparaît que dans un menu (pause, départ), jamais en jeu.
    // PROJECTS : menu = sélecteur des menus du jeu (exclusif), pour un jeu dont le HUD ressemble à un menu ;
    // sinon on devine : carte du kit (.hk-card/.hk-foot/.hk-scrim), bouton « Reprendre », menu déclaré pour hud-kit.js (data-hk-menu),
    // ou panneau fixe plein écran à 2 boutons ou plus. Un jeu en canvas peut fournir window.__menuOpen().
    if (current && current.mini) {
      const shown = e => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).opacity !== '0';
      const any = (sel, f = shown) => !!sel && [...document.querySelectorAll(sel)].some(f);
      const panel = e => {
        if (e.closest('.ui-bar') || e.tagName === 'CANVAS' || !shown(e)) return false;
        const cs = getComputedStyle(e), r = e.getBoundingClientRect();
        return /fixed|absolute/.test(cs.position) && cs.pointerEvents !== 'none' && r.width * r.height >= .2 * innerWidth * innerHeight
          && [...e.querySelectorAll('button,a[href],[role=button],input,select')].filter(shown).length >= 2; // le HUD n'a qu'un bouton pause
      };
      const guess = () => any('.hk-card,.hk-foot,.hk-scrim')
        || any('button', b => /^\s*(▶\s*)?Reprendre/i.test(b.textContent) && shown(b))
        || any(document.documentElement.dataset.hkMenu || ((document.querySelector('script[data-menu]') || {}).dataset || {}).menu)
        || any('body > *, body > * > *', panel);
      const menuOpen = () => !!(window.__menuOpen && window.__menuOpen()) || (current.menu ? any(current.menu) : guess());
      document.head.append(Object.assign(document.createElement('style'), { textContent: 'html.ui-mini:not(.ui-menu-open) .ui-bar{display:none!important}' }));
      setInterval(() => {
        const on = menuOpen();
        document.documentElement.classList.toggle('ui-menu-open', on);
        if (!on) open(false);
      }, 250);
    }
  }

  // Jeux sans pause native (pause: 'freeze') : le bouton pause d'assets/hud-kit.js appelle __pauseGame, qui fige requestAnimationFrame
  if (current && current.pause === 'freeze') {
    window.__pauseGame = () => {
      frozen = !frozen;
      if (!frozen) heldFrames.splice(0).forEach(rawRaf);
    };
  }

  if (document.body) buildBar();
  else document.addEventListener('DOMContentLoaded', buildBar);

  window.MesProjets = { projects: PROJECTS, categories: CATEGORIES, root: root.href, recentKey: RECENT_KEY };
})();
