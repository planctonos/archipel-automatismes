/**
 * js/core/state.js
 * Gestion de l'état élève, de la persistance locale (localStorage) isolée par élève et par île,
 * et des règles modulables de progression entre paliers internes.
 */

export const STORAGE_KEY = 'auto_maths_ile1_v1';

let activeStudentCode = 'ANONYME';
let activeIslandKey = 'ile1';

/**
 * Définit le contexte courant (code élève + identifiant d'île) utilisé pour isoler le localStorage.
 */
export function setStateContext(studentCode, islandKey = 'ile1') {
  const cleanCode = String(studentCode || 'ANONYME').trim().toUpperCase() || 'ANONYME';
  const cleanIsland = String(islandKey || 'ile1').trim() || 'ile1';
  activeStudentCode = cleanCode;
  activeIslandKey = cleanIsland;
}

function getScopedStorageKey(islandConfig = null, studentCode = null) {
  const code = String(studentCode || activeStudentCode || 'ANONYME').trim().toUpperCase() || 'ANONYME';
  const isl = String(islandConfig?.id || islandConfig?.islandId || activeIslandKey || 'ile1').trim() || 'ile1';
  return `auto_maths_${code}_${isl}_v1`;
}

/**
 * Résout les règles applicables à un palier donné selon la priorité :
 * palier (level.rules) > nœud (node.subLevelRules) > île (defaults.subLevelRules) > secours
 */
export function getLevelRules(islandConfig, nodeConfig, subLevel) {
  const globalRules = islandConfig.defaults?.subLevelRules || {};
  const nodeRules = nodeConfig.subLevelRules || {};
  const levelCfg = (nodeConfig.levels || []).find((l) => l.level === subLevel) || {};
  const lvlRules = levelCfg.rules || {};

  return {
    streakToLevelUp:
      lvlRules.streakToLevelUp ?? nodeRules.streakToLevelUp ?? globalRules.streakToLevelUp ?? 3,
    errorsToLevelDown:
      lvlRules.errorsToLevelDown ?? nodeRules.errorsToLevelDown ?? globalRules.errorsToLevelDown ?? 2,
    canLevelDown:
      lvlRules.canLevelDown ?? nodeRules.canLevelDown ?? globalRules.canLevelDown ?? true,
    minLevel: lvlRules.minLevel ?? nodeRules.minLevel ?? globalRules.minLevel ?? 1,
    levelCfg
  };
}

export function createInitialState(islandConfig) {
  const nodes = {};
  for (const node of islandConfig.nodes) {
    const unlocked = !node.prerequisites || node.prerequisites.length === 0;
    nodes[node.id] = {
      status: unlocked ? 1 : 0,
      subLevel: 1,
      maxReachedLevel: 1,
      streakInLevel: 0,
      errorsInLevel: 0,
      bestStreak: 0
    };
  }
  return { nodes, xp: 0 };
}

export function loadState(islandConfig) {
  const key = getScopedStorageKey(islandConfig);
  const isl = String(islandConfig?.id || islandConfig?.islandId || activeIslandKey || 'ile1').trim();

  try {
    let raw = localStorage.getItem(key);

    // Repli ponctuel vers l'ancienne clé globale uniquement pour l'île 1 en mode anonyme
    if (!raw && activeStudentCode === 'ANONYME' && isl === 'ile1') {
      raw = localStorage.getItem(STORAGE_KEY);
    }

    if (!raw) return createInitialState(islandConfig);
    const parsed = JSON.parse(raw);
    if (!parsed.nodes) return createInitialState(islandConfig);

    for (const node of islandConfig.nodes) {
      if (!parsed.nodes[node.id]) {
        const unlocked = !node.prerequisites || node.prerequisites.length === 0;
        parsed.nodes[node.id] = {
          status: unlocked ? 1 : 0,
          subLevel: 1,
          maxReachedLevel: 1,
          streakInLevel: 0,
          errorsInLevel: 0,
          bestStreak: 0
        };
      }
    }
    return parsed;
  } catch {
    return createInitialState(islandConfig);
  }
}

export function saveState(state, islandConfig = null) {
  const key = getScopedStorageKey(islandConfig);
  localStorage.setItem(key, JSON.stringify(state));
}

export function resetState(islandConfig) {
  const key = getScopedStorageKey(islandConfig);
  localStorage.removeItem(key);
  const fresh = createInitialState(islandConfig);
  saveState(fresh, islandConfig);
  return fresh;
}

export function refreshUnlocks(state, islandConfig) {
  for (const node of islandConfig.nodes) {
    const ns = state.nodes[node.id];
    if (ns.status === 0) {
      const allOk = (node.prerequisites || []).every((pid) => (state.nodes[pid]?.status ?? 0) >= 3);
      if (allOk) ns.status = 1;
    }
  }
}

/**
 * Met à jour l'état d'un nœud après une réponse élève et sauvegarde.
 */
export function applyAnswerToNode(state, islandConfig, nodeConfig, isCorrect) {
  const ns = state.nodes[nodeConfig.id];
  const rules = getLevelRules(islandConfig, nodeConfig, ns.subLevel);
  const maxLevel = nodeConfig.levels.length;

  const event = {
    type: isCorrect ? 'correct' : 'wrong',
    levelUp: false,
    levelDown: false,
    showHint: false,
    nodeMastered: false,
    nodeExpert: false,
    newSubLevel: ns.subLevel,
    newStatus: ns.status
  };

  if (isCorrect) {
    ns.errorsInLevel = 0;
    ns.streakInLevel += 1;
    ns.bestStreak = Math.max(ns.bestStreak || 0, ns.streakInLevel);
    state.xp += 10;

    if (ns.status === 1) ns.status = 2;

    if (ns.streakInLevel >= rules.streakToLevelUp) {
      ns.streakInLevel = 0;
      if (ns.subLevel < maxLevel) {
        ns.subLevel += 1;
        ns.maxReachedLevel = Math.max(ns.maxReachedLevel || 1, ns.subLevel);
        event.levelUp = true;
      } else {
        if (ns.status < 3) {
          ns.status = 3;
          event.nodeMastered = true;
        } else if (ns.status === 3) {
          ns.status = 4;
          event.nodeExpert = true;
        }
      }
    }
  } else {
    ns.streakInLevel = 0;
    ns.errorsInLevel += 1;

    if (ns.errorsInLevel >= rules.errorsToLevelDown) {
      event.showHint = true;
      ns.errorsInLevel = 0;
      if (rules.canLevelDown && ns.subLevel > rules.minLevel) {
        ns.subLevel -= 1;
        event.levelDown = true;
      }
    }
  }

  event.newSubLevel = ns.subLevel;
  event.newStatus = ns.status;

  refreshUnlocks(state, islandConfig);
  saveState(state, islandConfig);
  return event;
}