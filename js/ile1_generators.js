/**
 * js/ile1_generators.js
 * Générateurs aléatoires complets pour les 10 nœuds et 43 paliers de l'Île 1
 * (Calcul numérique & Signes).
 * Respecte le contrat standardisé de la plateforme d'automatismes.
 */

// --- UTILITAIRES INTERNES ---

const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

/** Formate un nombre pour l'affichage KaTeX (virgule française, max 4 décimales propres) */
const fmt = (n) => {
  const clean = Number(n.toFixed(4));
  return String(clean).replace('.', '{,}');
};

/** Formate un nombre pour la réponse attendue normalisée (point décimal interne) */
const normAns = (n) => String(Number(n.toFixed(4)));

/** Formate un relatif entre parenthèses s'il est négatif : (-3) ou 4 */
const parenIfNeg = (n) => (n < 0 ? `(${fmt(n)})` : fmt(n));

/** Génère jusqu'à 3 distracteurs uniques différents de la bonne réponse */
const uniqueDistractors = (correctStr, candidates) => {
  const set = new Set();
  for (const c of candidates) {
    const s = typeof c === 'number' ? normAns(c) : String(c);
    if (s !== correctStr) set.add(s);
    if (set.size >= 3) break;
  }
  return [...set];
};

/** Retourne les deux formes acceptées (point et virgule) pour les décimaux */
const decimalAccepted = (n) => {
  const dot = normAns(n);
  const comma = dot.replace('.', ',');
  return dot === comma ? [dot] : [dot, comma];
};

// --- GÉNÉRATEURS DES 10 NŒUDS (43 PALIERS) ---

/**
 * num_1a : Calcul mental additif & soustractif (5 paliers)
 * 1 : Compléments à 10, 20 et calculs sans retenue
 * 2 : Compléments à 100 et 1 000
 * 3 : Additions & soustractions avec retenue (2 chiffres ± 1 chiffre)
 * 4 : Additions & soustractions à 2 chiffres
 * 5 : Stratégies de regroupement & astuces (+9/+19/-9/-19, 3 termes)
 */
export function gen_num_1a(level = 1) {
  let ans, questionLatex, distractors, hint;

  if (level === 1) {
    const mode = pick(['comp10', 'comp20', 'add_simple', 'sub_simple']);
    if (mode === 'comp10') {
      const a = randInt(1, 9);
      ans = 10 - a;
      questionLatex = `${a} + \\ldots = 10`;
    } else if (mode === 'comp20') {
      const a = randInt(3, 18);
      ans = 20 - a;
      questionLatex = `${a} + \\ldots = 20`;
    } else if (mode === 'add_simple') {
      const a = randInt(10, 24);
      const b = randInt(1, 9 - (a % 10)); // sans retenue
      ans = a + b;
      questionLatex = `${a} + ${b} =`;
    } else {
      const a = randInt(12, 29);
      const b = randInt(1, Math.min(8, a % 10)); // sans retenue
      ans = a - b;
      questionLatex = `${a} - ${b} =`;
    }
    distractors = uniqueDistractors(normAns(ans), [ans + 1, ans - 1, ans + 2, ans + 10]);
    hint = "Compte mentalement ce qu'il faut ajouter ou retirer aux unités pour aller jusqu'à la dizaine.";
  } else if (level === 2) {
    const is100 = pick([true, false]);
    if (is100) {
      const a = randInt(1, 9) * 10 + pick([0, 5]);
      const val = a >= 100 ? 85 : a;
      ans = 100 - val;
      questionLatex = `${val} + \\ldots = 100`;
    } else {
      const a = randInt(1, 9) * 100 + pick([0, 50, 20, 40, 60, 80]);
      const val = a >= 1000 ? 750 : a;
      ans = 1000 - val;
      questionLatex = `${val} + \\ldots = 1\\,000`;
    }
    distractors = uniqueDistractors(normAns(ans), [ans + 10, ans - 10, ans + 5, ans + 100]);
    hint = "Complète d'abord aux unités ou aux dizaines pour atteindre la dizaine/centaine suivante.";
  } else if (level === 3) {
    const isAdd = pick([true, false]);
    if (isAdd) {
      const d = randInt(1, 8) * 10;
      const u = randInt(4, 9);
      const a = d + u;
      const b = randInt(10 - u + 1, 9); // force le passage à la dizaine
      ans = a + b;
      questionLatex = `${a} + ${b} =`;
    } else {
      const d = randInt(2, 9) * 10;
      const u = randInt(0, 5);
      const a = d + u;
      const b = randInt(u + 1, 9); // force la retenue
      ans = a - b;
      questionLatex = `${a} - ${b} =`;
    }
    distractors = uniqueDistractors(normAns(ans), [ans + 10, ans - 10, ans + 1, ans - 1]);
    hint = "Décompose le deuxième nombre pour passer d'abord par la dizaine entière la plus proche.";
  } else if (level === 4) {
    const isAdd = pick([true, false]);
    if (isAdd) {
      const a = randInt(23, 79);
      const b = randInt(14, 58);
      ans = a + b;
      questionLatex = `${a} + ${b} =`;
    } else {
      const a = randInt(45, 98);
      const b = randInt(14, a - 12);
      ans = a - b;
      questionLatex = `${a} - ${b} =`;
    }
    distractors = uniqueDistractors(normAns(ans), [ans + 10, ans - 10, ans + 1, ans - 1]);
    hint = "Additionne ou soustrais d'abord les dizaines entières, puis ajuste avec les unités.";
  } else {
    // Niv. 5 : Astuces (+9, +19, -9, -19, ou regroupement de 3 termes)
    const mode = pick(['plus9', 'minus9', 'group3']);
    if (mode === 'plus9') {
      const a = randInt(23, 86);
      const b = pick([9, 19, 29]);
      ans = a + b;
      questionLatex = `${a} + ${b} =`;
      hint = "Pour ajouter 9, 19 ou 29, ajoute la dizaine supérieure (10, 20 ou 30) puis retire 1.";
    } else if (mode === 'minus9') {
      const a = randInt(35, 96);
      const b = pick([9, 19, 29]);
      ans = a - b;
      questionLatex = `${a} - ${b} =`;
      hint = "Pour retirer 9, 19 ou 29, retire 10, 20 ou 30 puis ajoute 1.";
    } else {
      const u = randInt(1, 9);
      const a = randInt(1, 3) * 10 + u;
      const b = randInt(1, 3) * 10 + (10 - u); // paire qui tombe juste
      const c = randInt(11, 29);
      ans = a + b + c;
      questionLatex = `${a} + ${c} + ${b} =`;
      hint = "Regroupe d'abord les deux nombres dont les unités forment 10 pour faire apparaître une dizaine entière.";
    }
    distractors = uniqueDistractors(normAns(ans), [ans + 1, ans - 1, ans + 2, ans + 10]);
  }

  return {
    skillId: 'num_1a',
    level,
    type: 'input',
    questionLatex,
    answer: normAns(ans),
    acceptedForms: [normAns(ans)],
    distractors,
    hint
  };
}

/**
 * num_1b : Tables & Multiplications particulières (6 paliers)
 * 1 : Tables de 2, 3, 4, 5, 10 et doubles/moitiés simples
 * 2 : Tables de 6, 7, 8, 9 et doubles/moitiés usuels
 * 3 : Multiplications par 5
 * 4 : Multiplications par 25
 * 5 : Multiplications par 125
 * 6 : Mélange & astuces (×9, ×11, ×5, ×25, ×125)
 */
export function gen_num_1b(level = 1) {
  let ans, questionLatex, distractors, hint;

  if (level === 1) {
    const mode = pick(['table', 'table', 'double', 'moitie']);
    if (mode === 'table') {
      const a = pick([2, 3, 4, 5, 10]);
      const b = randInt(2, 10);
      ans = a * b;
      questionLatex = `${a} \\times ${b} =`;
      distractors = uniqueDistractors(normAns(ans), [ans + a, ans - a, ans + b]);
    } else if (mode === 'double') {
      const a = randInt(6, 25);
      ans = a * 2;
      questionLatex = `\\text{Double de } ${a} =`;
      distractors = uniqueDistractors(normAns(ans), [ans + 2, ans - 2, ans + 10]);
    } else {
      const half = randInt(6, 25);
      ans = half;
      questionLatex = `\\text{Moitié de } ${half * 2} =`;
      distractors = uniqueDistractors(normAns(ans), [ans + 1, ans - 1, ans + 5]);
    }
    hint = "Pense à compter de proche en proche ou à décomposer le nombre en dizaines + unités.";
  } else if (level === 2) {
    const mode = pick(['table', 'table', 'double', 'moitie']);
    if (mode === 'table') {
      const a = pick([6, 7, 8, 9]);
      const b = randInt(3, 9);
      ans = a * b;
      questionLatex = `${a} \\times ${b} =`;
      distractors = uniqueDistractors(normAns(ans), [ans + a, ans - a, a * (b + 1)]);
    } else if (mode === 'double') {
      const a = randInt(26, 49);
      ans = a * 2;
      questionLatex = `\\text{Double de } ${a} =`;
      distractors = uniqueDistractors(normAns(ans), [ans + 2, ans - 2, ans + 10]);
    } else {
      const half = randInt(26, 49);
      ans = half;
      questionLatex = `\\text{Moitié de } ${half * 2} =`;
      distractors = uniqueDistractors(normAns(ans), [ans + 5, ans - 5, ans + 1]);
    }
    hint = "Décompose le calcul : par exemple, 7 × 8 c'est 7 × 4 puis encore × 2.";
  } else if (level === 3) {
    // Niv. 3 : ×5 (pairs puis impairs)
    const a = pick([randInt(6, 48) * 2, randInt(11, 39)]);
    ans = a * 5;
    questionLatex = `${a} \\times 5 =`;
    distractors = uniqueDistractors(normAns(ans), [a * 10, ans + 5, ans - 10, ans + 10]);
    hint = "Pour multiplier par 5, multiplie d'abord par 10 puis prends la moitié.";
  } else if (level === 4) {
    // Niv. 4 : ×25 (multiples de 4)
    const a = randInt(3, 21) * 4;
    ans = a * 25;
    questionLatex = `${a} \\times 25 =`;
    distractors = uniqueDistractors(normAns(ans), [ans + 25, ans - 100, ans + 100, (a / 2) * 100]);
    hint = "Pour multiplier par 25, divise d'abord par 4 puis multiplie par 100.";
  } else if (level === 5) {
    // Niv. 5 : ×125 (multiples de 8)
    const a = randInt(2, 9) * 8;
    ans = a * 125;
    questionLatex = `${a} \\times 125 =`;
    distractors = uniqueDistractors(normAns(ans), [ans + 125, ans - 1000, ans + 1000, (a / 4) * 1000]);
    hint = "125 vaut 1 000 ÷ 8 : divise d'abord l'autre nombre par 8, puis multiplie par 1 000.";
  } else {
    // Niv. 6 : Mélange & astuces (×9, ×11, ×5, ×25, ×125)
    const mode = pick(['x9', 'x11', 'x25', 'x125', 'x5']);
    if (mode === 'x9') {
      const a = randInt(12, 34);
      ans = a * 9;
      questionLatex = `${a} \\times 9 =`;
      hint = "Pour multiplier par 9, calcule ×10 puis retire une fois le nombre.";
    } else if (mode === 'x11') {
      const a = randInt(12, 43);
      ans = a * 11;
      questionLatex = `${a} \\times 11 =`;
      hint = "Pour multiplier par 11, calcule ×10 puis ajoute une fois le nombre.";
    } else if (mode === 'x5') {
      const a = randInt(12, 48) * 2;
      ans = a * 5;
      questionLatex = `${a} \\times 5 =`;
      hint = "Pour ×5, prends la moitié de ×10.";
    } else if (mode === 'x25') {
      const a = randInt(4, 18) * 4;
      ans = a * 25;
      questionLatex = `${a} \\times 25 =`;
      hint = "Pour ×25, divise par 4 puis multiplie par 100.";
    } else {
      const a = randInt(2, 8) * 8;
      ans = a * 125;
      questionLatex = `${a} \\times 125 =`;
      hint = "Pour ×125, divise par 8 puis multiplie par 1 000.";
    }
    distractors = uniqueDistractors(normAns(ans), [ans + 10, ans - 10, ans + 1, ans - 1]);
  }

  return {
    skillId: 'num_1b',
    level,
    type: 'input',
    questionLatex,
    answer: normAns(ans),
    acceptedForms: [normAns(ans)],
    distractors,
    hint
  };
}

/**
 * num_droite_1 : Droite graduée - Entiers uniquement (8 paliers)
 * Fenêtres décalées, exactement 2 repères visibles, cible jamais étiquetée.
 * 1 : Entiers positifs (pas = 1)
 * 2 : Entiers relatifs (pas = 1, fenêtre négative ou mixte)
 * 3 : Entiers relatifs (pas = 2 ou 5)
 * 4 : Grands entiers (pas = 10, 20 ou 50)
 * 5 : Pas de 3 ou 6 (sans 0 visible)
 * 6 : Pas de 7 ou 8 (sans 0 visible)
 * 7 : Pas non-trivial (3, 4, 6, 7, 8, 9) et grand écart (5 à 8 intervalles)
 * 8 : Synthèse (mélange aléatoire des paliers 2 à 7)
 */
export function gen_num_droite_1(level = 1) {
  const effectiveLevel = level === 8 ? pick([2, 3, 4, 5, 6, 7]) : level;
  const mode = pick(['read', 'place']);
  const totalIntervals = 10; // 11 graduations (indices 0 à 10)

  let step = 1;
  let min = 0;
  let idx1 = 2;
  let idx2 = 7;

  if (effectiveLevel === 1) {
    step = 1;
    min = pick([0, 5, 10, 15, 20, 30]);
    idx1 = randInt(0, 3);
    idx2 = idx1 + 5;
  } else if (effectiveLevel === 2) {
    step = 1;
    min = pick([-25, -20, -15, -10, -8, -5]);
    idx1 = randInt(1, 3);
    idx2 = idx1 + 5;
  } else if (effectiveLevel === 3) {
    step = pick([2, 5]);
    const startFactor = randInt(-10, 6);
    min = startFactor * step;
    const gap = pick([2, 3, 4, 5]);
    idx1 = randInt(1, 4);
    idx2 = idx1 + gap;
  } else if (effectiveLevel === 4) {
    step = pick([10, 20, 50]);
    const startFactor = randInt(-10, 6);
    min = startFactor * step;
    const gap = pick([2, 4, 5]);
    idx1 = randInt(1, 4);
    idx2 = idx1 + gap;
  } else if (effectiveLevel === 5) {
    step = pick([3, 6]);
    const goNeg = pick([true, false]);
    min = goNeg
      ? (randInt(-5, -1) - totalIntervals) * step
      : randInt(1, 12) * step;
    const gap = pick([3, 4, 5, 6]);
    idx1 = randInt(0, totalIntervals - gap);
    idx2 = idx1 + gap;
  } else if (effectiveLevel === 6) {
    step = pick([7, 8]);
    const goNeg = pick([true, false]);
    min = goNeg
      ? (randInt(-4, -1) - totalIntervals) * step
      : randInt(1, 10) * step;
    const gap = pick([3, 4, 5, 6, 7]);
    idx1 = randInt(0, totalIntervals - gap);
    idx2 = idx1 + gap;
  } else {
    // Palier 7 : pas non-trivial & grand écart (5 à 8 intervalles)
    step = pick([3, 4, 6, 7, 8, 9]);
    const goNeg = pick([true, false]);
    min = goNeg
      ? (randInt(-4, -1) - totalIntervals) * step
      : randInt(1, 10) * step;
    const gap = pick([5, 6, 7, 8]);
    idx1 = randInt(0, totalIntervals - gap);
    idx2 = idx1 + gap;
  }

  const max = min + totalIntervals * step;
  const label1 = min + idx1 * step;
  const label2 = min + idx2 * step;
  const visibleLabels = [label1, label2];

  // Choisit une cible différente des deux repères affichés
  const possibleIndices = [];
  for (let i = 0; i <= totalIntervals; i++) {
    if (i !== idx1 && i !== idx2) possibleIndices.push(i);
  }
  const targetIdx = pick(possibleIndices);
  const target = min + targetIdx * step;

  const questionLatex =
    mode === 'read'
      ? `\\text{Quelle est l'abscisse du point } A \\text{ ?}`
      : `\\text{Place le point } A \\text{ d'abscisse } ${fmt(target)}`;

  return {
    skillId: 'num_droite_1',
    level,
    type: mode === 'place' ? 'interactive_line' : 'input',
    questionLatex,
    answer: normAns(target),
    acceptedForms: decimalAccepted(target),
    distractors: uniqueDistractors(normAns(target), [target + step, target - step, target + 2 * step]),
    visual: {
      kind: 'number_line',
      mode,
      min,
      max,
      step,
      visibleLabels,
      targetValue: target
    },
    hint: `Entre ${label1} et ${label2}, il y a ${idx2 - idx1} intervalles : divise l'écart (${label2 - label1}) par ${idx2 - idx1}.`
  };
}

/**
 * num_1c : Glissement de virgule (7 paliers)
 * 1 : × 10, × 100
 * 2 : × 10, × 100, × 1 000
 * 3 : ÷ 10, ÷ 100, ÷ 1 000
 * 4 : × 0,1, × 0,01, × 0,001
 * 5 : ÷ 0,1, ÷ 0,01, ÷ 0,001
 * 6 : Opérations à trous (trouver le facteur/diviseur ou le nombre de départ)
 * 7 : Mix complet (glissements + opérations à trous)
 */
export function gen_num_1c(level = 1) {
  let ans, questionLatex, distractors, hint;

  const buildShift = (mode) => {
    const base = randInt(12, 485) / pick([1, 10, 100]);
    if (mode === 'mul_10_100') {
      const f = pick([10, 100]);
      ans = base * f;
      questionLatex = `${fmt(base)} \\times ${f} =`;
      hint = "Multiplier par 10 ou 100 agrandit le nombre : décale la virgule de 1 ou 2 rangs vers la droite.";
    } else if (mode === 'mul_10_100_1000') {
      const f = pick([10, 100, 1000]);
      ans = base * f;
      questionLatex = `${fmt(base)} \\times ${f} =`;
      hint = "Compte le nombre de zéros (1, 2 ou 3) pour décaler la virgule vers la droite.";
    } else if (mode === 'div_10_100_1000') {
      const f = pick([10, 100, 1000]);
      const bigBase = randInt(12, 680) / pick([1, 10]);
      ans = bigBase / f;
      questionLatex = `${fmt(bigBase)} \\div ${f} =`;
      hint = "Diviser par 10, 100 ou 1 000 rend le nombre plus petit : décale la virgule vers la gauche.";
    } else if (mode === 'mul_dec') {
      const dec = pick([0.1, 0.01, 0.001]);
      const intBase = randInt(12, 650);
      ans = intBase * dec;
      questionLatex = `${intBase} \\times ${fmt(dec)} =`;
      hint = "Multiplier par 0,1, 0,01 ou 0,001 revient à diviser par 10, 100 ou 1 000.";
    } else {
      const dec = pick([0.1, 0.01, 0.001]);
      const smallBase = randInt(2, 85) / pick([1, 10]);
      ans = smallBase / dec;
      questionLatex = `${fmt(smallBase)} \\div ${fmt(dec)} =`;
      hint = "Diviser par 0,1, 0,01 ou 0,001 revient à multiplier par 10, 100 ou 1 000.";
    }
    distractors = uniqueDistractors(normAns(ans), [ans * 10, ans / 10, ans * 100, ans / 100]);
  };

  const buildHole = () => {
    const holeType = pick(['mul_factor', 'div_factor', 'mul_start', 'div_start']);
    const start = randInt(12, 485) / pick([1, 10, 100]);
    const bigF = pick([10, 100, 1000]);
    const smallF = pick([0.1, 0.01, 0.001]);

    if (holeType === 'mul_factor') {
      const f = pick([bigF, smallF]);
      const res = start * f;
      ans = f;
      questionLatex = `${fmt(start)} \\times \\ldots = ${fmt(res)}`;
      hint = "Observe de combien de rangs et dans quel sens la virgule s'est déplacée.";
    } else if (holeType === 'div_factor') {
      const f = pick([bigF, smallF]);
      const res = start / f;
      ans = f;
      questionLatex = `${fmt(start)} \\div \\ldots = ${fmt(res)}`;
      hint = "Compare le nombre de départ et le résultat : si le résultat est plus grand, on divise par 0,1, 0,01 ou 0,001.";
    } else if (holeType === 'mul_start') {
      const f = pick([bigF, smallF]);
      const res = start * f;
      ans = start;
      questionLatex = `\\ldots \\times ${fmt(f)} = ${fmt(res)}`;
      hint = "Pour retrouver le nombre de départ, effectue l'opération inverse sur le résultat.";
    } else {
      const f = pick([bigF, smallF]);
      const res = start / f;
      ans = start;
      questionLatex = `\\ldots \\div ${fmt(f)} = ${fmt(res)}`;
      hint = "Pour retrouver le nombre de départ, multiplie le résultat par le diviseur.";
    }
    distractors = uniqueDistractors(normAns(ans), [ans * 10, ans / 10, ans * 100, ans / 100]);
  };

  if (level === 1) {
    buildShift('mul_10_100');
  } else if (level === 2) {
    buildShift('mul_10_100_1000');
  } else if (level === 3) {
    buildShift('div_10_100_1000');
  } else if (level === 4) {
    buildShift('mul_dec');
  } else if (level === 5) {
    buildShift('div_dec');
  } else if (level === 6) {
    buildHole();
  } else {
    // Palier 7 : Mix complet (glissements + opérations à trous)
    const choice = pick([
      'mul_10_100_1000',
      'div_10_100_1000',
      'mul_dec',
      'div_dec',
      'hole',
      'hole'
    ]);
    if (choice === 'hole') buildHole();
    else buildShift(choice);
  }

  return {
    skillId: 'num_1c',
    level,
    type: 'input',
    questionLatex,
    answer: normAns(ans),
    acceptedForms: decimalAccepted(ans),
    distractors,
    hint
  };
}
/**
 * num_2 : Relatifs : Addition & Soustraction (4 paliers)
 * 1 : Même signe
 * 2 : Signes contraires
 * 3 : Soustraction d'un négatif -(-a)
 * 4 : Sommes algébriques de 3 ou 4 termes
 */
export function gen_num_2(level = 1) {
  let ans, questionLatex, distractors, hint;

  if (level === 1) {
    const a = randInt(-14, -2);
    const b = randInt(2, 12);
    ans = a - b;
    questionLatex = pick([true, false])
      ? `${a} - ${b} =`
      : `${a} + (-${b}) =`;
    distractors = uniqueDistractors(normAns(ans), [-ans, Math.abs(a) - b, ans + 2]);
    hint = "Les deux nombres ont le même signe : additionne leurs distances à zéro et garde le signe commun.";
  } else if (level === 2) {
    const a = randInt(-12, 12);
    if (a === 0) return gen_num_2(2);
    const b = randInt(2, 15);
    if (a < 0) {
      ans = a + b;
      questionLatex = `${a} + ${b} =`;
    } else {
      ans = a - b;
      questionLatex = `${a} - ${b} =`;
    }
    distractors = uniqueDistractors(normAns(ans), [-ans, Math.abs(a) + b, ans + 1]);
    hint = "Les signes sont contraires : calcule l'écart entre les deux et garde le signe du plus éloigné de 0.";
  } else if (level === 3) {
    const a = randInt(-12, 12);
    const b = randInt(-12, -1);
    ans = a - b;
    questionLatex = `${a} - (${b}) =`;
    distractors = uniqueDistractors(normAns(ans), [a + b, -ans, ans + 2]);
    hint = "Soustraire un nombre négatif revient à ajouter son opposé : -(-a) devient +a.";
  } else {
    const a = randInt(-8, 8);
    const b = randInt(-8, 8);
    const c = randInt(-8, 8);
    const d = pick([0, randInt(-6, 6)]);
    const terms = d === 0 ? [a, b, c] : [a, b, c, d];
    ans = terms.reduce((acc, v) => acc + v, 0);
    const expr = terms
      .map((t, i) => (i === 0 ? `${t}` : t >= 0 ? `+ ${t}` : `- ${Math.abs(t)}`))
      .join(' ');
    questionLatex = `${expr} =`;
    distractors = uniqueDistractors(normAns(ans), [-ans, ans + 2, ans - 2]);
    hint = "Regroupe tous les termes positifs d'un côté et tous les termes négatifs de l'autre avant de conclure.";
  }

  return {
    skillId: 'num_2',
    level,
    type: 'input',
    questionLatex,
    answer: normAns(ans),
    acceptedForms: [normAns(ans)],
    distractors,
    hint
  };
}

/**
 * num_droite_2 : Ordre & Distance entre relatifs (5 paliers)
 * 1 : Comparer deux entiers relatifs
 * 2 : Comparer deux décimaux relatifs
 * 3 : Distance entre deux entiers de même signe
 * 4 : Distance entre un négatif et un positif (passage par 0 garanti)
 * 5 : Synthèse (comparaison + distance, entiers et décimaux, 50% de passage par 0)
 */
export function gen_num_droite_2(level = 1) {
  const effectiveLevel =
    level === 5 ? pick([1, 2, 3, 4]) : level; // 50 % d'accent sur le passage par 0 en synthèse

  if (effectiveLevel === 1) {
    let a = randInt(-20, 15);
    let b = randInt(-20, 15);
    while (a === b) b = randInt(-20, 15);
    const ans = a < b ? '<' : '>';
    return {
      skillId: 'num_droite_2',
      level,
      type: 'mcq',
      questionLatex: `${a} \\quad \\ldots \\quad ${b}`,
      answer: ans,
      acceptedForms: [ans],
      distractors: [ans === '<' ? '>' : '<', '='],
      hint: "Sur la droite graduée, le nombre le plus petit est toujours situé le plus à gauche."
    };
  }

  if (effectiveLevel === 2) {
    const base = randInt(-12, 8);
    const sameInt = pick([true, true, false]);
    let a, b;
    if (sameInt) {
      const d1 = pick([1, 2, 3, 4, 5, 6, 7, 8, 9]) / 10;
      const d2 = (Math.round(d1 * 10) * 10 + pick([2, 5, 8, -2, -5, -8])) / 100;
      a = Number((base + d1).toFixed(2));
      b = Number((base + d2).toFixed(2));
    } else {
      a = Number((randInt(-150, 100) / 10).toFixed(1));
      b = Number((randInt(-150, 100) / 10).toFixed(1));
    }
    if (a === b) b = Number((a + 0.1).toFixed(2));
    const ans = a < b ? '<' : '>';
    return {
      skillId: 'num_droite_2',
      level,
      type: 'mcq',
      questionLatex: `${fmt(a)} \\quad \\ldots \\quad ${fmt(b)}`,
      answer: ans,
      acceptedForms: [ans],
      distractors: [ans === '<' ? '>' : '<', '='],
      hint: "Compare d'abord les dixièmes, et rappelle-toi que chez les négatifs l'ordre est inversé."
    };
  }

  if (effectiveLevel === 3) {
    const sameNeg = pick([true, false]);
    let a, b;
    if (sameNeg) {
      a = randInt(-20, -1);
      b = randInt(-20, -1);
    } else {
      a = randInt(1, 20);
      b = randInt(1, 20);
    }
    while (a === b) b = sameNeg ? randInt(-20, -1) : randInt(1, 20);
    const ans = Math.abs(b - a);
    return {
      skillId: 'num_droite_2',
      level,
      type: 'input',
      questionLatex: `\\text{Distance entre } ${a} \\text{ et } ${b} \\text{ :}`,
      answer: normAns(ans),
      acceptedForms: decimalAccepted(ans),
      distractors: uniqueDistractors(normAns(ans), [ans + 1, Math.abs(a) + Math.abs(b), Math.max(0, ans - 1)]),
      hint: "Les deux nombres ont le même signe : la distance est la différence entre la plus grande et la plus petite valeur."
    };
  }

  // Palier 4 (et partie distance de la synthèse) : passage par 0 garanti
  const useDec = level === 5 && pick([true, false]);
  let neg, pos;
  if (useDec) {
    neg = -randInt(5, 85) / 10;
    pos = randInt(5, 85) / 10;
  } else {
    neg = -randInt(1, 18);
    pos = randInt(1, 18);
  }
  const [a, b] = pick([true, false]) ? [neg, pos] : [pos, neg];
  const ans = Number(Math.abs(b - a).toFixed(2));
  const wrongDiff = Number(Math.abs(Math.abs(b) - Math.abs(a)).toFixed(2));

  return {
    skillId: 'num_droite_2',
    level,
    type: 'input',
    questionLatex: `\\text{Distance entre } ${fmt(a)} \\text{ et } ${fmt(b)} \\text{ :}`,
    answer: normAns(ans),
    acceptedForms: decimalAccepted(ans),
    distractors: uniqueDistractors(normAns(ans), [wrongDiff, ans + 1, ans - 1]),
    hint: `Les deux nombres sont de signes contraires : additionne la distance de ${fmt(a)} à 0 et la distance de 0 à ${fmt(b)}.`
  };
}

/**
 * num_1d : Ordres de grandeur (4 paliers)
 * 1 : Additions et soustractions (entiers & décimaux)
 * 2 : Multiplications (entiers & décimaux > 1, mélange de tailles)
 * 3 : Multiplications par un nombre < 1 ET divisions (plus grand / plus petit)
 * 4 : Synthèse complète (toutes opérations, distracteurs en ×10 / ÷10)
 */
export function gen_num_1d(level = 1) {
  const effectiveLevel = level === 4 ? pick([1, 2, 3, 2, 3]) : level;

  let questionLatex = '';
  let ans = 0;
  let distractors = [];
  let hint = '';

  if (effectiveLevel === 1) {
    // Additions et soustractions variées
    const isSub = pick([true, false]);
    const useDec = pick([true, false]);
    if (useDec) {
      const aRound = pick([10, 15, 20, 25, 30, 50]);
      const bRound = pick([4, 5, 6, 8, 10, 12]);
      const a = Number((aRound + pick([-0.2, -0.1, 0.1, 0.2, -0.05])).toFixed(2));
      const b = Number((bRound + pick([-0.2, -0.1, 0.1, 0.2, 0.05])).toFixed(2));
      ans = isSub ? aRound - bRound : aRound + bRound;
      questionLatex = `${fmt(a)} ${isSub ? '-' : '+'} ${fmt(b)} \\approx`;
      distractors = uniqueDistractors(normAns(ans), [ans * 10, ans + 5, Math.max(1, ans - 5)]);
    } else {
      const aRound = pick([200, 300, 400, 500, 800, 1000]);
      const bRound = pick([100, 150, 200, 300, 400]);
      const a = aRound + pick([-12, -8, -4, 3, 7, 11]);
      const b = bRound + pick([-9, -5, 4, 8, 13]);
      ans = isSub ? aRound - bRound : aRound + bRound;
      questionLatex = `${a} ${isSub ? '-' : '+'} ${b} \\approx`;
      distractors = uniqueDistractors(normAns(ans), [ans * 10, Math.round(ans / 10), ans + 100]);
    }
    hint = "Arrondis d'abord chaque nombre au plus proche (dizaine, centaine ou entier), puis effectue l'opération.";
  } else if (effectiveLevel === 2) {
    // Multiplications avec facteurs > 1 (entiers et décimaux)
    const mode = pick(['two_ints', 'dec_times_int', 'two_decs']);
    if (mode === 'two_ints') {
      const aRound = pick([20, 30, 40, 50, 60, 80]);
      const bRound = pick([10, 20, 30, 40, 50]);
      const a = aRound + pick([-2, -1, 1, 2]);
      const b = bRound + pick([-2, -1, 1, 2]);
      ans = aRound * bRound;
      questionLatex = `${a} \\times ${b} \\approx`;
      distractors = uniqueDistractors(normAns(ans), [ans * 10, Math.round(ans / 10), ans + bRound * 10]);
    } else if (mode === 'dec_times_int') {
      const aRound = pick([2, 3, 4, 5, 6, 8]);
      const bRound = pick([20, 30, 40, 50, 100]);
      const a = Number((aRound + pick([-0.2, -0.1, 0.1, 0.2])).toFixed(1));
      const b = bRound + pick([-2, -1, 1, 2]);
      ans = aRound * bRound;
      questionLatex = `${fmt(a)} \\times ${b} \\approx`;
      distractors = uniqueDistractors(normAns(ans), [ans * 10, Math.round(ans / 10), ans * 2]);
    } else {
      const aRound = pick([4, 5, 6, 8, 10, 20]);
      const bRound = pick([2, 3, 4, 5, 6]);
      const a = Number((aRound + pick([-0.2, -0.1, 0.1, 0.2])).toFixed(1));
      const b = Number((bRound + pick([-0.2, -0.1, 0.1, 0.2])).toFixed(1));
      ans = aRound * bRound;
      questionLatex = `${fmt(a)} \\times ${fmt(b)} \\approx`;
      distractors = uniqueDistractors(normAns(ans), [ans * 10, Number((ans / 10).toFixed(1)), ans + 10]);
    }
    hint = "Arrondis les deux facteurs pour multiplier mentalement, puis vérifie le nombre de zéros.";
  } else {
    // Multiplications par un nombre < 1 ET divisions (pour casser l'automatisme)
    const mode = pick(['mul_lt1', 'div_int', 'div_lt1']);
    if (mode === 'mul_lt1') {
      const [fRound, fReal] = pick([
        [0.5, pick([0.48, 0.49, 0.51, 0.52])],
        [0.25, pick([0.24, 0.26])],
        [0.1, pick([0.09, 0.11])]
      ]);
      const baseRound = pick([20, 40, 60, 80, 100, 120]);
      const base = baseRound + pick([-2, -1, 1, 2]);
      ans = baseRound * fRound;
      const [a, b] = pick([true, false]) ? [base, fReal] : [fReal, base];
      questionLatex = `${fmt(a)} \\times ${fmt(b)} \\approx`;
      distractors = uniqueDistractors(normAns(ans), [ans * 10, Number((ans / 10).toFixed(1)), baseRound * 2]);
      hint = "Multiplier par ~0,5 donne la moitié, par ~0,25 le quart, et par ~0,1 le dixième.";
    } else if (mode === 'div_int') {
      const q = pick([5, 10, 15, 20, 30, 40]);
      const dRound = pick([4, 5, 6, 8, 10, 20]);
      const aRound = q * dRound;
      const a = aRound + pick([-2, -1, 1, 2]);
      const d = dRound + pick([-0.2, -0.1, 0.1, 0.2]);
      ans = q;
      questionLatex = `${a} \\div ${fmt(d)} \\approx`;
      distractors = uniqueDistractors(normAns(ans), [ans * 10, Number((ans / 10).toFixed(1)), Math.max(1, ans - 5)]);
      hint = "Arrondis le dividende et le diviseur pour estimer combien de fois le diviseur tient dans le dividende.";
    } else {
      // Diviser par ~0,5 ou ~0,25 agrandit le résultat
      const [dRound, dReal, mult] = pick([
        [0.5, pick([0.49, 0.51]), 2],
        [0.25, pick([0.24, 0.26]), 4]
      ]);
      const aRound = pick([10, 15, 20, 30, 40, 50]);
      const a = aRound + pick([-1, 0, 1]);
      ans = aRound * mult;
      questionLatex = `${a} \\div ${fmt(dReal)} \\approx`;
      distractors = uniqueDistractors(normAns(ans), [Math.round(aRound / mult), ans * 10, Math.round(ans / 10)]);
      hint = "Attention : diviser par un nombre proche de 0,5 (ou 0,25) revient à multiplier par 2 (ou par 4).";
    }
  }

  return {
    skillId: 'num_1d',
    level,
    type: 'mcq',
    questionLatex,
    answer: normAns(ans),
    acceptedForms: decimalAccepted(ans),
    distractors,
    hint
  };
}
/**
 * num_1e : Décimaux : Addition & Soustraction (4 paliers)
 * 1 : Compléments à 1 (dixièmes)
 * 2 : Compléments à 1 (centièmes) et à l'entier supérieur
 * 3 : Additions de décimaux simples
 * 4 : Soustractions d'un décimal
 */
export function gen_num_1e(level = 1) {
  let ans, questionLatex, distractors, hint;

  if (level === 1) {
    const a = randInt(1, 9) / 10;
    ans = 1 - a;
    questionLatex = `${fmt(a)} + \\ldots = 1`;
    distractors = uniqueDistractors(normAns(ans), [ans + 0.1, ans - 0.1, Number((1 - a * 10).toFixed(1))]);
    hint = "Pense aux compléments à 10, mais avec des dixièmes (0,1 ; 0,2 ; ...).";
  } else if (level === 2) {
    if (pick([true, false])) {
      const a = randInt(11, 89) / 100;
      ans = 1 - a;
      questionLatex = `${fmt(a)} + \\ldots = 1`;
    } else {
      const ent = randInt(1, 6);
      const dec = randInt(1, 9) / 10;
      ans = 1 - dec;
      questionLatex = `${fmt(ent + dec)} + \\ldots = ${ent + 1}`;
    }
    distractors = uniqueDistractors(normAns(ans), [ans + 0.1, ans - 0.1, ans + 0.01]);
    hint = "Complète d'abord les centièmes jusqu'à 10, puis les dixièmes jusqu'à l'unité entière.";
  } else if (level === 3) {
    const a = randInt(12, 48) / 10;
    const b = randInt(4, 19) / 10;
    ans = a + b;
    questionLatex = `${fmt(a)} + ${fmt(b)} =`;
    distractors = uniqueDistractors(normAns(ans), [ans + 0.1, ans - 0.1, ans + 1]);
    hint = "Aligne mentalement les unités avec les unités et les dixièmes avec les dixièmes.";
  } else {
    if (pick([true, false])) {
      const a = pick([1, 2, 5, 10]);
      const b = randInt(15, 85) / 100;
      ans = a - b;
      questionLatex = `${a} - ${fmt(b)} =`;
    } else {
      const a = randInt(25, 65) / 10;
      const b = pick([0.25, 0.5, 0.75, 1.25]);
      ans = a - b;
      questionLatex = `${fmt(a)} - ${fmt(b)} =`;
    }
    distractors = uniqueDistractors(normAns(ans), [ans + 0.1, ans - 0.1, ans + 1]);
    hint = "Passe par l'entier inférieur ou complète à partir du nombre qu'on soustrait.";
  }

  return {
    skillId: 'num_1e',
    level,
    type: 'input',
    questionLatex,
    answer: normAns(ans),
    acceptedForms: decimalAccepted(ans),
    distractors,
    hint
  };
}
/**
 * num_4 : Priorités opératoires - Positifs (4 paliers)
 * 1 : Sans parenthèses (+ / - et ×)
 * 2 : Sans parenthèses (avec division)
 * 3 : Parenthèses simples
 * 4 : Parenthèses et opérations combinées
 */
export function gen_num_4(level = 1) {
  let ans, questionLatex, distractors, hint;

  if (level === 1) {
    const a = randInt(2, 12);
    const b = randInt(2, 8);
    const c = randInt(2, 8);
    if (pick([true, false])) {
      ans = a + b * c;
      questionLatex = `${a} + ${b} \\times ${c} =`;
      distractors = uniqueDistractors(normAns(ans), [(a + b) * c, ans + 2, ans - 2]);
    } else {
      const start = b * c + randInt(2, 15);
      ans = start - b * c;
      questionLatex = `${start} - ${b} \\times ${c} =`;
      distractors = uniqueDistractors(normAns(ans), [(start - b) * c, ans + b, ans - c]);
    }
    hint = "La multiplication est prioritaire sur l'addition et la soustraction.";
  } else if (level === 2) {
    const c = randInt(2, 6);
    const q = randInt(2, 9);
    const b = c * q;
    const a = q + randInt(3, 18);
    ans = a - q;
    questionLatex = `${a} - ${b} \\div ${c} =`;
    distractors = uniqueDistractors(normAns(ans), [a + q, ans + 1, ans - 1]);
    hint = "La division est prioritaire sur l'addition et la soustraction.";
  } else if (level === 3) {
    const a = randInt(2, 6);
    const b = randInt(2, 8);
    const c = randInt(2, 8);
    ans = a * (b + c);
    questionLatex = `${a} \\times (${b} + ${c}) =`;
    distractors = uniqueDistractors(normAns(ans), [a * b + c, a + b * c, ans + a]);
    hint = "Calcule d'abord l'intérieur des parenthèses.";
  }  else if (level === 4) {
    // Priorité des carrés et piège classique -a² vs (-a)²
    const pattern = pick([1, 2, 3]);
    const a = randInt(2, 6);
    if (pattern === 1) {
      ans = -(a * a);
      questionLatex = `-${a}^2 =`;
      hint = "Sans parenthèses, le carré ne s'applique qu'au nombre : -(a²).";
    } else if (pattern === 2) {
      ans = a * a;
      questionLatex = `(-${a})^2 =`;
      hint = "Avec les parenthèses, c'est tout le nombre négatif qui est mis au carré.";
    } else {
      const k = randInt(2, 5);
      const b = randInt(1, 8);
      ans = b + k * (a * a);
      questionLatex = `${b} + ${k} \\times ${a}^2 =`;
      hint = "Le carré est prioritaire sur la multiplication et l'addition.";
    }
  } else {
    // Palier 5 : enchaînements complets (relatifs, parenthèses & carrés)
    const pattern = pick([1, 2, 3]);
    if (pattern === 1) {
      const a = randInt(4, 15);
      const b = randInt(2, 6);
      const c = randInt(1, 5);
      const d = randInt(c + 1, c + 6);
      ans = a - b * (c - d);
      questionLatex = `${a} - ${b} \\times (${c} - ${d}) =`;
      hint = 'Calcule (c - d), multiplie par b en faisant attention au signe -, puis effectue la soustraction.';
    } else if (pattern === 2) {
      const a = randInt(-5, -2);
      const c = randInt(2, 5);
      const d = randInt(2, 6);
      ans = a * a - c * d;
      questionLatex = `(${a})^2 - ${c} \\times ${d} =`;
      hint = 'Calcule d’abord le carré et la multiplication séparément avant de soustraire.';
    } else {
      const a = randInt(2, 5);
      const b = randInt(1, 6);
      const c = randInt(2, 4);
      ans = -(a * a) + b * c;
      questionLatex = `-${a}^2 + ${b} \\times ${c} =`;
      hint = 'Calcule -a² (négatif) puis le produit, avant d’additionner.';
    }
  }

  return {
    skillId: 'num_4',
    level,
    type: 'input',
    questionLatex,
    answer: normAns(ans),
    acceptedForms: [normAns(ans)],
    distractors,
    hint
  };
}

/**
 * num_3 : Relatifs : Multiplication & Division (4 paliers)
 * 1 : Produits de 2 relatifs
 * 2 : Quotients exacts de 2 relatifs
 * 3 : Produits de 3 ou 4 facteurs
 * 4 : Signe des puissances simples (-a)², -a², (-a)³
 */
export function gen_num_3(level = 1) {
  let ans, questionLatex, distractors, hint;

  if (level === 1) {
    let a = randInt(-9, 9);
    let b = randInt(-9, 9);
    if (a === 0) a = -4;
    if (b === 0) b = -3;
    if (a > 0 && b > 0) a = -a;
    ans = a * b;
    questionLatex = `${parenIfNeg(a)} \\times ${parenIfNeg(b)} =`;
    distractors = uniqueDistractors(normAns(ans), [-ans, ans + a, ans - a]);
    hint = "Deux signes identiques donnent +, deux signes contraires donnent -.";
  } else if (level === 2) {
    let b = randInt(-8, 8);
    if (b === 0) b = -3;
    let q = randInt(-9, 9);
    if (q === 0) q = 4;
    if (b > 0 && q > 0) b = -b;
    const a = b * q;
    ans = q;
    questionLatex = `${parenIfNeg(a)} \\div ${parenIfNeg(b)} =`;
    distractors = uniqueDistractors(normAns(ans), [-ans, ans + 1, ans - 1]);
    hint = "La règle des signes est identique pour la division et la multiplication.";
  } else if (level === 3) {
    const a = pick([-2, -3, -4, 2, 3]);
    const b = pick([-2, -3, 2, 3, -1]);
    const c = pick([-2, -3, -4, 2]);
    ans = a * b * c;
    questionLatex = `${parenIfNeg(a)} \\times ${parenIfNeg(b)} \\times ${parenIfNeg(c)} =`;
    distractors = uniqueDistractors(normAns(ans), [-ans, ans + 2, ans - 2]);
    hint = "Compte le nombre de facteurs négatifs : pair donne +, impair donne -.";
  } else {
    const a = randInt(2, 5);
    const mode = pick(['paren_sq', 'no_paren_sq', 'paren_cube']);
    if (mode === 'paren_sq') {
      ans = a * a;
      questionLatex = `(-${a})^2 =`;
      hint = "Les parenthèses incluent le signe moins : (-a) × (-a) est positif.";
    } else if (mode === 'no_paren_sq') {
      ans = -(a * a);
      questionLatex = `-${a}^2 =`;
      hint = "Sans parenthèses, le carré ne s'applique qu'au nombre : -(a × a) reste négatif.";
    } else {
      ans = -(a * a * a);
      questionLatex = `(-${a})^3 =`;
      hint = "Un produit de 3 facteurs négatifs est négatif.";
    }
    distractors = uniqueDistractors(normAns(ans), [-ans, a * 2, -(a * 2)]);
  }

  return {
    skillId: 'num_3',
    level,
    type: 'input',
    questionLatex,
    answer: normAns(ans),
    acceptedForms: [normAns(ans)],
    distractors,
    hint
  };
}
/**
 * num_droite_dec : Droite graduée - Décimaux (6 paliers)
 * Fenêtres décalées, exactement 2 repères visibles, cible jamais étiquetée.
 */
export function gen_num_droite_dec(level = 1) {
  // On inclut bien le palier 1 dans la synthèse pour garder des positifs
  const effectiveLevel = level === 6 ? pick([1, 2, 3, 4, 5]) : level;
  const mode = pick(['read', 'place']);
  const totalIntervals = 10;

  let step = 0.1;
  let min = 0;
  let idx1 = 0;
  let idx2 = 10;

  if (effectiveLevel === 1) {
    step = 0.1;
    min = randInt(0, 8);
    idx1 = 0;
    idx2 = pick([5, 10]);
  } else if (effectiveLevel === 2) {
    step = 0.1;
    min = randInt(-6, -1); // Fenêtre négative ou mixte
    idx1 = 0;
    idx2 = pick([5, 10]);
  } else if (effectiveLevel === 3) {
    step = pick([0.5, 0.25]);
    min = pick([true, false]) ? randInt(0, 6) : randInt(-5, -1);
    const gap = step === 0.25 ? pick([4, 8]) : pick([2, 4, 6]);
    idx1 = randInt(0, totalIntervals - gap);
    idx2 = idx1 + gap;
  } else if (effectiveLevel === 4) {
    step = 0.2;
    min = pick([true, false]) ? randInt(0, 8) : randInt(-6, -1);
    const gap = pick([5, 10]);
    idx1 = 0;
    idx2 = gap;
  } else {
    // Palier 5 : centièmes (50 % positifs / 50 % négatifs)
    step = pick([0.01, 0.05]);
    const base = pick([true, false]) ? randInt(0, 6) : randInt(-5, -1);
    const tenth = randInt(0, 9) / 10;
    min = Number((base + tenth).toFixed(2));
    idx1 = 0;
    idx2 = pick([5, 10]);
  }

  const roundVal = (v) => Number(v.toFixed(4));
  const max = roundVal(min + totalIntervals * step);
  const label1 = roundVal(min + idx1 * step);
  const label2 = roundVal(min + idx2 * step);
  const visibleLabels = [label1, label2];

  const possibleIndices = [];
  for (let i = 0; i <= totalIntervals; i++) {
    if (i !== idx1 && i !== idx2) possibleIndices.push(i);
  }
  const targetIdx = pick(possibleIndices);
  const target = roundVal(min + targetIdx * step);

  const questionLatex =
    mode === 'read'
      ? `\\text{Quelle est l'abscisse du point } A \\text{ ?}`
      : `\\text{Place le point } A \\text{ d'abscisse } ${fmt(target)}`;

  return {
    skillId: 'num_droite_dec',
    level,
    type: mode === 'place' ? 'interactive_line' : 'input',
    questionLatex,
    answer: normAns(target),
    acceptedForms: decimalAccepted(target),
    distractors: uniqueDistractors(normAns(target), [
      roundVal(target + step),
      roundVal(target - step),
      roundVal(target + 2 * step)
    ]),
    visual: {
      kind: 'number_line',
      mode,
      min,
      max,
      step,
      visibleLabels,
      targetValue: target
    },
    hint: `Entre ${fmt(label1)} et ${fmt(label2)}, il y a ${idx2 - idx1} intervalles : calcule la valeur d'une graduation.`
  };
}
// Mémoire du sac de tirage par palier du Boss (évite les répétitions et garantit l'exhaustivité)
const bossBags = { 1: [], 2: [], 3: [] };

function drawFromBag(level, pool) {
  if (!bossBags[level] || bossBags[level].length === 0) {
    // On remplit le sac puis on le mélange (Fisher-Yates)
    const fresh = [...pool];
    for (let i = fresh.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [fresh[i], fresh[j]] = [fresh[j], fresh[i]];
    }
    bossBags[level] = fresh;
  }
  return bossBags[level].pop()();
}

/**
 * num_5 : Boss de l'Île 1 — Synthèse exhaustive (3 paliers)
 * Utilise un sac de tirage mélangé pour garantir que toutes les compétences passent.
 */
export function gen_num_5(level = 1) {
  const poolCalc = [
    () => gen_num_1c(6), // Opérations à trous (glissement)
    () => gen_num_1c(7), // Mix glissements
    () => gen_num_1e(3), // Additions décimales
    () => gen_num_1e(4), // Soustractions décimales
    () => gen_num_1d(4)  // Ordres de grandeur variés
  ];
  if (typeof gen_num_1a === 'function') poolCalc.push(() => gen_num_1a(3));
  if (typeof gen_num_1b === 'function') poolCalc.push(() => gen_num_1b(3));

  const poolRelatifs = [
    () => gen_num_droite_1(8),    // Droite graduée : entiers
    () => gen_num_droite_dec(6),  // Droite graduée : décimaux
    () => gen_num_droite_2(5)     // Ordre & Distance
  ];
  if (typeof gen_num_2 === 'function') poolRelatifs.push(() => gen_num_2(3));
  if (typeof gen_num_3 === 'function') poolRelatifs.push(() => gen_num_3(3));
  if (typeof gen_num_4 === 'function') {
    poolRelatifs.push(() => gen_num_4(4)); // Priorité des carrés (-a² vs (-a)²)
    poolRelatifs.push(() => gen_num_4(5)); // Enchaînements complets
  }

  // Palier 3 (Défi Boss complet) : exactement 1 représentation de chaque grande famille
  const poolBoss = [
    () => gen_num_1c(7),
    () => gen_num_1e(4),
    () => gen_num_1d(4),
    () => gen_num_droite_1(8),
    () => gen_num_droite_dec(6),
    () => gen_num_droite_2(5)
  ];
  if (typeof gen_num_2 === 'function') poolBoss.push(() => gen_num_2(3));
  if (typeof gen_num_3 === 'function') poolBoss.push(() => gen_num_3(3));
  if (typeof gen_num_4 === 'function') {
    poolBoss.push(() => gen_num_4(4)); // Carrés
    poolBoss.push(() => gen_num_4(5)); // Enchaînements complets
  }

  const q =
    level === 1
      ? drawFromBag(1, poolCalc)
      : level === 2
        ? drawFromBag(2, poolRelatifs)
        : drawFromBag(3, poolBoss);

  return {
    ...q,
    skillId: 'num_5',
    level
  };
}

// --- REGISTRE CENTRAL DE L'ÎLE 1 ---

export const ILE1_GENERATORS = {
  num_1a: gen_num_1a,
  num_1b: gen_num_1b,
  num_droite_1: gen_num_droite_1,
  num_droite_dec: gen_num_droite_dec,
  num_1c: gen_num_1c,
  num_1e: gen_num_1e,
  num_2: gen_num_2,
  num_droite_2: gen_num_droite_2,
  num_1d: gen_num_1d,
  num_4: gen_num_4,
  num_3: gen_num_3,
  num_5: gen_num_5
};

/**
 * Fonction utilitaire unique appelée par le moteur de quiz
 * @param {string} skillId - Ex: "num_1b"
 * @param {number} level - palier interne (1 à 6 selon le nœud)
 */
export function generateIle1Question(skillId, level = 1) {
  const fn = ILE1_GENERATORS[skillId];
  if (!fn) {
    throw new Error(`Générateur introuvable pour la compétence : ${skillId}`);
  }
  return fn(level);
}