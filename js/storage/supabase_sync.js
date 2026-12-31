/**
 * js/storage/supabase_sync.js
 */
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './supabase_config.js';

let client = null;

export function getSupabaseClient() {
  if (client) return client;
  if (!window.supabase || !SUPABASE_URL || SUPABASE_URL.includes('VOTRE-PROJET')) {
    return null;
  }
  client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  return client;
}

/**
 * Déduit la classe par défaut à partir du préfixe du code anonyme.
 */
function inferClasseFromCode(cleanCode) {
  if (!cleanCode) return null;
  if (cleanCode.startsWith('2D-')) return '2nde';
  if (cleanCode.startsWith('1SP1-') || cleanCode.startsWith('1SP-')) return '1re Spé';
  if (cleanCode.startsWith('1GEN-') || cleanCode.startsWith('1G-')) return '1re Générale';
  if (cleanCode.startsWith('1ST1-') || cleanCode.startsWith('1ST-')) return '1re Techno';
  return null;
}

/**
 * Récupère ou crée un profil élève à partir de son code anonyme (ex: "2D-418", "1SP1-102").
 * Préserve la classe déjà enregistrée en base si `classe` n'est pas fourni.
 */
export async function getOrCreateProfile(codeEleve, classe = null) {
  const sb = getSupabaseClient();
  if (!sb || !codeEleve) return null;

  const cleanCode = String(codeEleve).trim().toUpperCase();
  let finalClasse = classe ? String(classe).trim() : null;

  try {
    if (!finalClasse) {
      const { data: existing } = await sb
        .from('auto_profils')
        .select('classe')
        .eq('code_eleve', cleanCode)
        .maybeSingle();

      if (existing?.classe) {
        finalClasse = existing.classe;
      } else {
        finalClasse = inferClasseFromCode(cleanCode);
      }
    }

    const { data, error } = await sb
      .from('auto_profils')
      .upsert(
        {
          code_eleve: cleanCode,
          classe: finalClasse,
          last_seen_at: new Date().toISOString()
        },
        { onConflict: 'code_eleve' }
      )
      .select('id, code_eleve, classe')
      .single();

    if (error) {
      console.warn('[Supabase profile]', error.message);
      return null;
    }
    return data;
  } catch (err) {
    console.warn('[Supabase offline]', err.message);
    return null;
  }
}

/**
 * Synchronise silencieusement l'état d'une compétence vers auto_maitrise.
 */
export async function syncNodeToSupabase(profilId, skillId, nodeState, islandId = 'ile1') {
  const sb = getSupabaseClient();
  if (!sb || !profilId || !skillId || !nodeState) return;

  const payload = {
    profil_id: profilId,
    island_id: islandId,
    skill_id: skillId,
    status: nodeState.status ?? 0,
    sub_level: nodeState.subLevel ?? 1,
    streak_in_level: nodeState.streakInLevel ?? 0,
    max_reached_level: nodeState.maxReachedLevel ?? 1,
    avg_time_ms: nodeState.avgTimeMs ?? null,
    lightning_count: nodeState.lightningCount ?? 0,
    updated_at: new Date().toISOString()
  };

  try {
    const { error } = await sb
      .from('auto_maitrise')
      .upsert(payload, { onConflict: 'profil_id,skill_id' });
    if (error) console.warn('[Supabase sync]', error.message);
  } catch (err) {
    console.warn('[Supabase offline]', err.message);
  }
}

/**
 * Charge la progression enregistrée dans Supabase pour un élève et une île donnés.
 * Retourne un tableau de lignes auto_maitrise, ou null en cas d'erreur / hors-ligne.
 */
export async function loadProgressFromSupabase(profilId, islandId = 'ile1') {
  const sb = getSupabaseClient();
  if (!sb || !profilId) return null;

  try {
    const { data, error } = await sb
      .from('auto_maitrise')
      .select(
        'skill_id, status, sub_level, streak_in_level, max_reached_level, avg_time_ms, lightning_count'
      )
      .eq('profil_id', profilId)
      .eq('island_id', islandId);

    if (error) {
      console.warn('[Supabase load]', error.message);
      return null;
    }
    return data || [];
  } catch (err) {
    console.warn('[Supabase offline]', err.message);
    return null;
  }
}

/**
 * Enregistre une réponse / tentative dans auto_historique.
 */
export async function logHistoryToSupabase(profilId, islandId, skillId, score, total = 1, tempsSec = null) {
  const sb = getSupabaseClient();
  if (!sb || !profilId || !islandId || !skillId) return;

  const payload = {
    profil_id: profilId,
    island_id: islandId,
    skill_id: skillId,
    score: Math.max(0, Number(score) || 0),
    total: Math.max(1, Number(total) || 1),
    temps_sec: tempsSec != null ? Math.max(0, Math.round(Number(tempsSec))) : null
  };

  try {
    const { error } = await sb.from('auto_historique').insert(payload);
    if (error) console.warn('[Supabase history]', error.message);
  } catch (err) {
    console.warn('[Supabase offline]', err.message);
  }
}
