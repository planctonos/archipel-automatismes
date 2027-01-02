import { SUPABASE_URL, SUPABASE_ANON_KEY } from './supabase_config.js';

export function getStudentCode(studentCode) {
  return (
    studentCode ||
    localStorage.getItem('portail_maths_student_code') ||
    localStorage.getItem('code_eleve') ||
    ''
  ).trim().toUpperCase();
}

export function getArchipelSaveKey(studentCode) {
  const code = getStudentCode(studentCode);
  return code ? `cap_archipel_save_v2_${code}` : 'cap_archipel_save_v2';
}

export function getArchipelSave(studentCode) {
  const key = getArchipelSaveKey(studentCode);
  try {
    const raw = localStorage.getItem(key) || localStorage.getItem('cap_archipel_save_v2');
    if (raw) return JSON.parse(raw);
  } catch {}
  return {
    gold: 120,
    wood: 4,
    energy: 5,
    bestDistance: 0,
    upgrades: { hull: 0, sails: 0, magnet: 0, cannon: 0 },
    cosmetics: [],
    equippedSail: 'classic',
    hasFlag: false
  };
}

export function updatePortalWindBadge(studentCode) {
  const el = document.getElementById('portalWindCount');
  if (!el) return;
  el.textContent = getArchipelSave(studentCode).energy ?? 5;
}

export async function creditCapArchipel({
  studentCode,
  score = 0,
  total = 1,
  mode = 'libre',
  levelUp = false
}) {
  const code = getStudentCode(studentCode);
  if (!code) return { goldGain: 0, energyGain: 0 };

  const ratio = total > 0 ? score / total : 0;
  let goldGain = mode === 'maitrise' ? score * 1 : (mode === 'revision' ? score * 4 : score * 2);
  let energyGain = 0;

  if (mode === 'diagnostique') {
    goldGain += 35;
    energyGain += 1;
  } else if (mode === 'echauffement') {
    goldGain += 20;
    energyGain += 1;
  } else if (total > 1 && ((total === 5 && score === 5) || (mode === 'chrono' && ratio >= 0.8))) {
    goldGain += 20;
    energyGain += 1;
  } else if (total > 1 && ratio >= 0.7) {
    goldGain += 8;
  }

  if (levelUp) {
    goldGain += 35;
    energyGain += 1;
  }

  const key = getArchipelSaveKey(code);
  const save = getArchipelSave(code);
  const MAX_ENERGY = 8;
  save.gold = (save.gold || 0) + goldGain;
  save.energy = Math.min(MAX_ENERGY, (save.energy || 0) + energyGain);
  try { localStorage.setItem(key, JSON.stringify(save)); } catch {}
  updatePortalWindBadge(code);

  if (SUPABASE_URL && SUPABASE_ANON_KEY) {
    const headers = {
      'Content-Type': 'application/json',
      'apikey': SUPABASE_ANON_KEY
    };
    if (SUPABASE_ANON_KEY.startsWith('eyJ')) {
      headers['Authorization'] = `Bearer ${SUPABASE_ANON_KEY}`;
    }
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/upsert_jeu_archipel`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          p_code_eleve: code,
          p_best_distance: save.bestDistance || 0,
          p_save: save
        })
      });
      if (!res.ok) {
        console.error('[creditCapArchipel] Erreur Supabase:', res.status, await res.text());
      }
    } catch (err) {
      console.error('[creditCapArchipel] Erreur réseau:', err);
    }
  }

  return { goldGain, energyGain, totalGold: save.gold, totalEnergy: save.energy };
}
