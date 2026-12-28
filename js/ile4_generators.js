/**
 * js/ile4_generators.js
 * Générateurs d'exercices pour l'Île 4 : Proportions & Évolutions (12 nœuds)
 * - Taux variés (randInt + anti-répétition)
 * - Énoncés concrets explicites découpés via \begin{gathered}...\end{gathered}
 * - Respecte le contrat exact de ile1 / ile3 / ile5
 */

// --- UTILITAIRES INTERNES ---

const lastByKey = new Map();

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randIntNoRepeat(key, min, max) {
  if (min >= max) return min;
  const prev = lastByKey.get(key);
  let val = randInt(min, max);
  let tries = 0;
  while (val === prev && tries < 10) {
    val = randInt(min, max);
    tries++;
  }
  lastByKey.set(key, val);
  return val;
}

function pick(arr) {
  return arr[randInt(0, arr.length - 1)];
}

function pickNoRepeat(key, arr) {
  if (arr.length <= 1) return arr[0];
  const prev = lastByKey.get(key);
  let val = pick(arr);
  let tries = 0;
  while (val === prev && tries < 10) {
    val = pick(arr);
    tries++;
  }
  lastByKey.set(key, val);
  return val;
}

function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    [x, y] = [y, x % y];
  }
  return x || 1;
}

function roundTo(val, decimals = 2) {
  const f = 10 ** decimals;
  return Math.round((val + Number.EPSILON) * f) / f;
}

function fmtFR(val, maxDecimals = 4) {
  return String(roundTo(val, maxDecimals)).replace('.', ',');
}

function fmtEN(val, maxDecimals = 4) {
  return String(roundTo(val, maxDecimals));
}

function fmtTex(val, maxDecimals = 4) {
  return String(roundTo(val, maxDecimals)).replace('.', '{,}');
}

function fmtIntTex(n) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
}

/** Emballe plusieurs lignes LaTeX pour éviter tout débordement horizontal */
function lines(...rows) {
  if (rows.length === 1) return rows[0];
  return `\\begin{gathered} ${rows.join(' \\\\ ')} \\end{gathered}`;
}

function numForms(val, maxDecimals = 4) {
  const en = fmtEN(val, maxDecimals);
  const fr = fmtFR(val, maxDecimals);
  return en === fr ? [en] : [en, fr];
}

function pctForms(pctVal, maxDecimals = 2) {
  const r = roundTo(pctVal, maxDecimals);
  const en = fmtEN(r, maxDecimals);
  const fr = fmtFR(r, maxDecimals);
  const set = new Set([en, fr, `${en}%`, `${fr}%`, `${en} %`, `${fr} %`]);
  if (r > 0) {
    set.add(`+${en}`);
    set.add(`+${fr}`);
    set.add(`+${en}%`);
    set.add(`+${fr}%`);
    set.add(`+${en} %`);
    set.add(`+${fr} %`);
  }
  return [...set];
}

function fracForms(num, den) {
  const d = gcd(num, den);
  const n = num / d;
  const m = den / d;
  const set = new Set([`${n}/${m}`, `\\frac{${n}}{${m}}`, `\\dfrac{${n}}{${m}}`]);
  if (m === 1) set.add(String(n));
  return [...set];
}

// --- 1. PROPORTIONNALITÉ & QUATRIÈME PROPORTIONNELLE (p4_quatrieme) ---

function genQuatrieme(level) {
  if (level === 1) {
    if (Math.random() < 0.55) {
      const k = pickNoRepeat('q1_k', [1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7]);
      const x1 = randInt(2, 8);
      const x2 = x1 + randInt(2, 6);
      const y1 = roundTo(x1 * k, 2);
      const y2 = roundTo(x2 * k, 2);
      return {
        type: 'input',
        inputMode: 'text',
        questionLatex: lines(
          `\\text{Tableau de proportionnalité :}`,
          `${fmtTex(x1)} \\to ${fmtTex(y1)} \\quad \\text{et} \\quad ${fmtTex(x2)} \\to ${fmtTex(y2)}`,
          `\\text{Quel est le coefficient multiplicateur ?}`
        ),
        answer: fmtFR(k, 2),
        acceptedForms: numForms(k, 2),
        hint: `Divise la valeur d'arrivée par la valeur de départ.`,
        explanation: `On calcule k = ${fmtFR(y1)} ÷ ${fmtFR(x1)} = ${fmtFR(k)} (vérification : ${fmtFR(x2)} × ${fmtFR(k)} = ${fmtFR(y2)}).`
      };
    }
    const k = pickNoRepeat('q1_k2', [2, 3, 4, 5, 6]);
    const x1 = randInt(2, 6);
    const x2 = x1 + randInt(2, 5);
    const y1 = x1 * k;
    const y2 = x2 * k;
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: lines(
        `\\text{Situation de proportionnalité :}`,
        `${x1} \\to ${y1}`,
        `${x2} \\to \\text{?}`
      ),
      answer: String(y2),
      acceptedForms: numForms(y2, 0),
      hint: `Trouve d'abord par combien on multiplie ${x1} pour obtenir ${y1}.`,
      explanation: `Coefficient : ${y1} ÷ ${x1} = ${k}. Pour ${x2}, on calcule ${x2} × ${k} = ${y2}.`
    };
  }

  if (level === 2) {
    const k = randIntNoRepeat('q2_k', 2, 9);
    const a = randInt(2, 9);
    let b = randInt(3, 13);
    if (b === a) b += 2;
    const c = a * k;
    const d = b * k;
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: lines(
        `\\text{Trouve la quatrième proportionnelle } x :`,
        `\\frac{${a}}{${c}} = \\frac{${b}}{x}`
      ),
      answer: String(d),
      acceptedForms: numForms(d, 0),
      hint: `Produit en croix : x = (${b} × ${c}) ÷ ${a}.`,
      explanation: `x = (${b} × ${c}) ÷ ${a} = ${b * c} ÷ ${a} = ${d} (on multiplie aussi la ligne du haut par ${k}).`
    };
  }

  // Niveau 3 : problèmes concrets complets et lisibles
  const mode = pickNoRepeat('q3_m', ['prix', 'conso', 'recette']);
  if (mode === 'prix') {
    const unitPrice = pick([1.2, 1.4, 1.5, 1.6, 1.8, 2.2, 2.4, 2.5, 3.2, 3.5]);
    const q1 = pick([2, 3, 4, 5]);
    const q2 = pick([3.5, 4.5, 6, 7.5, 8]);
    const p1 = roundTo(q1 * unitPrice, 2);
    const p2 = roundTo(q2 * unitPrice, 2);
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: lines(
        `\\text{Chez le primeur, } ${q1}\\text{ kg de fruits coûtent } ${fmtTex(p1, 2)}\\text{ €.}`,
        `\\text{Quel est le prix pour } ${fmtTex(q2)}\\text{ kg ? (sans unité)}`
      ),
      answer: fmtFR(p2, 2),
      acceptedForms: numForms(p2, 2),
      hint: `Calcule d'abord le prix d'1 kg : ${fmtFR(p1, 2)} ÷ ${q1}.`,
      explanation: `Prix d'1 kg : ${fmtFR(p1, 2)} ÷ ${q1} = ${fmtFR(unitPrice, 2)} €. Pour ${fmtFR(q2)} kg : ${fmtFR(q2)} × ${fmtFR(unitPrice, 2)} = ${fmtFR(p2, 2)} €.`
    };
  }
  if (mode === 'conso') {
    const conso = roundTo(randIntNoRepeat('q3_c', 45, 85) / 10, 1);
    const dist = pick([150, 200, 250, 300, 350, 400, 450]);
    const liters = roundTo((conso * dist) / 100, 2);
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: lines(
        `\\text{Une voiture consomme } ${fmtTex(conso)}\\text{ L pour } 100\\text{ km.}`,
        `\\text{Combien de litres faut-il pour } ${dist}\\text{ km ?}`
      ),
      answer: fmtFR(liters, 2),
      acceptedForms: numForms(liters, 2),
      hint: `Produit en croix : (${fmtFR(conso)} × ${dist}) ÷ 100.`,
      explanation: `V = (${fmtFR(conso)} × ${dist}) ÷ 100 = ${fmtFR(liters, 2)} L.`
    };
  }
  const persons1 = pick([4, 6]);
  const mass1 = pick([180, 240, 300, 360, 420, 480]);
  const persons2 = pick([5, 7, 8, 9, 10]);
  const mass2 = roundTo((mass1 * persons2) / persons1, 2);
  return {
    type: 'input',
    inputMode: 'text',
    questionLatex: lines(
      `\\text{Une recette pour } ${persons1}\\text{ personnes demande } ${mass1}\\text{ g de farine.}`,
      `\\text{Quelle masse (en g) faut-il pour } ${persons2}\\text{ personnes ?}`
    ),
    answer: fmtFR(mass2, 2),
    acceptedForms: numForms(mass2, 2),
    hint: `Ramène-toi à 1 personne : ${mass1} ÷ ${persons1}, puis multiplie par ${persons2}.`,
    explanation: `Pour 1 personne : ${mass1} ÷ ${persons1} = ${fmtFR(mass1 / persons1)} g. Pour ${persons2} personnes : ${fmtFR(mass1 / persons1)} × ${persons2} = ${fmtFR(mass2, 2)} g.`
  };
}

// --- 2. PROPORTIONS & ÉCHELLES (p4_prop_calc) ---

function genPropCalc(level) {
  if (level === 1) {
    const den = pickNoRepeat('pc1_d', [16, 20, 24, 25, 30, 32, 36, 40, 50]);
    const num = randInt(3, den - 3);
    const d = gcd(num, den);
    const rn = num / d;
    const rd = den / d;
    const dec = num / den;
    const isExactDec = Number.isInteger(dec * 1000);
    const forms = fracForms(num, den);
    if (isExactDec) forms.push(...numForms(dec, 3));

    return {
      type: 'input',
      inputMode: 'math',
      questionLatex: lines(
        `\\text{Dans un groupe de } ${den}\\text{ élèves, } ${num}\\text{ font du sport.}`,
        `\\text{Quelle est cette proportion ? (fraction irréductible)}`
      ),
      answer: `${rn}/${rd}`,
      acceptedForms: [...new Set(forms)],
      hint: `Calcule la fraction ${num}/${den} puis simplifie-la au maximum.`,
      explanation: d > 1
        ? `p = ${num}/${den}. En divisant numérateur et dénominateur par ${d}, on obtient ${rn}/${rd}${isExactDec ? ` (soit ${fmtFR(dec, 3)})` : ''}.`
        : `p = ${rn}/${rd} (déjà irréductible)${isExactDec ? `, soit ${fmtFR(dec, 3)}` : ''}.`
    };
  }

  if (level === 2) {
    if (Math.random() < 0.55) {
      const N = pick([120, 150, 200, 240, 250, 300, 400, 500, 600, 800]);
      const p = randIntNoRepeat('pc2_p', 8, 85);
      const nA = roundTo((N * p) / 100, 2);
      return {
        type: 'input',
        inputMode: 'text',
        questionLatex: lines(
          `\\text{Calcule } ${p}\\,\\% \\text{ de } ${N}.`,
          `\\text{(Donne la valeur exacte)}`
        ),
        answer: fmtFR(nA, 2),
        acceptedForms: numForms(nA, 2),
        hint: `Convertis ${p} % en écriture décimale (${fmtFR(p / 100, 2)}) puis multiplie par ${N}.`,
        explanation: `${p} % = ${fmtFR(p / 100, 2)}. Donc n = ${fmtFR(p / 100, 2)} × ${N} = ${fmtFR(nA, 2)}.`
      };
    }
    const den = pick([4, 5, 8, 10]);
    const num = randInt(1, den - 1);
    const mult = randInt(4, 24);
    const N = den * mult;
    const nA = num * mult;
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: lines(
        `\\text{Parmi } ${N}\\text{ colis, une proportion de } \\frac{${num}}{${den}} \\text{ part à l'export.}`,
        `\\text{Combien de colis partent à l'export ?}`
      ),
      answer: String(nA),
      acceptedForms: numForms(nA, 0),
      hint: `Divise ${N} par ${den}, puis multiplie par ${num}.`,
      explanation: `(${N} ÷ ${den}) × ${num} = ${mult} × ${num} = ${nA}.`
    };
  }

  // Niveau 3 : échelle, vitesse, masse volumique
  const mode = pickNoRepeat('pc3_m', ['echelle', 'vitesse', 'masse']);
  if (mode === 'echelle') {
    const scaleDen = pick([10000, 20000, 25000, 50000, 100000]);
    const cmOnMap = randIntNoRepeat('pc3_cm', 2, 14);
    const km = (cmOnMap * scaleDen) / 100000;
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: lines(
        `\\text{Sur une carte à l'échelle } 1/${fmtIntTex(scaleDen)},`,
        `\\text{deux villes sont séparées de } ${cmOnMap}\\text{ cm.}`,
        `\\text{Quelle distance réelle les sépare ? (en km)}`
      ),
      answer: fmtFR(km, 3),
      acceptedForms: numForms(km, 3),
      hint: `Multiplie par ${scaleDen} (en cm), puis divise par 100 000 pour obtenir des km.`,
      explanation: `Distance réelle : ${cmOnMap} × ${scaleDen} = ${cmOnMap * scaleDen} cm = ${fmtFR(km, 3)} km.`
    };
  }
  if (mode === 'vitesse') {
    const speed = randIntNoRepeat('pc3_v', 40, 120);
    const timeH = pick([0.5, 1.5, 2, 2.5, 3, 4]);
    const dist = roundTo(speed * timeH, 1);
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: lines(
        `\\text{Un bateau avance à } ${speed}\\text{ km/h pendant } ${fmtTex(timeH)}\\text{ h.}`,
        `\\text{Quelle distance parcourt-il ? (en km)}`
      ),
      answer: fmtFR(dist, 1),
      acceptedForms: numForms(dist, 1),
      hint: `Utilise la relation d = v × t.`,
      explanation: `d = v × t = ${speed} × ${fmtFR(timeH)} = ${fmtFR(dist, 1)} km.`
    };
  }
  const rho = roundTo(randIntNoRepeat('pc3_r', 6, 85) / 10, 1);
  const vol = pick([10, 20, 50, 100, 200]);
  const mass = roundTo(rho * vol, 2);
  return {
    type: 'input',
    inputMode: 'text',
    questionLatex: lines(
      `\\text{Un solide a une masse volumique de } ${fmtTex(rho)}\\text{ g/cm}^3.`,
      `\\text{Quelle est la masse (en g) d'un volume de } ${vol}\\text{ cm}^3 \\text{ ?}`
    ),
    answer: fmtFR(mass, 2),
    acceptedForms: numForms(mass, 2),
    hint: `La masse vaut m = ρ × V.`,
    explanation: `m = ${fmtFR(rho)} × ${vol} = ${fmtFR(mass, 2)} g.`
  };
}

// --- 3. POURCENTAGES USUELS - CALCUL MENTAL (p4_pct_mental) ---

function genPctMental(level) {
  if (level === 1) {
    const pct = pickNoRepeat('pm1_p', [50, 25, 10, 1]);
    let base;
    if (pct === 50) base = randInt(4, 90) * 2;
    else if (pct === 25) base = randInt(3, 50) * 4;
    else if (pct === 10) base = randInt(2, 95) * 10;
    else base = randInt(2, 60) * 100;
    const res = (base * pct) / 100;
    const divLabel = pct === 50 ? 2 : pct === 25 ? 4 : pct === 10 ? 10 : 100;
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: `\\text{Calcul mental : } ${pct}\\,\\% \\text{ de } ${base} = \\text{?}`,
      answer: String(res),
      acceptedForms: numForms(res, 0),
      hint: `Prendre ${pct} %, c'est diviser par ${divLabel}.`,
      explanation: `${pct} % = 1/${divLabel}, donc ${base} ÷ ${divLabel} = ${res}.`
    };
  }

  if (level === 2) {
    const pct = pickNoRepeat('pm2_p', [20, 75, 5, 15]);
    let base, res, exp;
    if (pct === 20) {
      base = randInt(2, 40) * 5;
      res = base / 5;
      exp = `20 % = 1/5 (ou 2 × 10 %) : 10 % de ${base} = ${fmtFR(base / 10)}, donc 20 % = ${res}.`;
    } else if (pct === 75) {
      base = randInt(2, 30) * 4;
      res = (base * 3) / 4;
      exp = `75 % = 3 × 25 % : 25 % de ${base} = ${base / 4}, donc 3 × ${base / 4} = ${res}.`;
    } else if (pct === 5) {
      base = randInt(2, 35) * 20;
      res = base / 20;
      exp = `5 % est la moitié de 10 % : 10 % de ${base} = ${base / 10}, donc moitié = ${res}.`;
    } else {
      base = randInt(2, 25) * 20;
      res = (base * 15) / 100;
      const p10 = base / 10;
      const p5 = p10 / 2;
      exp = `15 % = 10 % + 5 % : ${p10} + ${p5} = ${res}.`;
    }
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: `\\text{Calcul mental : } ${pct}\\,\\% \\text{ de } ${base} = \\text{?}`,
      answer: String(res),
      acceptedForms: numForms(res, 0),
      hint: `Décompose ${pct} % à l'aide de 10 %, 5 %, 25 % ou 50 %.`,
      explanation: exp
    };
  }

  // Niveau 3 : retrouver le total
  const pct = pickNoRepeat('pm3_p', [10, 20, 25, 50]);
  const mult = pct === 10 ? 10 : pct === 20 ? 5 : pct === 25 ? 4 : 2;
  const part = randIntNoRepeat('pm3_part', 4, 45);
  const total = part * mult;
  return {
    type: 'input',
    inputMode: 'text',
    questionLatex: lines(
      `\\text{Dans une caisse, } ${pct}\\,\\% \\text{ représentent } ${part}\\text{ objets.}`,
      `\\text{Combien y a-t-il d'objets au total ?}`
    ),
    answer: String(total),
    acceptedForms: numForms(total, 0),
    hint: `100 % = ${mult} × ${pct} %.`,
    explanation: `Puisque 100 % = ${mult} × ${pct} %, le total vaut ${part} × ${mult} = ${total}.`
  };
}

// --- 4. CONVERSIONS % ↔ DÉCIMAL ↔ FRACTION (p4_pct_conv) ---

function genPctConv(level) {
  if (level === 1) {
    const p = randIntNoRepeat('pconv1', 2, 98);
    const dec = p / 100;
    if (Math.random() < 0.5) {
      return {
        type: 'input',
        inputMode: 'text',
        questionLatex: `\\text{Écriture décimale de } ${p}\\,\\% \\text{ :}`,
        answer: fmtFR(dec, 2),
        acceptedForms: numForms(dec, 2),
        hint: `Divise par 100 (décale la virgule de 2 rangs vers la gauche).`,
        explanation: `${p} % = ${p} ÷ 100 = ${fmtFR(dec, 2)}.`
      };
    }
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: `\\text{Écris en pourcentage : } ${fmtTex(dec, 2)}`,
      answer: `${p}%`,
      acceptedForms: pctForms(p, 0),
      hint: `Multiplie par 100 (décale la virgule de 2 rangs vers la droite).`,
      explanation: `${fmtFR(dec, 2)} × 100 = ${p} %.`
    };
  }

  if (level === 2) {
    const table = [
      { n: 1, d: 2, p: 50, dec: 0.5 },
      { n: 1, d: 4, p: 25, dec: 0.25 },
      { n: 3, d: 4, p: 75, dec: 0.75 },
      { n: 1, d: 5, p: 20, dec: 0.2 },
      { n: 2, d: 5, p: 40, dec: 0.4 },
      { n: 3, d: 5, p: 60, dec: 0.6 },
      { n: 4, d: 5, p: 80, dec: 0.8 },
      { n: 1, d: 8, p: 12.5, dec: 0.125 },
      { n: 3, d: 8, p: 37.5, dec: 0.375 },
      { n: 1, d: 20, p: 5, dec: 0.05 },
      { n: 1, d: 25, p: 4, dec: 0.04 }
    ];
    const item = pickNoRepeat('pconv2', table);
    if (Math.random() < 0.5) {
      return {
        type: 'input',
        inputMode: 'text',
        questionLatex: `\\text{Convertis en pourcentage : } \\frac{${item.n}}{${item.d}}`,
        answer: `${fmtFR(item.p, 1)}%`,
        acceptedForms: pctForms(item.p, 1),
        hint: `Calcule la forme décimale de ${item.n}/${item.d} puis multiplie par 100.`,
        explanation: `${item.n}/${item.d} = ${fmtFR(item.dec, 3)}, soit ${fmtFR(item.dec, 3)} × 100 = ${fmtFR(item.p, 1)} %.`
      };
    }
    return {
      type: 'input',
      inputMode: 'math',
      questionLatex: `\\text{Fraction irréductible égale à } ${fmtTex(item.p, 1)}\\,\\% \\text{ :}`,
      answer: `${item.n}/${item.d}`,
      acceptedForms: fracForms(item.n, item.d),
      hint: `Écris ${fmtFR(item.p, 1)}/100 puis simplifie au maximum.`,
      explanation: `${fmtFR(item.p, 1)} % = ${fmtFR(item.p, 1)}/100 = ${item.n}/${item.d} après simplification.`
    };
  }

  // Niveau 3 : taux < 1 % ou > 100 %
  if (Math.random() < 0.5) {
    const p = roundTo(randIntNoRepeat('pconv3_s', 1, 95) / 100, 2);
    const dec = p / 100;
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: `\\text{Écriture décimale de } ${fmtTex(p, 2)}\\,\\% \\text{ :}`,
      answer: fmtFR(dec, 5),
      acceptedForms: numForms(dec, 5),
      hint: `Divise par 100 : décale la virgule de 2 rangs vers la gauche.`,
      explanation: `${fmtFR(p, 2)} % = ${fmtFR(p, 2)} ÷ 100 = ${fmtFR(dec, 5)}.`
    };
  }
  const p = randIntNoRepeat('pconv3_b', 105, 450);
  const dec = p / 100;
  return {
    type: 'input',
    inputMode: 'text',
    questionLatex: `\\text{Écriture décimale de } ${p}\\,\\% \\text{ :}`,
    answer: fmtFR(dec, 2),
    acceptedForms: numForms(dec, 2),
    hint: `Même au-dessus de 100 %, on divise simplement par 100.`,
    explanation: `${p} % = ${p} ÷ 100 = ${fmtFR(dec, 2)}.`
  };
}

// --- 5. TAUX ↔ COEFFICIENT MULTIPLICATEUR (p4_cm_base) ---

function genCmBase(level) {
  if (level === 1) {
    const isUp = Math.random() < 0.5;
    const t = randIntNoRepeat('cm1_t', 2, 90);
    const cm = roundTo(isUp ? 1 + t / 100 : 1 - t / 100, 2);
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: lines(
        `\\text{Quel est le coefficient multiplicateur}`,
        `\\text{associé à une ${isUp ? 'hausse' : 'baisse'} de } ${t}\\,\\% \\text{ ?}`
      ),
      answer: fmtFR(cm, 2),
      acceptedForms: numForms(cm, 2),
      hint: isUp ? `Pour une hausse, CM = 1 + t.` : `Pour une baisse, CM = 1 - t.`,
      explanation: isUp
        ? `CM = 1 + ${fmtFR(t / 100, 2)} = ${fmtFR(cm, 2)}.`
        : `CM = 1 - ${fmtFR(t / 100, 2)} = ${fmtFR(cm, 2)}.`
    };
  }

  if (level === 2) {
    const isUp = Math.random() < 0.5;
    const hasHalf = Math.random() < 0.3;
    const tInt = randIntNoRepeat('cm2_t', 2, 92);
    const t = hasHalf ? tInt + 0.5 : tInt;
    const signedT = isUp ? t : -t;
    const cm = roundTo(1 + signedT / 100, 3);
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: lines(
        `\\text{On multiplie une grandeur par } ${fmtTex(cm, 3)}.`,
        `\\text{Quel taux d'évolution cela représente-t-il ?}`,
        `\\text{(en \\%, avec le signe + ou -)}`
      ),
      answer: `${isUp ? '+' : ''}${fmtFR(signedT, 1)}%`,
      acceptedForms: pctForms(signedT, 1),
      hint: `Calcule t = CM - 1 puis multiplie par 100.`,
      explanation: `t = ${fmtFR(cm, 3)} - 1 = ${isUp ? '+' : ''}${fmtFR(signedT / 100, 3)}, soit ${isUp ? '+' : ''}${fmtFR(signedT, 1)} % (${isUp ? 'hausse' : 'baisse'}).`
    };
  }

  const mode = pickNoRepeat('cm3_m', ['bigRate', 'smallCM', 'mult']);
  if (mode === 'bigRate') {
    const t = randIntNoRepeat('cm3_b', 105, 450);
    const cm = roundTo(1 + t / 100, 2);
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: lines(
        `\\text{Une quantité augmente de } +${t}\\,\\%.`,
        `\\text{Quel est le coefficient multiplicateur ?}`
      ),
      answer: fmtFR(cm, 2),
      acceptedForms: numForms(cm, 2),
      hint: `CM = 1 + t avec t = ${fmtFR(t / 100, 2)}.`,
      explanation: `CM = 1 + ${fmtFR(t / 100, 2)} = ${fmtFR(cm, 2)}.`
    };
  }
  if (mode === 'smallCM') {
    const cm = roundTo(randIntNoRepeat('cm3_s', 1, 19) / 100, 2);
    const signedT = roundTo((cm - 1) * 100, 1);
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: lines(
        `\\text{On multiplie une grandeur par } ${fmtTex(cm, 2)}.`,
        `\\text{Quel est le taux d'évolution ? (avec signe)}`
      ),
      answer: `${fmtFR(signedT, 1)}%`,
      acceptedForms: pctForms(signedT, 1),
      hint: `Calcule t = CM - 1 : le résultat est fortement négatif.`,
      explanation: `t = ${fmtFR(cm, 2)} - 1 = ${fmtFR(cm - 1, 2)}, soit ${fmtFR(signedT, 1)} %.`
    };
  }
  const m = pickNoRepeat('cm3_mult', [2, 3, 4, 5]);
  const verbs = { 2: 'doublée', 3: 'triplée', 4: 'quadruplée', 5: 'quintuplée' };
  const t = (m - 1) * 100;
  return {
    type: 'input',
    inputMode: 'text',
    questionLatex: lines(
      `\\text{Une quantité est ${verbs[m]} (} \\times ${m} \\text{).}`,
      `\\text{À quel taux d'évolution (en \\%) cela correspond-il ?}`
    ),
    answer: `+${t}%`,
    acceptedForms: pctForms(t, 0),
    hint: `Le coefficient multiplicateur vaut ${m} : calcule CM - 1.`,
    explanation: `CM = ${m}, donc t = ${m} - 1 = ${m - 1}, soit +${t} %.`
  };
}

// --- 6. PROPORTIONS DE PROPORTIONS (p4_prop_prop) ---

function genPropProp(level) {
  if (level === 1) {
    const p1 = randIntNoRepeat('pp1_1', 1, 9) * 10;
    const p2 = pick([10, 20, 25, 30, 40, 50, 60, 75, 80]);
    const res = roundTo((p1 * p2) / 100, 2);
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: lines(
        `\\text{Que représentent } ${p1}\\,\\% \\text{ de } ${p2}\\,\\% \\text{ ?}`,
        `\\text{(Donne le résultat en \\%)}`
      ),
      answer: `${fmtFR(res, 2)}%`,
      acceptedForms: pctForms(res, 2),
      hint: `Multiplie les deux écritures décimales : p = p1 × p2.`,
      explanation: `p = ${fmtFR(p1 / 100, 2)} × ${fmtFR(p2 / 100, 2)} = ${fmtFR((p1 * p2) / 10000, 4)}, soit ${fmtFR(res, 2)} %.`
    };
  }

  if (level === 2) {
    const p1 = randIntNoRepeat('pp2_1', 12, 78);
    const p2 = pick([15, 20, 25, 30, 35, 40, 45, 50, 60, 75, 80]);
    const res = roundTo((p1 * p2) / 100, 2);
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: lines(
        `\\text{Dans un lycée, } ${p1}\\,\\% \\text{ des élèves sont en ST2S.}`,
        `\\text{Parmi eux, } ${p2}\\,\\% \\text{ font de la natation.}`,
        `\\text{Quel \\% de tous les élèves est concerné ?}`
      ),
      answer: `${fmtFR(res, 2)}%`,
      acceptedForms: pctForms(res, 2),
      hint: `Une part d'une part se calcule en multipliant les deux proportions décimales.`,
      explanation: `p = ${fmtFR(p1 / 100, 2)} × ${fmtFR(p2 / 100, 2)} = ${fmtFR((p1 * p2) / 10000, 4)}, soit ${fmtFR(res, 2)} %.`
    };
  }

  const p1 = pick([20, 30, 40, 50, 60, 70, 80]);
  const p2 = pick([20, 25, 30, 40, 50, 60, 75]);
  const p3 = pick([10, 20, 25, 40, 50, 80]);
  const res = roundTo((p1 * p2 * p3) / 10000, 3);
  return {
    type: 'input',
    inputMode: 'text',
    questionLatex: lines(
      `\\text{Calcule } ${p1}\\,\\% \\text{ de } ${p2}\\,\\% \\text{ de } ${p3}\\,\\%.`,
      `\\text{(Donne le résultat en \\%)}`
    ),
    answer: `${fmtFR(res, 3)}%`,
    acceptedForms: pctForms(res, 3),
    hint: `Multiplie les trois proportions en écriture décimale.`,
    explanation: `p = ${fmtFR(p1 / 100, 2)} × ${fmtFR(p2 / 100, 2)} × ${fmtFR(p3 / 100, 2)} = ${fmtFR(res / 100, 5)}, soit ${fmtFR(res, 3)} %.`
  };
}

// --- 7. APPLIQUER UNE ÉVOLUTION (p4_evol_appl) ---

function genEvolAppl(level) {
  if (level === 1) {
    const isUp = Math.random() < 0.5;
    const t = pickNoRepeat('ea1_t', [5, 10, 15, 20, 25, 30, 40, 50]);
    const vi = pick([40, 60, 80, 100, 120, 160, 200, 240, 300, 400]);
    const cm = roundTo(isUp ? 1 + t / 100 : 1 - t / 100, 2);
    const vf = roundTo(vi * cm, 2);
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: lines(
        `\\text{Un article coûte } ${vi}\\text{ €.}`,
        `\\text{Il subit une ${isUp ? 'hausse' : 'baisse'} de } ${t}\\,\\%.`,
        `\\text{Quel est son nouveau prix ? (en €)}`
      ),
      answer: fmtFR(vf, 2),
      acceptedForms: numForms(vf, 2),
      hint: `Multiplie directement ${vi} par le CM (${fmtFR(cm, 2)}).`,
      explanation: `CM = 1 ${isUp ? '+' : '-'} ${fmtFR(t / 100, 2)} = ${fmtFR(cm, 2)}. Donc Vf = ${vi} × ${fmtFR(cm, 2)} = ${fmtFR(vf, 2)} €.`
    };
  }

  if (level === 2) {
    const isUp = Math.random() < 0.5;
    const t = randIntNoRepeat('ea2_t', 3, 68);
    const vi = pick([50, 75, 80, 120, 150, 200, 250, 320, 400]);
    const cm = roundTo(isUp ? 1 + t / 100 : 1 - t / 100, 2);
    const vf = roundTo(vi * cm, 2);
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: lines(
        `\\text{Une valeur de } ${vi} \\text{ subit une ${isUp ? 'hausse' : 'baisse'} de } ${t}\\,\\%.`,
        `\\text{Quelle est la valeur finale exacte ?}`
      ),
      answer: fmtFR(vf, 2),
      acceptedForms: numForms(vf, 2),
      hint: `Utilise la formule Vf = Vi × CM.`,
      explanation: `CM = ${fmtFR(cm, 2)}. Donc Vf = ${vi} × ${fmtFR(cm, 2)} = ${fmtFR(vf, 2)}.`
    };
  }

  const vi = pick([100, 150, 200, 250]);
  const a1 = randIntNoRepeat('ea3_a', 5, 45);
  const b1 = randIntNoRepeat('ea3_b', 5, 35);
  const cm1 = roundTo(1 + a1 / 100, 2);
  const cm2 = roundTo(1 - b1 / 100, 2);
  const vf = roundTo(vi * cm1 * cm2, 2);
  return {
    type: 'input',
    inputMode: 'text',
    questionLatex: lines(
      `\\text{Un tarif de } ${vi}\\text{ € augmente de } ${a1}\\,\\%,`,
      `\\text{puis baisse de } ${b1}\\,\\%.`,
      `\\text{Quel est le tarif final ? (en €)}`
    ),
    answer: fmtFR(vf, 2),
    acceptedForms: numForms(vf, 2),
    hint: `Multiplie ${vi} par les deux coefficients multiplicateurs successifs.`,
    explanation: `CM1 = ${fmtFR(cm1, 2)}, CM2 = ${fmtFR(cm2, 2)}. Vf = ${vi} × ${fmtFR(cm1, 2)} × ${fmtFR(cm2, 2)} = ${fmtFR(vf, 2)} €.`
  };
}

// --- 8. CALCULER UN TAUX D'ÉVOLUTION (p4_taux_calc) ---

function genTauxCalc(level) {
  if (level === 1) {
    const isUp = Math.random() < 0.5;
    const t = randIntNoRepeat('tc1_t', 3, 75);
    const vf = isUp ? 100 + t : 100 - t;
    const signedT = isUp ? t : -t;
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: lines(
        `\\text{Une valeur passe de } 100 \\text{ à } ${vf}.`,
        `\\text{Quel est le taux d'évolution ? (avec signe)}`
      ),
      answer: `${isUp ? '+' : ''}${signedT}%`,
      acceptedForms: pctForms(signedT, 0),
      hint: `En partant de 100, l'écart se lit directement en pourcentage.`,
      explanation: `t = (${vf} - 100) ÷ 100 = ${signedT}/100 = ${isUp ? '+' : ''}${signedT} %.`
    };
  }

  if (level === 2) {
    // Génération dynamique garantie exacte (vf entier)
    const bases = [20, 25, 40, 50, 80, 120, 150, 200, 250, 400];
    let vi = 100, vf = 120, t = 20;
    for (let attempt = 0; attempt < 40; attempt++) {
      const b = pick(bases);
      const step = b === 20 || b === 50 ? randInt(1, 15) * 2 : b === 25 ? randInt(1, 14) * 4 : randInt(2, 55);
      const isUp = Math.random() < 0.5;
      const signed = isUp ? step : -step;
      const candidateVf = (b * (100 + signed)) / 100;
      if (Number.isInteger(candidateVf) && candidateVf > 0 && candidateVf !== b) {
        vi = b;
        vf = candidateVf;
        t = signed;
        break;
      }
    }
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: lines(
        `\\text{Un effectif passe de } ${vi} \\text{ à } ${vf}.`,
        `\\text{Calcule le taux d'évolution (en \\%, avec signe).}`
      ),
      answer: `${t > 0 ? '+' : ''}${t}%`,
      acceptedForms: pctForms(t, 1),
      hint: `Calcule (Vf - Vi) ÷ Vi ou (Vf ÷ Vi) - 1.`,
      explanation: `t = (${vf} - ${vi}) ÷ ${vi} = ${vf - vi} ÷ ${vi} = ${fmtFR(t / 100, 2)}, soit ${t > 0 ? '+' : ''}${t} %.`
    };
  }

  const vi = roundTo(randIntNoRepeat('tc3_vi', 120, 1450) / 10, 1);
  const isUp = Math.random() < 0.5;
  const rawPct = randInt(4, 48) + pick([0.2, 0.4, 0.6, 0.7, 0.8]);
  const vf = roundTo(vi * (isUp ? 1 + rawPct / 100 : 1 - rawPct / 100), 2);
  const exactT = ((vf - vi) / vi) * 100;
  const roundedT = roundTo(exactT, 1);
  return {
    type: 'input',
    inputMode: 'text',
    questionLatex: lines(
      `\\text{Un prix passe de } ${fmtTex(vi, 2)}\\text{ € à } ${fmtTex(vf, 2)}\\text{ €.}`,
      `\\text{Quel est le taux d'évolution ?}`,
      `\\text{(en \\%, à } 0{,}1\\,\\% \\text{ près, avec signe)}`
    ),
    answer: `${roundedT > 0 ? '+' : ''}${fmtFR(roundedT, 1)}%`,
    acceptedForms: pctForms(roundedT, 1),
    hint: `Calcule Vf ÷ Vi - 1 puis arrondis le pourcentage au dixième.`,
    explanation: `CM = ${fmtFR(vf, 2)} ÷ ${fmtFR(vi, 2)} ≈ ${fmtFR(vf / vi, 4)}. Donc t ≈ ${fmtFR(exactT, 2)} %, soit ${roundedT > 0 ? '+' : ''}${fmtFR(roundedT, 1)} % à 0,1 % près.`
  };
}

// --- 9. RETROUVER LA VALEUR INITIALE (p4_val_init) ---

function genValInit(level) {
  if (level === 1) {
    const isUp = Math.random() < 0.5;
    const t = pickNoRepeat('vi1_t', [10, 20, 25, 40, 50]);
    const cm = roundTo(isUp ? 1 + t / 100 : 1 - t / 100, 2);
    const vi = pick([40, 50, 60, 70, 80, 90, 100, 120, 140, 160, 200]);
    const vf = roundTo(vi * cm, 2);
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: lines(
        `\\text{Après une ${isUp ? 'hausse' : 'baisse'} de } ${t}\\,\\%,`,
        `\\text{un article coûte } ${fmtTex(vf)}\\text{ €.}`,
        `\\text{Quel était son prix initial ? (en €)}`
      ),
      answer: String(vi),
      acceptedForms: numForms(vi, 0),
      hint: `Divise la valeur finale par le CM (${fmtFR(cm, 2)}).`,
      explanation: `CM = ${fmtFR(cm, 2)}. Puisque Vf = Vi × CM, on a Vi = ${fmtFR(vf)} ÷ ${fmtFR(cm, 2)} = ${vi} €.`
    };
  }

  if (level === 2) {
    const isUp = Math.random() < 0.5;
    const t = randIntNoRepeat('vi2_t', 4, 58);
    const cm = roundTo(isUp ? 1 + t / 100 : 1 - t / 100, 2);
    const vf = randInt(48, 320);
    const vi = roundTo(vf / cm, 2);
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: lines(
        `\\text{Après une ${isUp ? 'hausse' : 'baisse'} de } ${t}\\,\\%,`,
        `\\text{une grandeur vaut } ${vf}.`,
        `\\text{Quelle était sa valeur initiale ? (à } 0{,}01 \\text{ près)}`
      ),
      answer: fmtFR(vi, 2),
      acceptedForms: numForms(vi, 2),
      hint: `Calcule Vi = Vf ÷ CM avec CM = ${fmtFR(cm, 2)}.`,
      explanation: `CM = ${fmtFR(cm, 2)}. Donc Vi = ${vf} ÷ ${fmtFR(cm, 2)} ≈ ${fmtFR(vi, 2)}.`
    };
  }

  const isUp = Math.random() < 0.5;
  const t = pickNoRepeat('vi3_t', [15, 20, 25, 30, 40, 50]);
  const cm = roundTo(isUp ? 1 + t / 100 : 1 - t / 100, 2);
  const vi = pick([80, 100, 120, 150, 200, 240]);
  const vf = roundTo(vi * cm, 2);
  return {
    type: 'input',
    inputMode: 'text',
    questionLatex: lines(
      `\\text{Après une ${isUp ? 'hausse' : 'baisse'} de } ${t}\\,\\%,`,
      `\\text{le prix est de } ${fmtTex(vf)}\\text{ €.}`,
      `\\text{Retrouve le vrai prix initial (en €).}`
    ),
    answer: String(vi),
    acceptedForms: numForms(vi, 0),
    hint: `Les pourcentages ne s'appliquent pas à la même base : divise par CM = ${fmtFR(cm, 2)}.`,
    explanation: `Ne fais pas ${isUp ? '-' : '+'}${t} % ! Divise par CM = ${fmtFR(cm, 2)} : Vi = ${fmtFR(vf)} ÷ ${fmtFR(cm, 2)} = ${vi} €.`
  };
}

// --- 10. ÉVOLUTIONS SUCCESSIVES (p4_evol_succ) ---

function genEvolSucc(level) {
  if (level === 1) {
    const t1 = pickNoRepeat('es1_1', [10, 20, 25, 30, 50, -10, -20, -25]);
    const t2 = pick([10, 20, -10, -20, 50]);
    const cm1 = roundTo(1 + t1 / 100, 2);
    const cm2 = roundTo(1 + t2 / 100, 2);
    const cmG = roundTo(cm1 * cm2, 4);
    const tG = roundTo((cmG - 1) * 100, 2);
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: lines(
        `\\text{Une quantité subit } ${t1 > 0 ? '+' : ''}${t1}\\,\\% \\text{ puis } ${t2 > 0 ? '+' : ''}${t2}\\,\\%.`,
        `\\text{Quel est le taux global ? (en \\%, avec signe)}`
      ),
      answer: `${tG > 0 ? '+' : ''}${fmtFR(tG, 2)}%`,
      acceptedForms: pctForms(tG, 2),
      hint: `On n'additionne jamais les taux ! Multiplie CM1 × CM2.`,
      explanation: `CM global = ${fmtFR(cm1, 2)} × ${fmtFR(cm2, 2)} = ${fmtFR(cmG, 4)}. Donc taux = ${fmtFR(cmG, 4)} - 1 = ${tG > 0 ? '+' : ''}${fmtFR(tG, 2)} %.`
    };
  }

  if (level === 2) {
    let t1 = randIntNoRepeat('es2_1', -28, 35);
    let t2 = randInt(-28, 35);
    if (t1 === 0) t1 = 12;
    if (t2 === 0) t2 = -8;
    const cm1 = roundTo(1 + t1 / 100, 2);
    const cm2 = roundTo(1 + t2 / 100, 2);
    const cmG = cm1 * cm2;
    const tG = roundTo((cmG - 1) * 100, 1);
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: lines(
        `\\text{Évolutions successives : } ${t1 > 0 ? '+' : ''}${t1}\\,\\% \\text{ puis } ${t2 > 0 ? '+' : ''}${t2}\\,\\%.`,
        `\\text{Quel est le taux global ? (à } 0{,}1\\,\\% \\text{ près)}`
      ),
      answer: `${tG > 0 ? '+' : ''}${fmtFR(tG, 1)}%`,
      acceptedForms: pctForms(tG, 1),
      hint: `Calcule CM global = CM1 × CM2, puis (CM global - 1) × 100.`,
      explanation: `CM global = ${fmtFR(cm1, 2)} × ${fmtFR(cm2, 2)} = ${fmtFR(cmG, 4)}. Donc t ≈ ${tG > 0 ? '+' : ''}${fmtFR(tG, 1)} % à 0,1 % près.`
    };
  }

  const isUp = Math.random() < 0.5;
  const t = randIntNoRepeat('es3_t', 2, 25);
  const n = pick([2, 3, 4]);
  const cm = roundTo(isUp ? 1 + t / 100 : 1 - t / 100, 2);
  const cmG = cm ** n;
  const tG = roundTo((cmG - 1) * 100, 1);
  return {
    type: 'input',
    inputMode: 'text',
    questionLatex: lines(
      `\\text{Une valeur subit } ${n}\\text{ évolutions identiques}`,
      `\\text{de } ${isUp ? '+' : '-'}${t}\\,\\% \\text{ chacune.}`,
      `\\text{Quel est le taux global ? (à } 0{,}1\\,\\% \\text{ près)}`
    ),
    answer: `${tG > 0 ? '+' : ''}${fmtFR(tG, 1)}%`,
    acceptedForms: pctForms(tG, 1),
    hint: `Le coefficient global vaut CM^${n}.`,
    explanation: `CM = ${fmtFR(cm, 2)}. CM global = (${fmtFR(cm, 2)})^${n} = ${fmtFR(cmG, 4)}. Soit ${tG > 0 ? '+' : ''}${fmtFR(tG, 1)} % à 0,1 % près.`
  };
}

// --- 11. ÉVOLUTION RÉCIPROQUE (p4_evol_rec) ---

function genEvolRec(level) {
  if (level === 1) {
    const cases = [
      { t: 25, cm: 1.25, recCM: 0.8, recT: -20 },
      { t: -20, cm: 0.8, recCM: 1.25, recT: 25 },
      { t: 100, cm: 2, recCM: 0.5, recT: -50 },
      { t: -50, cm: 0.5, recCM: 2, recT: 100 },
      { t: 60, cm: 1.6, recCM: 0.625, recT: -37.5 },
      { t: -60, cm: 0.4, recCM: 2.5, recT: 150 }
    ];
    const c = pickNoRepeat('er1_c', cases);
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: lines(
        `\\text{Après une évolution de } ${c.t > 0 ? '+' : ''}${c.t}\\,\\%,`,
        `\\text{quel taux réciproque ramène au départ ?}`,
        `\\text{(en \\%, avec signe)}`
      ),
      answer: `${c.recT > 0 ? '+' : ''}${fmtFR(c.recT, 1)}%`,
      acceptedForms: pctForms(c.recT, 1),
      hint: `Calcule l'inverse du coefficient multiplicateur : CM' = 1 ÷ CM.`,
      explanation: `CM = ${fmtFR(c.cm, 2)}. CM' = 1 ÷ ${fmtFR(c.cm, 2)} = ${fmtFR(c.recCM, 3)}. Donc t' = ${c.recT > 0 ? '+' : ''}${fmtFR(c.recT, 1)} %.`
    };
  }

  const isUp = Math.random() < 0.5;
  const raw = level === 2 ? randIntNoRepeat('er2_t', 5, 45) : randIntNoRepeat('er3_t', 3, 75);
  const t = isUp ? raw : -raw;
  const cm = roundTo(1 + t / 100, 2);
  const recCM = 1 / cm;
  const recT = roundTo((recCM - 1) * 100, 1);
  return {
    type: 'input',
    inputMode: 'text',
    questionLatex: lines(
      `\\text{Une quantité subit } ${t > 0 ? '+' : ''}${t}\\,\\%.`,
      `\\text{Quel taux réciproque permet de revenir}`,
      `\\text{à la valeur initiale ? (à } 0{,}1\\,\\% \\text{ près)}`
    ),
    answer: `${recT > 0 ? '+' : ''}${fmtFR(recT, 1)}%`,
    acceptedForms: pctForms(recT, 1),
    hint: `Calcule CM' = 1 ÷ ${fmtFR(cm, 2)} puis retire 1.`,
    explanation: `CM = ${fmtFR(cm, 2)}. CM' = 1 ÷ ${fmtFR(cm, 2)} ≈ ${fmtFR(recCM, 4)}. Donc t' ≈ ${recT > 0 ? '+' : ''}${fmtFR(recT, 1)} % à 0,1 % près.`
  };
}

// --- 12. BOSS : LE GRAND COMPTOIR MARITIME (Shuffle Bag exhaustif) ---

let bossBag = [];
let lastBossSkill = null;

function refillBossBag(level) {
  if (level === 1) {
    bossBag = ['p4_quatrieme', 'p4_prop_calc', 'p4_pct_mental', 'p4_pct_conv'];
  } else if (level === 2) {
    bossBag = ['p4_cm_base', 'p4_prop_prop', 'p4_evol_appl', 'p4_taux_calc', 'p4_val_init'];
  } else {
    bossBag = [
      'p4_quatrieme',
      'p4_prop_calc',
      'p4_pct_mental',
      'p4_pct_conv',
      'p4_cm_base',
      'p4_prop_prop',
      'p4_evol_appl',
      'p4_taux_calc',
      'p4_val_init',
      'p4_evol_succ',
      'p4_evol_rec'
    ];
  }
  for (let i = bossBag.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    [bossBag[i], bossBag[j]] = [bossBag[j], bossBag[i]];
  }
  if (bossBag.length > 1 && bossBag[bossBag.length - 1] === lastBossSkill) {
    [bossBag[0], bossBag[bossBag.length - 1]] = [bossBag[bossBag.length - 1], bossBag[0]];
  }
}

function genP4Boss(level) {
  if (bossBag.length === 0) refillBossBag(level);
  const skill = bossBag.pop();
  lastBossSkill = skill;
  const targetLevel = level === 1 ? 2 : 3;
  return generateIle4Question(skill, targetLevel);
}

// --- DISPATCHEUR PRINCIPAL ---

export function generateIle4Question(nodeId, level = 1) {
  switch (nodeId) {
    case 'p4_quatrieme':
      return genQuatrieme(level);
    case 'p4_prop_calc':
      return genPropCalc(level);
    case 'p4_pct_mental':
      return genPctMental(level);
    case 'p4_pct_conv':
      return genPctConv(level);
    case 'p4_cm_base':
      return genCmBase(level);
    case 'p4_prop_prop':
      return genPropProp(level);
    case 'p4_evol_appl':
      return genEvolAppl(level);
    case 'p4_taux_calc':
      return genTauxCalc(level);
    case 'p4_val_init':
      return genValInit(level);
    case 'p4_evol_succ':
      return genEvolSucc(level);
    case 'p4_evol_rec':
      return genEvolRec(level);
    case 'p4_boss':
      return genP4Boss(level);
    default:
      return genQuatrieme(1);
  }
}