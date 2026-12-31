/**
 * js/app.js
 * Orchestrateur principal de l'application (vue carte <-> vue quiz <-> diagnostic).
 */

import { generateIle1Question } from './ile1_generators.js';
import { generateIle3Question } from './ile3_generators.js';
import { generateIle5Question } from './ile5_generators.js';
import { generateIle4Question } from './ile4_generators.js';
import {
  getLevelRules,
  loadState,
  saveState,
  resetState,
  refreshUnlocks,
  applyAnswerToNode,
  setStateContext
} from './core/state.js';
import { renderNumberLine } from './ui/droite_svg.js';
import {
  getOrCreateProfile,
  syncNodeToSupabase,
  loadProgressFromSupabase,
  logHistoryToSupabase
} from './storage/supabase_sync.js';

const ISLANDS = [
  {
    key: 'ile1',
    label: 'Île 1 : Numérique',
    titlePrefix: 'Île 1',
    jsonPath: './data/ile1_numerique.json',
    generate: generateIle1Question,
    mapImage: './assets/ile1_map.webp',
    nodePositions: {
      // Rangée 1 (haut)
      num_1a:         { left: '19%', top: '16%', width: '19%', height: '24%' }, // Cabane en bois
      num_1b:         { left: '50%', top: '15%', width: '19%', height: '24%' }, // Atelier plage
      num_droite_1:   { left: '74%', top: '17%', width: '19%', height: '20%' }, // Petit ponton & barque

      // Rangée 2 (milieu-haut)
      num_1c:         { left: '28%', top: '38%', width: '19%', height: '22%' }, // Pont sur la lagune
      num_1e:         { left: '53%', top: '36%', width: '17%', height: '22%' }, // Stand de marché
      num_droite_2:   { left: '77%', top: '34%', width: '19%', height: '22%' }, // Belvédère & longue-vue

      // Rangée 3 (centre)
      num_1d:         { left: '21%', top: '57%', width: '18%', height: '20%' }, // Rose des vents
      num_2:          { left: '50%', top: '58%', width: '19%', height: '20%' }, // Feu de camp
      num_4:          { left: '82%', top: '55%', width: '17%', height: '26%' }, // Arche tiki & torches

      // Rangée 4 (milieu-bas)
      num_3:          { left: '30%', top: '72%', width: '16%', height: '26%' }, // Phare sur rochers
      num_droite_dec: { left: '73%', top: '76%', width: '21%', height: '24%' }, // Ponton à bouées

      // Rangée 5 (Boss, bas centre)
      num_5:          { left: '50%', top: '87%', width: '22%', height: '24%' }  // Temple d'or & coffre
    }
  },
  {
    key: 'ile3',
    label: 'Île 3 : Puissances',
    titlePrefix: 'Île 3',
    jsonPath: './data/ile3_puissances.json',
    generate: generateIle3Question,
    mapImage: './assets/ile3_map.webp',
    nodePositions: {
      // Rangée 1 (haut)
      puis_10_pos:      { left: '24%', top: '16%', width: '16%', height: '24%' }, // Cristaux lumineux (haut gauche)
      puis_inv:         { left: '49%', top: '18%', width: '15%', height: '24%' }, // Tour inversée dans le volcan
      puis_signe:       { left: '78%', top: '16%', width: '18%', height: '24%' }, // Cercle de menhirs / runes (haut droite)

      // Rangée 2 (milieu-haut)
      puis_10_neg:      { left: '34%', top: '36%', width: '16%', height: '22%' }, // Usine / distillerie
      puis_10_mult:     { left: '58%', top: '34%', width: '16%', height: '22%' }, // Forge volcanique
      puis_regles_mult: { left: '82%', top: '39%', width: '17%', height: '22%' }, // Générateur à anneaux d'énergie

      // Rangée 3 (centre)
      puis_sci_vers:    { left: '19%', top: '51%', width: '15%', height: '22%' }, // Observatoire (télescope)
      puis_sci_depuis:  { left: '50%', top: '56%', width: '16%', height: '22%' }, // Obélisque central
      puis_regles_div:  { left: '68%', top: '61%', width: '15%', height: '20%' }, // Barrage / roues à lave

      // Rangée 4 (milieu-bas)
      puis_prod_quot:   { left: '25%', top: '76%', width: '17%', height: '24%' }, // Temple à dômes dorés
      puis_prefixes:    { left: '80%', top: '74%', width: '16%', height: '24%' }, // Station radio & parabole

      // Rangée 5 (Boss, bas centre)
      puis_boss:        { left: '50%', top: '87%', width: '24%', height: '24%' }  // Volcan-forteresse (Boss)
    }
  },
  {
    key: 'ile4',
    label: 'Île 4 : Proportions & Évolutions',
    titlePrefix: 'Île 4',
    jsonPath: './data/ile4_proportions.json',
    generate: generateIle4Question,
    mapImage: './assets/ile4_map.webp',
    nodePositions: {
      // Rangée 1 (Bases : nord-ouest → nord)
      p4_quatrieme:  { left: '24%', top: '27%', width: '16%', height: '20%' }, // Quai aux caisses et tonneaux
      p4_prop_calc:  { left: '40%', top: '23%', width: '15%', height: '20%' }, // Abri de la balance dorée
      p4_pct_mental: { left: '52%', top: '16%', width: '16%', height: '18%' }, // Étals du marché

      // Rangée 2 (Liens : nord-est → est)
      p4_pct_conv:   { left: '65%', top: '27%', width: '15%', height: '20%' }, // Bureau des douanes & fanions
      p4_cm_base:    { left: '78%', top: '31%', width: '16%', height: '24%' }, // Grue pivotante
      p4_prop_prop:  { left: '86%', top: '49%', width: '16%', height: '22%' }, // Cour d'entrepôt & amphores

      // Rangée 3 (Évolutions : sud-est → sud-ouest)
      p4_evol_appl:  { left: '72%', top: '66%', width: '16%', height: '22%' }, // Dépôt en briques à cloche
      p4_taux_calc:  { left: '58%', top: '75%', width: '14%', height: '24%' }, // Tour de vigie & longues-vues
      p4_val_init:   { left: '43%', top: '77%', width: '15%', height: '19%' }, // Voûte marchande

      // Rangée 4 (Synthèse : ouest-sud → pointe ouest)
      p4_evol_succ:  { left: '29%', top: '69%', width: '17%', height: '23%' }, // Portique de chantier naval
      p4_evol_rec:   { left: '22%', top: '50%', width: '16%', height: '20%' }, // Place de la boussole

      // Rangée 5 (Boss, centre)
      p4_boss:       { left: '50%', top: '46%', width: '21%', height: '26%' }  // Grand Comptoir Maritime
    }
  },
  {
    key: 'ile5',
    label: 'Île 5 : Calcul littéral',
    titlePrefix: 'Île 5',
    jsonPath: './data/ile5_litteral.json',
    generate: generateIle5Question,
    mapImage: './assets/ile5_map.webp',
    nodePositions: {
      // Rangée 1 (haut)
      lit_conv:        { left: '20%', top: '16%', width: '16%', height: '24%' }, // Cabane en pierre (haut gauche)
      lit_subst:       { left: '50%', top: '14%', width: '15%', height: '24%' }, // Stèle x / y (haut centre)
      lit_reduire_add: { left: '75%', top: '16%', width: '15%', height: '22%' }, // Arche & banc en pierre (haut droite)

      // Rangée 2 (milieu-haut)
      lit_reduire_prod: { left: '31%', top: '36%', width: '16%', height: '22%' }, // Atelier tailleur de pierre
      lit_paren:        { left: '50%', top: '32%', width: '15%', height: '18%' }, // Pont en pierre sur la rivière
      lit_dist_simple:  { left: '79%', top: '36%', width: '16%', height: '22%' }, // Petit temple à colonnes

      // Rangée 3 (centre)
      lit_dist_double: { left: '19%', top: '53%', width: '15%', height: '24%' }, // Balance en bronze
      lit_fact_comm:   { left: '49%', top: '52%', width: '17%', height: '22%' }, // Place circulaire à colonnes
      lit_id_rem_dev:  { left: '80%', top: '56%', width: '16%', height: '22%' }, // Socle en marbre & compas

      // Rangée 4 (milieu-bas)
      lit_id_rem_fact: { left: '34%', top: '71%', width: '15%', height: '22%' }, // Double arche en pierre
      lit_expr_progr:  { left: '74%', top: '72%', width: '16%', height: '20%' }, // Petit amphithéâtre

      // Rangée 5 (Boss, bas centre)
      lit_boss:        { left: '52%', top: '83%', width: '24%', height: '30%' }  // Tour d'observatoire & lunette (Boss)
    }
  }
];

let currentIslandMeta = ISLANDS[0];

const STATUS_LABELS = ['Verrouillé', 'À travailler', 'En cours', 'Maîtrisé', 'Expert'];

// Tuiles exemptées du flou (non faisables directement à la calculatrice)
const NO_BLUR_SKILLS = new Set(['num_droite_1', 'num_droite_dec', 'num_droite_2', 'num_1d', 'num_5']);
const EXPERT_TIMER_MS = 8000;
const BLUR_DELAY_MS = 4000;
const LIGHTNING_MS = 6000;

let islandConfig = null;
let state = null;
let studentProfile = null; // { id, code_eleve, classe } si connecté via Supabase
let activeNodeId = null;
let currentQuestion = null;
let diagnosticQueue = [];
let isDiagnosticMode = false;
let nextTimer = null;

// --- GESTION DE L'IDENTIFIANT ANONYME ---

const STORAGE_PROFILE_KEY = 'auto_student_profile_v1';

const NIVEAUX_IDENTIFIANT = {
  '2nde': { label: 'Seconde', prefix: '2D', classeDefaut: '2nde' },
  '1ere-spe': { label: 'Première spécialité maths', prefix: '1SP1', classeDefaut: '1re Spé' },
  '1ere-generale': { label: 'Première générale', prefix: '1GEN', classeDefaut: '1re Générale' },
  '1ere-techno': { label: 'Première technologique', prefix: '1ST1', classeDefaut: '1re Techno' }
};

function normaliserCode(raw) {
  return String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '');
}

function genererCodeAleatoire(niveauKey) {
  const niv = NIVEAUX_IDENTIFIANT[niveauKey] || NIVEAUX_IDENTIFIANT['2nde'];
  const nombre = Math.floor(100 + Math.random() * 900);
  return `${niv.prefix}-${nombre}`;
}

function deduireClasseDepuisCode(code) {
  if (!code) return null;
  if (code.startsWith('2D-')) return '2nde';
  if (code.startsWith('1SP1-') || code.startsWith('1SP-')) return '1re Spé';
  if (code.startsWith('1GEN-') || code.startsWith('1G-')) return '1re Générale';
  if (code.startsWith('1ST1-') || code.startsWith('1ST-')) return '1re Techno';
  return null;
}

function ouvrirModaleIdentifiant(classeInitiale = null, codeActuel = '', allowCancel = false) {
  return new Promise((resolve) => {
    const existing = document.getElementById('student-id-modal');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'student-id-modal';
    overlay.style.cssText = [
      'position:fixed', 'inset:0', 'z-index:9999',
      'display:flex', 'align-items:center', 'justify-content:center',
      'background:rgba(15,23,42,0.65)', 'padding:16px'
    ].join(';');

    overlay.innerHTML = `
      <div style="background:#fff;color:#0f172a;max-width:440px;width:100%;border-radius:14px;padding:22px;box-shadow:0 20px 40px rgba(0,0,0,0.25);">
        <h2 style="margin:0 0 8px;font-size:1.15rem;">Ton identifiant anonyme</h2>
        <p style="margin:0 0 14px;font-size:0.9rem;color:#475569;line-height:1.45;">
          Si tu as déjà un code (Portail Maths ou session précédente), saisis-le ci-dessous. Sinon, indique ton niveau pour générer un code anonyme.
        </p>

        <label for="modal-niveau" style="display:block;font-weight:600;font-size:0.86rem;margin-bottom:6px;">
          Niveau
        </label>
        <select id="modal-niveau" style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.95rem;margin-bottom:14px;background:#fff;">
          <option value="2nde">Seconde (2D-...)</option>
          <option value="1ere-spe">Première spécialité maths (1SP1-...)</option>
          <option value="1ere-generale">Première générale (1GEN-...)</option>
          <option value="1ere-techno">Première technologique (1ST1-...)</option>
        </select>

        <label for="modal-code" style="display:block;font-weight:600;font-size:0.86rem;margin-bottom:6px;">
          Identifiant
        </label>
        <div style="display:flex;gap:8px;margin-bottom:18px;">
          <input id="modal-code" type="text" placeholder="Ex. 2D-418 ou 1SP1-102" autocomplete="off"
            style="flex:1;padding:10px 12px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.95rem;text-transform:uppercase;" />
          <button id="modal-regen" type="button" class="btn-secondary">Générer</button>
        </div>

        <div style="display:flex;gap:8px;justify-content:flex-end;">
          ${allowCancel ? '<button id="modal-cancel" type="button" class="btn-secondary">Annuler</button>' : ''}
          <button id="modal-submit" type="button" class="btn-primary" style="flex:1;">Valider</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const selNiveau = overlay.querySelector('#modal-niveau');
    const inpCode = overlay.querySelector('#modal-code');
    const btnRegen = overlay.querySelector('#modal-regen');
    const btnSubmit = overlay.querySelector('#modal-submit');
    const btnCancel = overlay.querySelector('#modal-cancel');

    const remplirCodeAuto = () => {
      inpCode.value = genererCodeAleatoire(selNiveau.value);
    };

    if (codeActuel) {
      inpCode.value = codeActuel;
      if (codeActuel.startsWith('1SP1-') || codeActuel.startsWith('1SP-')) selNiveau.value = '1ere-spe';
      else if (codeActuel.startsWith('1GEN-') || codeActuel.startsWith('1G-')) selNiveau.value = '1ere-generale';
      else if (codeActuel.startsWith('1ST1-') || codeActuel.startsWith('1ST-')) selNiveau.value = '1ere-techno';
      else selNiveau.value = '2nde';
    } else {
      remplirCodeAuto();
    }

    selNiveau.addEventListener('change', remplirCodeAuto);
    btnRegen.addEventListener('click', remplirCodeAuto);

    const valider = () => {
      const nivInfo = NIVEAUX_IDENTIFIANT[selNiveau.value] || NIVEAUX_IDENTIFIANT['2nde'];
      const cleaned = normaliserCode(inpCode.value) || genererCodeAleatoire(selNiveau.value);
      const classeResolue = classeInitiale || deduireClasseDepuisCode(cleaned) || nivInfo.classeDefaut;
      overlay.remove();
      resolve({ code_eleve: cleaned, classe: classeResolue });
    };

    btnSubmit.addEventListener('click', valider);
    inpCode.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        valider();
      }
    });

    if (btnCancel) {
      btnCancel.addEventListener('click', () => {
        overlay.remove();
        resolve(null);
      });
    }
  });
}

async function initStudentSession(forcePrompt = false) {
  const params = new URLSearchParams(window.location.search);
  const urlCode = params.get('code');
  const urlClasse = params.get('classe');

  let code = !forcePrompt && urlCode ? normaliserCode(urlCode) : null;
  let classe = !forcePrompt && urlClasse ? urlClasse.trim() : null;

  if (!code && !forcePrompt) {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_PROFILE_KEY) || 'null');
      if (saved?.code_eleve) {
        code = normaliserCode(saved.code_eleve);
        classe = classe || saved.classe || null;
      }
    } catch {
      // Ignore si localStorage est corrompu
    }
  }

  if (!code || forcePrompt) {
    const choix = await ouvrirModaleIdentifiant(
      classe,
      forcePrompt ? studentProfile?.code_eleve || '' : '',
      forcePrompt
    );
    if (!choix) return studentProfile;

    code = choix.code_eleve;
    classe = choix.classe;

    // Si l'utilisateur change de code manuellement, on retire ?code= de l'URL pour éviter de revenir à l'ancien au rechargement
    if (forcePrompt && urlCode) {
      const url = new URL(window.location.href);
      url.searchParams.delete('code');
      url.searchParams.delete('classe');
      window.history.replaceState({}, '', url);
    }
  }

  const profile = (await getOrCreateProfile(code, classe)) || {
    id: null,
    code_eleve: code,
    classe: classe || deduireClasseDepuisCode(code) || null
  };

  studentProfile = profile;
  setStateContext(profile.code_eleve, islandConfig?.id || currentIslandMeta?.key || 'ile1');
  localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(profile));
  updateStudentBadge(profile);
  return profile;
}

function updateStudentBadge(profile) {
  const headerLeft = document.querySelector('header > div') || document.getElementById('island-title')?.parentElement;
  if (!headerLeft || !profile?.code_eleve) return;

  let wrap = document.getElementById('student-code-wrap');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.id = 'student-code-wrap';
    wrap.style.cssText = 'display:flex;align-items:center;gap:0.5rem;margin-top:0.25rem;flex-wrap:wrap;';

    const badge = document.createElement('span');
    badge.id = 'student-code-badge';
    badge.style.cssText = 'font-size:0.82rem;font-weight:600;color:#0f766e;';

    const changeBtn = document.createElement('button');
    changeBtn.type = 'button';
    changeBtn.id = 'btn-change-code';
    changeBtn.textContent = 'Changer de code';
    changeBtn.style.cssText =
      'font-size:0.75rem;padding:0.15rem 0.5rem;border-radius:6px;border:1px solid #cbd5e1;background:#f8fafc;color:#334155;cursor:pointer;';

    changeBtn.addEventListener('click', async () => {
      const prevCode = studentProfile?.code_eleve || null;
      await initStudentSession(true);
      if (!studentProfile?.code_eleve || studentProfile.code_eleve === prevCode) return;

      setStateContext(studentProfile.code_eleve, islandConfig?.id || currentIslandMeta?.key || 'ile1');
      if (document.body.dataset.island === 'archipelago') {
        await updateArchipelagoProgress();
      } else if (islandConfig) {
        state = loadState(islandConfig);
        refreshUnlocks(state, islandConfig);
        if (studentProfile?.id) {
          await restoreRemoteProgress();
        }
        showMap();
      }
    });

    wrap.appendChild(badge);
    wrap.appendChild(changeBtn);
    headerLeft.appendChild(wrap);
  }

  const badge = document.getElementById('student-code-badge');
  const cls = profile.classe ? ` (${profile.classe})` : '';
  badge.textContent = `Connecté : ${profile.code_eleve}${cls}`;
}

// --- NAVIGATION SUR LES ÎLES ---

function initArchipelago() {
  // Clic sur une île active
  document.querySelectorAll('.island-hotspot:not(:disabled)').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.island;
      if (key) loadIsland(key);
    });
  });

  // Flèches de défilement horizontal
  const viewport = document.getElementById('archipelago-viewport');
  document.getElementById('btn-scroll-left')?.addEventListener('click', () => {
    viewport?.scrollBy({ left: -450, behavior: 'smooth' });
  });
  document.getElementById('btn-scroll-right')?.addEventListener('click', () => {
    viewport?.scrollBy({ left: 450, behavior: 'smooth' });
  });

  // Bouton retour vers l'archipel
  document.getElementById('btn-archipelago')?.addEventListener('click', showArchipelago);
}

function showArchipelago() {
  clearTimeout(nextTimer);
  stopExpertTimers();
  isDiagnosticMode = false;

  const url = new URL(window.location.href);
  url.searchParams.delete('island');
  window.history.replaceState({}, '', url);
  document.getElementById('btn-diagnostic')?.classList.add('hidden');
  document.getElementById('btn-reset')?.classList.add('hidden');
  document.getElementById('quiz-view')?.classList.add('hidden');
  document.getElementById('map-view')?.classList.add('hidden');
  document.getElementById('archipelago-view')?.classList.remove('hidden');
  document.getElementById('btn-archipelago')?.classList.add('hidden');
  document.body.dataset.island = 'archipelago';
  updateArchipelagoProgress();
}

async function updateArchipelagoProgress() {
  for (const isl of ISLANDS) {
    const btn = document.querySelector(`.island-hotspot[data-island="${isl.key}"]`);
    if (!btn || btn.disabled) continue;

    try {
      const res = await fetch(`${isl.jsonPath}?v=${Date.now()}`);
      if (!res.ok) continue;
      const cfg = await res.json();

      setStateContext(studentProfile?.code_eleve || 'ANONYME', cfg.id || isl.key);
      const localState = loadState(cfg);

      // Si l'élève est connecté à Supabase, on fusionne sa progression distante
      if (studentProfile?.id) {
        const remoteRows = await loadProgressFromSupabase(studentProfile.id, cfg.id || isl.key);
        if (remoteRows && remoteRows.length > 0) {
          for (const row of remoteRows) {
            const ns = localState.nodes[row.skill_id];
            if (!ns) continue;
            ns.status = Math.max(ns.status, row.status ?? 0);
            ns.subLevel = Math.max(ns.subLevel || 1, row.sub_level ?? 1);
          }
        }
      }

      const nodes = cfg.nodes || [];
      if (nodes.length === 0) continue;

      // Calcul : 100% si status >= 3 (Maîtrisé/Expert), sinon progression proportionnelle aux paliers
      let sumPct = 0;
      for (const node of nodes) {
        const ns = localState.nodes[node.id];
        if (!ns) continue;
        const maxLevel = Math.max(1, (node.levels || []).length);
        if (ns.status >= 3) {
          sumPct += 100;
        } else if (ns.subLevel > 1) {
          sumPct += Math.round(((ns.subLevel - 1) / maxLevel) * 100);
        }
      }
      const islandPct = Math.round(sumPct / nodes.length);

      let badge = btn.querySelector('.hotspot-progress');
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'hotspot-progress';
        btn.appendChild(badge);
      }
      badge.textContent = `${islandPct}%`;
      badge.classList.toggle('is-done', islandPct === 100);
    } catch {
      // On ignore silencieusement si le JSON d'une île échoue à charger
    }
  }
}

// Chrono & mode Flash (Expert)
let questionStartTime = 0;
let expertTimerInterval = null;
let blurTimeout = null;

function getCurrentIslandId() {
  return islandConfig?.id || currentIslandMeta?.key || 'ile1';
}

async function loadIsland(key) {
  const meta = ISLANDS.find((i) => i.key === key) || ISLANDS[0];

  document.body.dataset.island = meta.key;
  document.getElementById('archipelago-view')?.classList.add('hidden');
  document.getElementById('btn-archipelago')?.classList.remove('hidden');

  currentIslandMeta = meta;

  // Met à jour ?island=... dans l'URL tout en conservant ?code= et ?classe=
  const url = new URL(window.location.href);
  url.searchParams.set('island', meta.key);
  window.history.replaceState({}, '', url);

  const res = await fetch(`${meta.jsonPath}?v=${Date.now()}`);
  if (!res.ok) {
    throw new Error(`Impossible de charger ${meta.jsonPath} (HTTP ${res.status})`);
  }
  islandConfig = await res.json();

  // Met à jour les boutons du header
  const resetBtn = document.getElementById('btn-reset');
  if (resetBtn) {
    resetBtn.classList.remove('hidden');
    resetBtn.textContent = `Réinitialiser ${meta.titlePrefix}`;
  }

  const diagBtn = document.getElementById('btn-diagnostic');
  if (diagBtn) {
    if (islandConfig.diagnostic?.pivotNodeId) {
      diagBtn.classList.remove('hidden');
      diagBtn.textContent = `Test diagnostique — ${meta.titlePrefix}`;
    } else {
      diagBtn.classList.add('hidden');
    }
  }

  document.getElementById('island-title').textContent =
    `${meta.titlePrefix} : ${islandConfig.title}`;
  document.getElementById('island-desc').textContent = islandConfig.description;

  setStateContext(studentProfile?.code_eleve || 'ANONYME', islandConfig?.id || meta.key);
  state = loadState(islandConfig);
  refreshUnlocks(state, islandConfig);

  if (studentProfile?.id) {
    await restoreRemoteProgress();
  }

  showMap();
}

function stopExpertTimers() {
  clearInterval(expertTimerInterval);
  clearTimeout(blurTimeout);
  expertTimerInterval = null;
  blurTimeout = null;

  const qBox = document.getElementById('question-box');
  if (qBox) qBox.classList.remove('is-blurred');

  const wrap = document.getElementById('expert-timer-wrap');
  if (wrap) wrap.classList.add('hidden');
}

function startExpertTimers(nodeId) {
  stopExpertTimers();
  const wrap = document.getElementById('expert-timer-wrap');
  const fill = document.getElementById('expert-timer-fill');
  const label = document.getElementById('expert-timer-label');
  const qBox = document.getElementById('question-box');
  if (!wrap || !fill || !label) return;

  wrap.classList.remove('hidden');
  fill.style.width = '100%';
  fill.classList.remove('is-warning');
  label.textContent = '8 s';

  // Flou après 4 s uniquement si la tuile est sensible à la calculatrice
  if (!NO_BLUR_SKILLS.has(nodeId) && qBox) {
    blurTimeout = setTimeout(() => {
      qBox.classList.add('is-blurred');
    }, BLUR_DELAY_MS);
  }

  expertTimerInterval = setInterval(() => {
    const elapsed = Date.now() - questionStartTime;
    const remaining = Math.max(0, EXPERT_TIMER_MS - elapsed);
    const pct = (remaining / EXPERT_TIMER_MS) * 100;
    fill.style.width = `${pct}%`;
    label.textContent = remaining > 0 ? `${Math.ceil(remaining / 1000)} s` : '0 s';
    if (remaining <= 2000) fill.classList.add('is-warning');
    if (remaining === 0) {
      // Temps écoulé : aucune sanction, on stoppe simplement l'intervalle
      clearInterval(expertTimerInterval);
      expertTimerInterval = null;
    }
  }, 100);
}

async function restoreRemoteProgress() {
  if (!studentProfile?.id || !state || !islandConfig) return;
  const rows = await loadProgressFromSupabase(studentProfile.id, getCurrentIslandId());

  if (!rows || rows.length === 0) return;

  let changed = false;

  for (const row of rows) {
    const ns = state.nodes[row.skill_id];
    if (!ns) continue;

    // On applique les données distantes sur le nœud local
    ns.status = Math.max(ns.status, row.status ?? 0);
    ns.subLevel = row.sub_level ?? ns.subLevel;
    ns.streakInLevel = row.streak_in_level ?? 0;
    ns.maxReachedLevel = Math.max(ns.maxReachedLevel || 1, row.max_reached_level ?? 1);
    ns.avgTimeMs = row.avg_time_ms ?? ns.avgTimeMs ?? null;
    ns.lightningCount = Math.max(ns.lightningCount || 0, row.lightning_count ?? 0);
    changed = true;
  }

  if (changed) {
    refreshUnlocks(state, islandConfig);
    saveState(state, islandConfig);
  }
}

// --- RENDU DE LA CARTE ---
function renderMap() {
  const mapWrap = document.getElementById('island-map-wrap');
  const mapImg = document.getElementById('island-map-img');
  const hotspotsLayer = document.getElementById('island-hotspots-layer');
  const grid = document.getElementById('island-grid');

  // Récupère la config visuelle de l'île courante dans le tableau ISLANDS
  const activeKey = (islandConfig?.islandId || document.body.dataset.island || '').replace('_', '');
  const islandMeta =
    typeof ISLANDS !== 'undefined'
      ? ISLANDS.find((i) => i.key === activeKey || i.key === document.body.dataset.island) || null
      : null;

  const hasIllustratedMap =
    mapWrap &&
    mapImg &&
    hotspotsLayer &&
    islandMeta?.mapImage &&
    islandMeta?.nodePositions;

  // =========================================================
  // MODE 1 : PLAN ILLUSTRÉ INTERACTIF
  // =========================================================
  if (hasIllustratedMap) {
    grid.classList.add('hidden');
    grid.innerHTML = '';

    mapWrap.classList.remove('hidden');
    if (mapImg.getAttribute('src') !== islandMeta.mapImage) {
      mapImg.src = islandMeta.mapImage;
    }
    mapImg.alt = `Plan détaillé de l'île : ${islandConfig.title || ''}`;
    hotspotsLayer.innerHTML = '';

    const statusIcons = {
      0: '🔒',
      1: '✨',
      2: '⏳',
      3: '✅',
      4: '⭐'
    };

    for (const node of islandConfig.nodes) {
      const pos = islandMeta.nodePositions[node.id];
      if (!pos) continue;

      const ns = state.nodes[node.id];
      const maxLevel = node.levels.length;
      const rules = getLevelRules(islandConfig, node, ns.subLevel);
      const icon = statusIcons[ns.status] ?? '•';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `node-hotspot status-${ns.status}`;
      if (node.isBoss) {
        btn.dataset.boss = 'true';
      }
      btn.style.left = pos.left;
      btn.style.top = pos.top;
      btn.style.width = pos.width;
      btn.style.height = pos.height;

      const detailLabel =
        ns.status >= 3 && ns.avgTimeMs
          ? `⚡ ${ns.lightningCount || 0} · ${(ns.avgTimeMs / 1000).toFixed(1)} s`
          : `Palier ${ns.subLevel}/${maxLevel} · Série ${ns.streakInLevel}/${rules.streakToLevelUp}`;

      btn.title = `${node.title} — ${STATUS_LABELS[ns.status]} (${detailLabel})`;
      btn.setAttribute('aria-label', `${node.shortTitle || node.title} (${STATUS_LABELS[ns.status]})`);

      btn.innerHTML = `
        <span class="node-hotspot-badge">
          <span aria-hidden="true">${icon}</span>
          <span>${node.shortTitle || node.title}</span>
        </span>
      `;

      if (ns.status > 0) {
        btn.addEventListener('click', () => startTraining(node.id));
      } else {
        btn.disabled = true;
      }

      hotspotsLayer.appendChild(btn);
    }
    return;
  }

  // =========================================================
  // MODE 2 : FALLBACK GRILLE CLASSIQUE
  // =========================================================
  if (mapWrap) {
    mapWrap.classList.add('hidden');
  }
  grid.classList.remove('hidden');
  grid.innerHTML = '';

  for (const node of islandConfig.nodes) {
    const ns = state.nodes[node.id];
    const maxLevel = node.levels.length;
    const pct = ns.status >= 3 ? 100 : Math.round(((ns.subLevel - 1) / maxLevel) * 100);
    const rules = getLevelRules(islandConfig, node, ns.subLevel);

    const rightLabel =
      ns.status >= 3 && ns.avgTimeMs
        ? `⚡ ${ns.lightningCount || 0} · ${(ns.avgTimeMs / 1000).toFixed(1)} s`
        : `Série : ${ns.streakInLevel} / ${rules.streakToLevelUp}`;

    const card = document.createElement('div');
    card.className = `node-card status-${ns.status}`;
    if (node.isBoss) {
      card.dataset.boss = 'true';
    }
    if (node.position) {
      card.style.gridRow = String(node.position.row);
      card.style.gridColumn = node.isBoss
        ? `${node.position.col} / span 2`
        : String(node.position.col);
    }

    card.innerHTML = `
      <div>
        <div class="node-top">
          <div class="node-title">${node.shortTitle || node.title}</div>
          <span class="node-badge">${STATUS_LABELS[ns.status]}</span>
        </div>
        <p class="node-desc" style="margin-top:0.35rem">${node.description}</p>
      </div>
      <div>
        <div class="node-meta">
          <span>Palier ${ns.subLevel} / ${maxLevel}</span>
          <span>${rightLabel}</span>
        </div>
        <div class="mini-bar" style="margin-top:0.3rem">
          <div style="width:${pct}%"></div>
        </div>
      </div>
    `;

    if (ns.status > 0) {
      card.addEventListener('click', () => startTraining(node.id));
    }
    grid.appendChild(card);
  }
}

// --- NAVIGATION ---
function showMap() {
  clearTimeout(nextTimer);
  stopExpertTimers();
  isDiagnosticMode = false;
  document.getElementById('quiz-view').classList.add('hidden');
  document.getElementById('map-view').classList.remove('hidden');
  renderMap();
}

function startTraining(nodeId) {
  isDiagnosticMode = false;
  activeNodeId = nodeId;
  document.getElementById('map-view').classList.add('hidden');
  document.getElementById('quiz-view').classList.remove('hidden');
  document.getElementById('quiz-mode-badge').textContent = 'Entraînement';
  document.getElementById('quiz-level-info').classList.remove('hidden');
  loadNextQuestion();
}

function startDiagnostic() {
  const diag = islandConfig.diagnostic;
  if (!diag?.pivotNodeId) return;
  isDiagnosticMode = true;
  diagnosticQueue = [diag.pivotNodeId];
  activeNodeId = diag.pivotNodeId;
  document.getElementById('map-view').classList.add('hidden');
  document.getElementById('quiz-view').classList.remove('hidden');
  document.getElementById('quiz-mode-badge').textContent = 'Test diagnostique';
  document.getElementById('quiz-level-info').classList.add('hidden');
  loadNextQuestion();
}

// --- AFFICHAGE QUESTION ---
function renderLatex(el, latex) {
  if (!el) return;
  if (typeof latex !== 'string' || latex.trim() === '') {
    el.textContent = '';
    return;
  }
  if (window.katex) {
    window.katex.render(latex, el, { throwOnError: false, displayMode: false });
  } else {
    el.textContent = latex;
  }
}

function populateLevelSelector(nodeConfig, currentLevel) {
  const select = document.getElementById('level-selector');
  if (!select) return;
  select.innerHTML = '';
  for (const lvl of nodeConfig.levels || []) {
    const opt = document.createElement('option');
    opt.value = String(lvl.level);
    opt.textContent = `Niv. ${lvl.level}`;
    if (lvl.level === currentLevel) opt.selected = true;
    select.appendChild(opt);
  }
}

// --- MATHLIVE & NORMALISATION ---
function shouldUseMathLive(question) {
  if (!question) return false;
  if (question.type !== 'input') return false;
  if (question.visual?.kind === 'number_line') return false;

  // Priorité à une consigne explicite du générateur ou du JSON
  if (typeof question.useMathLive === 'boolean') return question.useMathLive;
  if (question.inputMode === 'math') return true;
  if (question.inputMode === 'text' || question.inputMode === 'number') return false;

  // Détection automatique universelle (valable pour toutes les îles)
  const expected = String(question.answerLatex ?? question.answer ?? '').trim();
  return /[\^\\]|times|cdot|frac|sqrt|pi/.test(expected);
}

function initMathLive() {
  const mathInput = document.getElementById('math-input');
  const form = document.getElementById('input-form');
  if (!mathInput || !form) return;

  mathInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      form.requestSubmit();
    }
  });
}

function latexToComparable(latex) {
  let s = String(latex || '').trim();
  s = s.replace(/\\placeholder\{[^{}]*\}/g, '');
  s = s.replace(/\\left|\\right/g, '');
  s = s.replace(/\{,\}/g, '.');
  s = s.replace(/,/g, '.');
  s = s.replace(/\s+|\\,|\\;|~/g, '');
  s = s.replace(/\\times|\\cdot/g, '*');
  s = s.replace(/−/g, '-');
  // Gère \frac{a}{b}, \dfrac{a}{b}, \tfrac{a}{b}, \frac{a}b, \frac a{b}, \frac ab
  s = s.replace(/\\[dt]?frac\{([^{}]+)\}\{([^{}]+)\}/g, '$1/$2');
  s = s.replace(/\\[dt]?frac([0-9a-zA-Z])\{([^{}]+)\}/g, '$1/$2');
  s = s.replace(/\\[dt]?frac\{([^{}]+)\}([0-9a-zA-Z])/g, '$1/$2');
  s = s.replace(/\\[dt]?frac([0-9a-zA-Z])([0-9a-zA-Z])/g, '$1/$2');
  s = s.replace(/\^\{([^{}]+)\}/g, '^$1');
  s = s.replace(/²/g, '^2').replace(/³/g, '^3');
  return s;
}

function normalizeMathInput(str) {
  return String(str || '')
    .trim()
    .replace(/\s+/g, '')
    .replace(/×/g, '*')
    .replace(/−/g, '-')
    .replace(/,/g, '.')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3');
}

function loadNextQuestion() {
  document.querySelectorAll('#input-form button, #mcq-grid button').forEach((b) => {
    b.disabled = false;
  });
  clearTimeout(nextTimer);
  stopExpertTimers();

  const nodeConfig = islandConfig.nodes.find((n) => n.id === activeNodeId);
  const ns = state.nodes[activeNodeId];
  const level = isDiagnosticMode ? 1 : ns.subLevel;
  const rules = getLevelRules(islandConfig, nodeConfig, level);

  document.getElementById('quiz-node-title').textContent = nodeConfig.title;
  document.getElementById('feedback').classList.add('hidden');
  document.getElementById('hint-box').classList.add('hidden');
  document.getElementById('number-line-wrap').classList.add('hidden');
  document.getElementById('input-form').classList.add('hidden');
  document.getElementById('mcq-grid').classList.add('hidden');

  if (!isDiagnosticMode) {
    populateLevelSelector(nodeConfig, ns.subLevel);
    document.getElementById('quiz-level-label').textContent =
      `Palier ${ns.subLevel}/${nodeConfig.levels.length} — ${rules.levelCfg.label || ''}`;
    document.getElementById('quiz-streak-label').textContent =
      `${ns.streakInLevel} / ${rules.streakToLevelUp}`;
    document.getElementById('quiz-streak-fill').style.width =
      `${Math.min(100, Math.round((ns.streakInLevel / rules.streakToLevelUp) * 100))}%`;
  }

  currentQuestion = currentIslandMeta.generate(activeNodeId, level);
  renderLatex(document.getElementById('question-box'), currentQuestion.questionLatex);

  if (currentQuestion.visual?.kind === 'number_line') {
    renderNumberLine(
      document.getElementById('number-line-wrap'),
      currentQuestion.visual,
      (valStr) => submitAnswer(valStr)
    );
  }

  if (currentQuestion.type === 'input') {
    const form = document.getElementById('input-form');
    const textInput = document.getElementById('answer-input');
    const mathInput = document.getElementById('math-input');
    const useMathLive = !!mathInput && shouldUseMathLive(currentQuestion);

    form.classList.remove('hidden');

    if (useMathLive) {
      textInput.classList.add('hidden');
      textInput.value = '';
      mathInput.classList.remove('hidden');
      mathInput.value = '';
      setTimeout(() => mathInput.focus(), 50);
    } else {
      if (mathInput) {
        mathInput.classList.add('hidden');
        mathInput.value = '';
      }
      textInput.classList.remove('hidden');
      textInput.value = '';
      textInput.focus();
    }
  } else if (currentQuestion.type === 'mcq') {
    const grid = document.getElementById('mcq-grid');
    grid.innerHTML = '';
    const options = [currentQuestion.answer, ...currentQuestion.distractors].sort(
      () => Math.random() - 0.5
    );
    for (const opt of options) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mcq-btn';
      btn.textContent = opt.replace('.', ',');
      btn.addEventListener('click', () => submitAnswer(opt));
      grid.appendChild(btn);
    }
    grid.classList.remove('hidden');
  }

  questionStartTime = Date.now();
  if (!isDiagnosticMode && ns.status >= 3) {
    startExpertTimers(activeNodeId);
  }
}

// --- VALIDATION ---
function submitAnswer(rawValue) {
  if (!currentQuestion) return;

  const elapsedMs = Date.now() - questionStartTime;
  stopExpertTimers();

  const normalizedUser = normalizeMathInput(rawValue);
  const expectedList = [
    currentQuestion.answer,
    ...(currentQuestion.acceptedForms || [])
  ].map(normalizeMathInput);

  const isCorrect = expectedList.includes(normalizedUser);

  const fb = document.getElementById('feedback');
  const hintBox = document.getElementById('hint-box');
  fb.classList.remove('hidden', 'ok', 'ko', 'info');

  if (isDiagnosticMode) {
    const diag = islandConfig.diagnostic;
    if (activeNodeId === diag.pivotNodeId) {
      if (isCorrect) {
        for (const id of diag.cascadeOnPass || []) {
          const cfg = islandConfig.nodes.find((n) => n.id === id);
          if (cfg) {
            state.nodes[id].status = 3;
            state.nodes[id].subLevel = cfg.levels.length;
            state.nodes[id].maxReachedLevel = cfg.levels.length;
          }
        }
        refreshUnlocks(state, islandConfig);
        saveState(state, islandConfig);
        fb.classList.add('ok');
        fb.textContent = 'Bravo ! Les compétences de base sont validées automatiquement.';
        nextTimer = setTimeout(showMap, 1500);
      } else {
        diagnosticQueue = [...(diag.fallbackOnFail || [])];
        fb.classList.add('info');
        fb.textContent = 'Affinons le diagnostic avec une question plus ciblée...';
        nextTimer = setTimeout(() => {
          activeNodeId = diagnosticQueue.shift();
          loadNextQuestion();
        }, 1100);
      }
    } else {
      state.nodes[activeNodeId].status = isCorrect ? 2 : 1;
      saveState(state, islandConfig);
      fb.classList.add(isCorrect ? 'ok' : 'info');
      fb.textContent = isCorrect
        ? 'Noté ! Cette notion est bien engagée.'
        : 'Noté ! Cette notion est marquée comme cible prioritaire.';
      nextTimer = setTimeout(() => {
        if (diagnosticQueue.length > 0) {
          activeNodeId = diagnosticQueue.shift();
          loadNextQuestion();
        } else {
          showMap();
        }
      }, 1100);
    }
    return;
  }

  const nodeConfig = islandConfig.nodes.find((n) => n.id === activeNodeId);
  const event = applyAnswerToNode(state, islandConfig, nodeConfig, isCorrect);

  // Suivi du temps de réponse moyen et du compteur Éclair (< 6 s)
  const ns = state.nodes[activeNodeId];
  ns.timedCount = (ns.timedCount || 0) + 1;
  ns.totalTimeMs = (ns.totalTimeMs || 0) + elapsedMs;
  ns.avgTimeMs = Math.round(ns.totalTimeMs / ns.timedCount);

  const isLightning = isCorrect && elapsedMs < LIGHTNING_MS;
  if (isLightning) {
    ns.lightningCount = (ns.lightningCount || 0) + 1;
  }

  saveState(state, islandConfig);

  // Synchronisation silencieuse vers Supabase (si l'élève est connecté)
  // Synchronisation silencieuse vers Supabase (si l'élève est connecté)
  if (studentProfile?.id) {
    syncNodeToSupabase(studentProfile.id, activeNodeId, ns, getCurrentIslandId());

    const isMilestone =
      event.levelUp || event.levelDown || event.nodeMastered || event.nodeExpert;

    if (isMilestone) {
      logHistoryToSupabase(
        studentProfile.id,
        getCurrentIslandId(),
        activeNodeId,
        ns.subLevel,              // Nouveau palier atteint
        nodeConfig.levels.length, // Nombre total de paliers
        Math.round(elapsedMs / 1000)
      );
    }
  }
  if (isCorrect) {
    fb.classList.add('ok');
    const lightningTag = isLightning ? ` ⚡ Éclair (${(elapsedMs / 1000).toFixed(1)} s) !` : '';
    if (event.nodeExpert) fb.textContent = `👑 Niveau Expert atteint !${lightningTag}`;
    else if (event.nodeMastered)
      fb.textContent = `🌟 Compétence maîtrisée ! Les nœuds suivants sont débloqués.${lightningTag}`;
    else if (event.levelUp)
      fb.textContent = `🎉 Palier validé ! Passage au palier ${event.newSubLevel}/${nodeConfig.levels.length}.${lightningTag}`;
    else fb.textContent = `Exact !${lightningTag || ' Continue sur ta lancée.'}`;
    nextTimer = setTimeout(loadNextQuestion, event.nodeMastered || event.levelUp ? 1300 : 700);
  } else {
    fb.classList.add('ko');
    const expectedDisp = currentQuestion.answer.replace('.', ',');
    const baseMsg = event.levelDown
      ? `Pas tout à fait (réponse : ${expectedDisp}). On consolide au palier précédent.`
      : `Pas tout à fait (réponse : ${expectedDisp}).`;

    const explHtml = currentQuestion.explanation
      ? `<div class="feedback-expl">${currentQuestion.explanation}</div>`
      : '';

    fb.innerHTML = `
      <div>${baseMsg}</div>
      ${explHtml}
      <div class="feedback-actions">
        <button type="button" id="btn-next-question" class="btn-primary">J'ai compris →</button>
      </div>
    `;

    if (event.showHint && currentQuestion.hint) {
      hintBox.textContent = `💡 Astuce : ${currentQuestion.hint}`;
      hintBox.classList.remove('hidden');
    }

    // Désactive temporairement la saisie et le QCM pour éviter une double validation
    document.querySelectorAll('#input-form button, #mcq-grid button').forEach((b) => {
      b.disabled = true;
    });

    const nextBtn = document.getElementById('btn-next-question');
    if (nextBtn) {
      nextBtn.focus();
      nextBtn.addEventListener('click', () => {
        document.querySelectorAll('#input-form button, #mcq-grid button').forEach((b) => {
          b.disabled = false;
        });
        loadNextQuestion();
      });
    }
  }
}

// --- INITIALISATION ---
async function init() {
  try {
    const params = new URLSearchParams(window.location.search);
    const requestedIsland = params.get('island');
    initMathLive();
    initArchipelago();
    await initStudentSession();

    if (requestedIsland) {
      await loadIsland(requestedIsland);
    } else {
      showArchipelago();
    }
  } catch (err) {
    const box = document.getElementById('error-box');
    box.classList.remove('hidden');
    box.innerHTML = `
      <strong>Erreur de chargement :</strong> ${err.message}<br/>
      Vérifie l'arborescence (<code>/data/ile1_numerique.json</code>, <code>/data/ile3_puissances.json</code>,
      <code>/js/ile1_generators.js</code>, <code>/js/ile3_generators.js</code>,
      <code>/css/style.css</code>) et ouvre via un serveur local (ex : <em>Live Server</em> dans VS Code
      ou <code>python -m http.server 8000</code>).
    `;
  }
}

document.getElementById('btn-back').addEventListener('click', showMap);
document.getElementById('btn-diagnostic').addEventListener('click', startDiagnostic);
document.getElementById('btn-reset').addEventListener('click', () => {
  if (confirm(`Réinitialiser toute ta progression sur ${currentIslandMeta.label} ?`)) {
    state = resetState(islandConfig);
    showMap();
  }
});

document.getElementById('input-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const mathInput = document.getElementById('math-input');
  const textInput = document.getElementById('answer-input');
  const useMathLive = !!mathInput && !mathInput.classList.contains('hidden');
  const val = useMathLive ? latexToComparable(mathInput.value) : textInput.value;

  if (String(val).trim() !== '') submitAnswer(val);
});

const levelSelector = document.getElementById('level-selector');
if (levelSelector) {
  levelSelector.addEventListener('change', (e) => {
    if (isDiagnosticMode || !activeNodeId) return;
    const chosenLevel = Number(e.target.value);
    const ns = state.nodes[activeNodeId];
    ns.subLevel = chosenLevel;
    ns.streakInLevel = 0;
    ns.errorsInLevel = 0;
    saveState(state, islandConfig);
    loadNextQuestion();
  });
}

init();
