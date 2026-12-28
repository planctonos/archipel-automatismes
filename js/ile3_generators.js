/**
 * js/ile3_generators.js
 * Générateurs d'exercices pour l'Île 3 : Les Puissances.
 */

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[randInt(0, arr.length - 1)];
}

function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    [x, y] = [y, x % y];
  }
  return x || 1;
}

// Formate un nombre décimal avec virgule et sans zéros inutiles
function fmtDec(num, maxDecimals = 8) {
  const s = Number(num.toFixed(maxDecimals)).toString();
  return s.replace('.', ',');
}

// Formate un entier ou décimal en séparant les milliers (LaTeX)
function fmtIntTex(n) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
}

// 10^-n en écriture décimale exacte (évite la notation scientifique JS type 1e-7)
function pow10NegStr(n) {
  if (n <= 0) return String(Math.round(10 ** (-n)));
  return `0,${'0'.repeat(n - 1)}1`;
}

// --- 1. PUISSANCES DE 10 POSITIVES & 10^0 (puis_10_pos) ---
function genPuis10Pos(level) {
  const requireFull = level >= 3;

  // ~20 % de chance de tomber sur 10^0
  if (Math.random() < 0.2) {
    if (level === 2 || (requireFull && Math.random() < 0.5)) {
      return {
        type: 'input',
        inputMode: requireFull ? 'math' : 'text',
        questionLatex: requireFull
          ? `1 = \\text{?} \\quad (\\text{sous forme } 10^n)`
          : `1 = 10^{\\text{?}} \\quad (\\text{donne l'exposant})`,
        answer: requireFull ? '10^0' : '0',
        acceptedForms: requireFull ? ['10^0', '1'] : ['0', '10^0'],
        hint: `Tout nombre non nul élevé à la puissance 0 vaut 1.`
      };
    }
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: `10^{0} = \\text{?}`,
      answer: '1',
      acceptedForms: ['1'],
      hint: `Attention au piège : 10^{0} = 1 (et non 0).`
    };
  }

  const mode =
    level === 1 ? 'toDec' : level === 2 ? 'toPow' : pick(['toDec', 'toPow']);

  if (mode === 'toDec') {
    const n = level === 1 ? randInt(1, 4) : randInt(2, 6);
    const val = 10 ** n;
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: `10^{${n}} = \\text{?}`,
      answer: String(val),
      acceptedForms: [String(val)],
      hint: `Un 1 suivi de ${n} zéro${n > 1 ? 's' : ''}.`
    };
  }

  const n = level === 2 ? randInt(2, 5) : randInt(1, 6);
  const val = 10 ** n;
  return {
    type: 'input',
    inputMode: requireFull ? 'math' : 'text',
    questionLatex: requireFull
      ? `${fmtIntTex(val)} = \\text{?} \\quad (\\text{sous forme } 10^n)`
      : `${fmtIntTex(val)} = 10^{\\text{?}} \\quad (\\text{donne l'exposant})`,
    answer: requireFull ? `10^${n}` : String(n),
    acceptedForms: requireFull ? [`10^${n}`] : [String(n), `10^${n}`],
    hint: `Compte le nombre de zéros après le 1.`
  };
}

// --- 2. INVERSE a^-1, EXPOSANT 0 ET EXPOSANTS NÉGATIFS (puis_inv) ---
function genPuisInv(level) {
  if (level === 1) {
    if (Math.random() < 0.25) {
      const a = randInt(2, 15);
      return {
        type: 'input',
        inputMode: 'text',
        questionLatex: `${a}^{0} = \\text{?}`,
        answer: '1',
        acceptedForms: ['1'],
        hint: `Pour tout nombre non nul, a^{0} = 1.`
      };
    }
    const a = pick([2, 4, 5, 8, 10]);
    const dec = fmtDec(1 / a, 4);
    const decDot = dec.replace(',', '.');
    return {
      type: 'input',
      inputMode: 'math',
      questionLatex: `${a}^{-1} = \\text{?}`,
      answer: `1/${a}`,
      acceptedForms: [`1/${a}`, dec, decDot],
      hint: `L'inverse de ${a} est \\frac{1}{${a}} (attention, ce n'est pas -${a}).`
    };
  }

  if (level === 2) {
    const a = pick([2, 4, 5, 10]);
    const withParens = Math.random() < 0.5;
    const dec = fmtDec(-1 / a, 4);
    const decDot = dec.replace(',', '.');
    if (withParens) {
      return {
        type: 'input',
        inputMode: 'math',
        questionLatex: `(-${a})^{-1} = \\text{?}`,
        answer: `-1/${a}`,
        acceptedForms: [`-1/${a}`, `1/-${a}`, dec, decDot],
        hint: `L'inverse d'un nombre négatif reste négatif : (-${a})^{-1} = -\\frac{1}{${a}}.`
      };
    }
    return {
      type: 'input',
      inputMode: 'math',
      questionLatex: `-${a}^{-1} = \\text{?}`,
      answer: `-1/${a}`,
      acceptedForms: [`-1/${a}`, dec, decDot],
      hint: `La puissance porte d'abord sur ${a}, puis on prend l'opposé.`
    };
  }

  if (level === 3) {
    let a = randInt(2, 9);
    let b = randInt(2, 9);
    while (a === b || gcd(a, b) !== 1) {
      a = randInt(2, 9);
      b = randInt(2, 9);
    }
    const num = Math.random() < 0.35 ? 1 : a;
    return {
      type: 'input',
      inputMode: num === 1 ? 'text' : 'math',
      questionLatex: `\\left(\\frac{${num}}{${b}}\\right)^{-1} = \\text{?}`,
      answer: num === 1 ? String(b) : `${b}/${num}`,
      acceptedForms: num === 1 ? [String(b), `${b}/1`] : [`${b}/${num}`],
      hint: `Pour élever une fraction à la puissance -1, on échange numérateur et dénominateur.`
    };
  }

  // Niveau 4 : synthèse a^-n = 1 / a^n ET (a/b)^-n = (b/a)^n
  if (Math.random() < 0.5) {
    // Fraction à exposant négatif : (a/b)^-n = b^n / a^n
    const [a, b, n] = pick([
      [1, 2, 2],
      [1, 2, 3],
      [1, 3, 2],
      [2, 3, 2],
      [2, 3, 3],
      [3, 2, 2],
      [2, 5, 2],
      [3, 4, 2],
      [1, 5, 2]
    ]);
    const num = b ** n;
    const den = a ** n;
    const isInt = den === 1;
    const ans = isInt ? String(num) : `${num}/${den}`;
    const accepted = isInt
      ? [String(num), `${num}/1`, `${b}^${n}`]
      : [`${num}/${den}`, `(${b}/${a})^${n}`, `${b}^${n}/${a}^${n}`];

    if (!isInt && (den === 4 || den === 8 || den === 9 && false)) {
      const dec = fmtDec(num / den, 4);
      accepted.push(dec, dec.replace(',', '.'));
    }

    return {
      type: 'input',
      inputMode: isInt ? 'text' : 'math',
      questionLatex: `\\left(\\frac{${a}}{${b}}\\right)^{-${n}} = \\text{?}`,
      answer: ans,
      acceptedForms: accepted,
      hint: isInt
        ? `On inverse la fraction puis on applique la puissance : ${b}^{${n}}.`
        : `On inverse d'abord la fraction : \\left(\\frac{${b}}{${a}}\\right)^{${n}} = \\frac{${b}^{${n}}}{${a}^{${n}}}.`
    };
  }

  // Entier à exposant négatif : a^-n = 1 / a^n
  const [a, n] = pick([
    [2, 2],
    [2, 3],
    [2, 4],
    [3, 2],
    [3, 3],
    [4, 2],
    [5, 2],
    [10, 2],
    [10, 3]
  ]);
  const denom = a ** n;
  const accepted = [`1/${denom}`];
  if (a === 2 || a === 5 || a === 10 || denom === 16) {
    const dec = fmtDec(1 / denom, 5);
    accepted.push(dec, dec.replace(',', '.'));
  }
  return {
    type: 'input',
    inputMode: 'math',
    questionLatex: `${a}^{-${n}} = \\text{?}`,
    answer: `1/${denom}`,
    acceptedForms: accepted,
    hint: `${a}^{-${n}} = \\frac{1}{${a}^{${n}}} = \\frac{1}{${denom}}.`
  };
}

// --- 3. CARRÉS, CUBES, EXPOSANT 0 ET SIGNES (puis_signe) ---
function genPuisSigne(level) {
  if (level === 1) {
    const r = Math.random();
    if (r < 0.2) {
      const a = randInt(2, 20);
      return {
        type: 'input',
        questionLatex: `${a}^{0} = \\text{?}`,
        answer: '1',
        acceptedForms: ['1'],
        hint: `Tout nombre non nul à la puissance 0 est égal à 1.`
      };
    }
    const n = r < 0.7 ? 2 : 3;
    const a = n === 2 ? randInt(2, 12) : randInt(2, 5);
    const val = a ** n;
    return {
      type: 'input',
      questionLatex: `${a}^{${n}} = \\text{?}`,
      answer: String(val),
      acceptedForms: [String(val)],
      hint: n === 2 ? `${a} \\times ${a}` : `${a} \\times ${a} \\times ${a}`
    };
  }

  if (level === 2) {
    if (Math.random() < 0.22) {
      const a = randInt(2, 12);
      return {
        type: 'input',
        questionLatex: `(-${a})^{0} = \\text{?}`,
        answer: '1',
        acceptedForms: ['1'],
        hint: `Le nombre (-${a}) tout entier est élevé à la puissance 0 : le résultat est 1.`
      };
    }
    const n = Math.random() < 0.55 ? 2 : 3;
    const a = n === 2 ? randInt(2, 10) : randInt(2, 4);
    const val = (-a) ** n;
    return {
      type: 'input',
      questionLatex: `(-${a})^{${n}} = \\text{?}`,
      answer: String(val),
      acceptedForms: [String(val)],
      hint:
        n === 2
          ? `Exposant pair : (-${a}) \\times (-${a}) est positif.`
          : `Exposant impair : le résultat reste négatif.`
    };
  }

  // Niveaux 3 & 4 : piège -a^2 vs (-a)^2 et -a^0 vs (-a)^0
  if (Math.random() < 0.22) {
    const a = randInt(2, 12);
    const hasParens = Math.random() < 0.5;
    return {
      type: 'input',
      questionLatex: hasParens ? `(-${a})^{0} = \\text{?}` : `-${a}^{0} = \\text{?}`,
      answer: hasParens ? '1' : '-1',
      acceptedForms: [hasParens ? '1' : '-1'],
      hint: hasParens
        ? `La parenthèse inclut le signe « - » : (-${a})^{0} = 1.`
        : `Sans parenthèses, la puissance 0 porte uniquement sur ${a} : -(${a}^{0}) = -1.`
    };
  }

  const n = level === 4 && Math.random() < 0.35 ? 3 : 2;
  const a = n === 2 ? randInt(2, 9) : randInt(2, 4);
  const hasParens = Math.random() < 0.5;
  const val = hasParens ? (-a) ** n : -(a ** n);
  return {
    type: 'input',
    questionLatex: hasParens ? `(-${a})^{${n}} = \\text{?}` : `-${a}^{${n}} = \\text{?}`,
    answer: String(val),
    acceptedForms: [String(val)],
    hint: hasParens
      ? `Le signe « - » est dans la parenthèse : il est aussi mis à la puissance ${n}.`
      : `Sans parenthèses, la puissance porte uniquement sur ${a} : -(${a}^{${n}}).`
  };
}

// --- 4. PUISSANCES DE 10 NÉGATIVES (puis_10_neg) ---
function genPuis10Neg(level) {
  const requireFull = level >= 3;
  const mode =
    level === 1
      ? 'toDecNeg'
      : level === 2
        ? 'toPowNeg'
        : pick(['toDecNeg', 'toPowNeg', 'toDecPos']);

  if (mode === 'toDecPos') return genPuis10Pos(1);

  const n = level === 1 ? randInt(1, 4) : randInt(1, 5);
  const dec = pow10NegStr(n);

  if (mode === 'toDecNeg') {
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: `10^{-${n}} = \\text{?}`,
      answer: dec,
      acceptedForms: [dec, dec.replace(',', '.')],
      hint: `Il y a ${n} chiffre${n > 1 ? 's' : ''} après la virgule (et ${n} zéro${n > 1 ? 's' : ''} en comptant celui avant la virgule).`
    };
  }

  return {
    type: 'input',
    inputMode: requireFull ? 'math' : 'text',
    questionLatex: requireFull
      ? `${dec} = \\text{?} \\quad (\\text{sous forme } 10^n)`
      : `${dec} = 10^{\\text{?}} \\quad (\\text{donne l'exposant})`,
    answer: requireFull ? `10^-${n}` : `-${n}`,
    acceptedForms: requireFull ? [`10^-${n}`] : [`-${n}`, `10^-${n}`],
    hint: `Compte de combien de rangs il faut décaler la virgule vers la droite pour obtenir 1.`
  };
}

// --- 5. MULTIPLIER PAR 10^n / 10^-n (puis_10_mult) ---
function genPuis10Mult(level) {
  const isPos = level === 1 ? true : level === 2 ? false : Math.random() < 0.5;
  const n = randInt(level === 1 ? 0 : 1, 4);
  const base = pick([2.4, 3.7, 0.45, 12.5, 5.08, 0.06, 7.2, 41.3]);
  const res = isPos ? base * 10 ** n : base * 10 ** (-n);
  const dec = fmtDec(res, 6);
  const exp = isPos ? n : -n;

  return {
    type: 'input',
    questionLatex: `${fmtDec(base)} \\times 10^{${exp}} = \\text{?}`,
    answer: dec,
    acceptedForms: [dec, dec.replace(',', '.')],
    hint:
      exp === 0
        ? `10^{0} = 1, le nombre ne change pas.`
        : isPos
          ? `Décale la virgule de ${n} rang${n > 1 ? 's' : ''} vers la droite.`
          : `Décale la virgule de ${n} rang${n > 1 ? 's' : ''} vers la gauche.`
  };
}

// --- 6. PRODUIT DE PUISSANCES (puis_regles_mult) ---
function genPuisReglesMult(level) {
  const requireFull = level >= 3;
  const base = level >= 3 && Math.random() < 0.5 ? 'a' : '10';
  let m = level === 1 ? randInt(2, 6) : randInt(-5, 6);
  let n = level === 1 ? randInt(1, 6) : randInt(-5, 6);
  if (level >= 2 && Math.random() < 0.25) {
    // Force un cas m + n = 0 (ex : 10^3 × 10^-3 = 10^0)
    m = randInt(1, 5) * (Math.random() < 0.5 ? 1 : -1);
    n = -m;
  } else if (n === 0) {
    n = 2;
  }
  const sum = m + n;

  return {
    type: 'input',
    inputMode: requireFull ? 'math' : 'text',
    questionLatex: requireFull
      ? `${base}^{${m}} \\times ${base}^{${n}} = \\text{?}`
      : `${base}^{${m}} \\times ${base}^{${n}} = ${base}^{\\text{?}} \\quad (\\text{donne l'exposant})`,
    answer: requireFull ? `${base}^${sum}` : String(sum),
    acceptedForms: requireFull
      ? sum === 0
        ? [`${base}^0`, '1']
        : sum === 1
          ? [`${base}^1`, base]
          : [`${base}^${sum}`]
      : sum === 0
        ? ['0', `${base}^0`, '1']
        : [String(sum), `${base}^${sum}`],
    hint: `On additionne les exposants : ${m} + (${n}).`
  };
}
// --- 7. VERS & RÉAJUSTEMENT EN NOTATION SCIENTIFIQUE (puis_sci_vers) ---
function genPuisSciVers(level) {
  // Niveau 4 : simplification / réajustement d'écriture scientifique
  if (level === 4) {
    const mode = pick(['bigMant', 'smallMant']);
    const mantBase = pick([1.2, 2.5, 3.4, 4.8, 5.6, 7.2, 8.5]);
    const expOrig = randInt(-3, 4);
    const shift = mode === 'bigMant' ? randInt(1, 2) : -randInt(1, 2);
    const fakeMant = mantBase * 10 ** shift;
    const fakeMantStr = fmtDec(fakeMant, 4);
    const finalExp = expOrig + shift;
    const mantStr = fmtDec(mantBase, 2);
    const mantDot = mantStr.replace(',', '.');

    return {
      type: 'input',
      questionLatex: `\\text{Écriture scientifique de } ${fakeMantStr} \\times 10^{${expOrig}} \\quad (\\text{ex : } 2,5*10^{3})`,
      answer: `${mantStr}*10^${finalExp}`,
      acceptedForms: [
        `${mantStr}*10^${finalExp}`,
        `${mantDot}*10^${finalExp}`,
        `${mantStr}x10^${finalExp}`,
        `${mantDot}x10^${finalExp}`,
        `${mantStr}×10^${finalExp}`,
        `${mantDot}×10^${finalExp}`
      ],
      hint: `Écris d'abord ${fakeMantStr} = ${mantStr} \\times 10^{${shift}}, puis additionne les exposants : ${shift} + (${expOrig}).`
    };
  }

  const isBig = level === 1 ? true : level === 2 ? false : Math.random() < 0.5;
  const exp = isBig ? randInt(2, 5) : -randInt(1, 4);
  const mant = pick([1.5, 2.3, 3.04, 4.7, 5.2, 6.8, 7.25, 8.9, 9.1]);
  const num = mant * 10 ** exp;
  const numDisp = isBig ? fmtIntTex(Math.round(num)) : fmtDec(num, 6);
  const mantStr = fmtDec(mant, 2);
  const mantDot = mantStr.replace(',', '.');

  return {
    type: 'input',
    questionLatex: `\\text{Écriture scientifique de } ${numDisp} \\quad (\\text{ex : } 2,5*10^{3})`,
    answer: `${mantStr}*10^${exp}`,
    acceptedForms: [
      `${mantStr}*10^${exp}`,
      `${mantDot}*10^${exp}`,
      `${mantStr}x10^${exp}`,
      `${mantDot}x10^${exp}`,
      `${mantStr}×10^${exp}`,
      `${mantDot}×10^${exp}`
    ],
    hint: `Place la virgule pour obtenir un nombre entre 1 et 10 : ${mantStr}, puis compte le décalage.`
  };
}

// --- 8. DE LA NOTATION SCIENTIFIQUE AU DÉCIMAL (puis_sci_depuis) ---
function genPuisSciDepuis(level) {
  const isBig = level === 1 ? true : level === 2 ? false : Math.random() < 0.5;
  const exp = isBig ? randInt(2, 4) : -randInt(1, 4);
  const mant = pick([1.4, 2.5, 3.25, 4.8, 5.6, 7.02, 8.3, 9.4]);
  const val = mant * 10 ** exp;
  const dec = fmtDec(val, 6);

  return {
    type: 'input',
    questionLatex: `${fmtDec(mant)} \\times 10^{${exp}} = \\text{?}`,
    answer: dec,
    acceptedForms: [dec, dec.replace(',', '.')],
    hint: isBig
      ? `Décale la virgule de ${exp} rangs vers la droite.`
      : `Décale la virgule de ${Math.abs(exp)} rangs vers la gauche.`
  };
}

// --- 9. QUOTIENT & PUISSANCE DE PUISSANCE (puis_regles_div) ---
function genPuisReglesDiv(level) {
  const requireFull = level >= 3;
  const mode =
    level <= 2 ? 'div' : level === 3 ? 'pow' : pick(['div', 'pow', 'mix']);

  if (mode === 'pow') {
    const m = randInt(-3, 4) || 2;
    const n = randInt(-3, 4) || 3;
    const prod = m * n;
    return {
      type: 'input',
      inputMode: requireFull ? 'math' : 'text',
      questionLatex: requireFull
        ? `(10^{${m}})^{${n}} = \\text{?}`
        : `(10^{${m}})^{${n}} = 10^{\\text{?}} \\quad (\\text{donne l'exposant})`,
      answer: requireFull ? `10^${prod}` : String(prod),
      acceptedForms: requireFull
        ? prod === 0
          ? ['10^0', '1']
          : prod === 1
            ? ['10^1', '10']
            : [`10^${prod}`]
        : [String(prod), `10^${prod}`],
      hint: `On multiplie les exposants : ${m} \\times (${n}).`
    };
  }

  if (mode === 'mix') {
    const a = randInt(2, 5);
    const b = randInt(-3, 4);
    const c = randInt(-4, 3);
    const res = a + b - c;
    return {
      type: 'input',
      inputMode: 'math',
      questionLatex: `\\frac{10^{${a}} \\times 10^{${b}}}{10^{${c}}} = \\text{?}`,
      answer: `10^${res}`,
      acceptedForms:
        res === 0
          ? ['10^0', '1']
          : res === 1
            ? ['10^1', '10']
            : [`10^${res}`],
      hint: `Calcule d'abord le numérateur (${a} + (${b})), puis soustrais l'exposant du bas (${c}).`
    };
  }

  const m = level === 1 ? randInt(4, 9) : randInt(-5, 6);
  const n = level === 1 ? randInt(1, 4) : randInt(-5, 5);
  const diff = m - n;
  return {
    type: 'input',
    inputMode: requireFull ? 'math' : 'text',
    questionLatex: requireFull
      ? `\\frac{10^{${m}}}{10^{${n}}} = \\text{?}`
      : `\\frac{10^{${m}}}{10^{${n}}} = 10^{\\text{?}} \\quad (\\text{donne l'exposant})`,
    answer: requireFull ? `10^${diff}` : String(diff),
    acceptedForms: requireFull
      ? diff === 0
        ? ['10^0', '1']
        : diff === 1
          ? ['10^1', '10']
          : [`10^${diff}`]
      : diff === 0
        ? ['0', '10^0', '1']
        : [String(diff), `10^${diff}`],
    hint: `On soustrait l'exposant du bas : ${m} - (${n}).`
  };
}

// --- 10. PUISSANCE D'UN PRODUIT, QUOTIENT & BASES ≠ 10 (puis_prod_quot) ---
function genPuisProdQuot(level) {
  if (level === 1) {
    // (a/b)^n = a^n / b^n
    const [a, b, n] = pick([
      [2, 3, 2],
      [3, 4, 2],
      [2, 5, 2],
      [4, 5, 2],
      [2, 3, 3],
      [1, 2, 3],
      [3, 5, 2],
      [1, 3, 2]
    ]);
    const num = a ** n;
    const den = b ** n;
    return {
      type: 'input',
      questionLatex: `\\left(\\frac{${a}}{${b}}\\right)^{${n}} = \\text{?}`,
      answer: `${num}/${den}`,
      acceptedForms: [`${num}/${den}`],
      hint: `Applique la puissance au numérateur et au dénominateur : \\frac{${a}^{${n}}}{${b}^{${n}}}.`
    };
  }

  if (level === 2) {
    // (kx)^n
    const [k, n] = pick([
      [2, 2],
      [3, 2],
      [4, 2],
      [5, 2],
      [2, 3],
      [3, 3],
      [-2, 2],
      [-3, 2],
      [-2, 3]
    ]);
    const coeff = k ** n;
    const baseStr = k < 0 ? `(${k}x)` : `(${k}x)`;
    return {
      type: 'input',
      questionLatex: `${baseStr}^{${n}} = \\text{?} \\quad (\\text{ex : } 8x^3)`,
      answer: `${coeff}x^${n}`,
      acceptedForms: [`${coeff}x^${n}`, `${coeff}*x^${n}`],
      hint: `Distribue l'exposant sur le nombre et sur x : (${k})^{${n}} \\times x^{${n}}.`
    };
  }

  if (level === 3) {
    // Regrouper a^n × b^n ou a^n / b^n
    if (Math.random() < 0.5) {
      const [a, b, n] = pick([
        [2, 5, 3],
        [2, 5, 4],
        [2, 3, 2],
        [4, 25, 2],
        [3, 5, 2]
      ]);
      const base = a * b;
      return {
        type: 'input',
        questionLatex: `${a}^{${n}} \\times ${b}^{${n}} = \\text{?}^{${n}} \\quad (\\text{donne la base})`,
        answer: String(base),
        acceptedForms: [String(base), `${base}^${n}`],
        hint: `Même exposant : on regroupe les bases (${a} \\times ${b})^{${n}}.`
      };
    }
    const [b, q, n] = pick([
      [2, 3, 4],
      [3, 2, 3],
      [5, 2, 3],
      [4, 3, 2],
      [2, 5, 2]
    ]);
    const a = b * q;
    return {
      type: 'input',
      questionLatex: `\\frac{${a}^{${n}}}{${b}^{${n}}} = \\text{?}^{${n}} \\quad (\\text{donne la base})`,
      answer: String(q),
      acceptedForms: [String(q), `${q}^${n}`],
      hint: `Même exposant : on regroupe en quotient \\left(\\frac{${a}}{${b}}\\right)^{${n}}.`
    };
  }

  // Niveau 4 : simplification d'expressions de puissances différentes de 10
  const exos = [
    { q: `\\frac{2^{5}}{4^{2}}`, a: '2', forms: ['2', '2^1'], h: `Écris 4^{2} = (2^{2})^{2} = 2^{4}.` },
    { q: `\\frac{9^{2}}{3^{3}}`, a: '3', forms: ['3', '3^1'], h: `Écris 9^{2} = (3^{2})^{2} = 3^{4}.` },
    { q: `\\frac{8^{2}}{2^{4}}`, a: '4', forms: ['4', '2^2'], h: `Écris 8^{2} = (2^{3})^{2} = 2^{6}.` },
    { q: `\\frac{4^{3}}{2^{4}}`, a: '4', forms: ['4', '2^2'], h: `Écris 4^{3} = (2^{2})^{3} = 2^{6}.` },
    { q: `\\frac{25^{2}}{5^{3}}`, a: '5', forms: ['5', '5^1'], h: `Écris 25^{2} = (5^{2})^{2} = 5^{4}.` },
    { q: `\\frac{2^{3} \\times 2^{4}}{2^{5}}`, a: '4', forms: ['4', '2^2'], h: `Regroupe le numérateur : 2^{3+4} = 2^{7}.` },
    { q: `\\frac{3^{5}}{3^{2} \\times 3^{3}}`, a: '1', forms: ['1', '3^0'], h: `Numérateur 3^{5}, dénominateur 3^{5} : résultat 3^{0} = 1.` }
  ];
  const ex = pick(exos);
  return {
    type: 'input',
    questionLatex: `${ex.q} = \\text{?}`,
    answer: ex.a,
    acceptedForms: ex.forms,
    hint: ex.h
  };
}

// --- 11. PRÉFIXES SI & CONVERSIONS (puis_prefixes) ---
const PREFIXES = [
  { name: 'giga', sym: 'G', exp: 9 },
  { name: 'méga', sym: 'M', exp: 6 },
  { name: 'kilo', sym: 'k', exp: 3 },
  { name: 'milli', sym: 'm', exp: -3 },
  { name: 'micro', sym: 'µ', exp: -6 },
  { name: 'nano', sym: 'n', exp: -9 }
];

// Calcule val * 10^exp en écriture décimale exacte (virgule)
function mulPow10Str(val, exp) {
  const s = String(val).replace(',', '.');
  const [intPart, decPart = ''] = s.split('.');
  const digits = intPart + decPart;
  const pointPos = intPart.length + exp;

  if (pointPos <= 0) {
    return `0,${'0'.repeat(-pointPos)}${digits}`.replace(/,?0+$/, '') || '0';
  }
  if (pointPos >= digits.length) {
    return digits + '0'.repeat(pointPos - digits.length);
  }
  const raw = `${digits.slice(0, pointPos)},${digits.slice(pointPos)}`;
  return raw.replace(/,?0+$/, '');
}

function genPuisPrefixes(level) {
  if (level === 1) {
    const p = pick(PREFIXES.filter((x) => [6, 3, -3, -6].includes(x.exp)));
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: `\\text{Préfixe } \\mathbf{${p.name}} \\ (${p.sym}) = 10^{\\text{?}} \\quad (\\text{donne l'exposant})`,
      answer: String(p.exp),
      acceptedForms: [String(p.exp), `10^${p.exp}`],
      hint: `${p.name} (${p.sym}) correspond à 10^{${p.exp}}.`
    };
  }

  if (level === 2) {
    const p = pick(PREFIXES);
    const distractors = PREFIXES.filter((x) => x.sym !== p.sym)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((x) => `${x.name} (${x.sym})`);
    return {
      type: 'mcq',
      questionLatex: `\\text{Quel préfixe correspond à } 10^{${p.exp}} \\text{ ?}`,
      answer: `${p.name} (${p.sym})`,
      distractors,
      hint: `L'exposant ${p.exp} correspond au préfixe ${p.name} (${p.sym}).`
    };
  }

  if (level === 3) {
    // Vers l'unité de base (aucun modèle affiché, puissance de 10 ou décimal acceptés)
    const unit = pick(['m', 'g', 'W', 'L', 'Hz', 's']);
    const p = pick(PREFIXES);
    const val = pick([2, 3.5, 4, 5.2, 7, 1.5]);
    const exp = p.exp;
    const valStr = fmtDec(val, 2);
    const valDot = valStr.replace(',', '.');
    const decStr = mulPow10Str(val, exp);
    const decDot = decStr.replace(',', '.');

    return {
      type: 'input',
      questionLatex: `${valStr}\\text{ ${p.sym}${unit}} = \\text{?}\\text{ ${unit}}`,
      answer: `${valStr}*10^${exp}`,
      acceptedForms: [
        `${valStr}*10^${exp}`,
        `${valDot}*10^${exp}`,
        `${valStr}x10^${exp}`,
        `${valDot}x10^${exp}`,
        `${valStr}×10^${exp}`,
        `${valDot}×10^${exp}`,
        decStr,
        decDot
      ],
      hint: `Remplace simplement le préfixe ${p.sym} par \\times 10^{${exp}}.`
    };
  }

  // Niveau 4 : entre deux préfixes (écart d'exposant, aucun modèle affiché)
  const pairs = [
    { from: 'M', to: 'k', diff: 3, unit: 'W', val: 2 },
    { from: 'G', to: 'M', diff: 3, unit: 'Hz', val: 3 },
    { from: 'k', to: 'm', diff: 6, unit: 'm', val: 1.5 },
    { from: 'm', to: 'µ', diff: 3, unit: 'm', val: 4 },
    { from: 'µ', to: 'n', diff: 3, unit: 's', val: 5 },
    { from: 'k', to: 'M', diff: -3, unit: 'W', val: 3 },
    { from: 'm', to: 'k', diff: -6, unit: 'g', val: 2 },
    { from: 'n', to: 'µ', diff: -3, unit: 'm', val: 7 }
  ];
  const pr = pick(pairs);
  const valStr = fmtDec(pr.val, 2);
  const valDot = valStr.replace(',', '.');
  const decStr = mulPow10Str(pr.val, pr.diff);
  const decDot = decStr.replace(',', '.');

  return {
    type: 'input',
    questionLatex: `${valStr}\\text{ ${pr.from}${pr.unit}} = \\text{?}\\text{ ${pr.to}${pr.unit}}`,
    answer: `${valStr}*10^${pr.diff}`,
    acceptedForms: [
      `${valStr}*10^${pr.diff}`,
      `${valDot}*10^${pr.diff}`,
      `${valStr}x10^${pr.diff}`,
      `${valDot}x10^${pr.diff}`,
      `${valStr}×10^${pr.diff}`,
      `${valDot}×10^${pr.diff}`,
      decStr,
      decDot
    ],
    hint: `Calcule la différence entre les exposants de ${pr.from} et de ${pr.to}.`
  };
}

// --- 12. BOSS PUISSANCES (Shuffle Bag exhaustif) ---
let bossBag = [];
let lastBossSkill = null;

function refillBossBag(level) {
  if (level === 1) {
    bossBag = ['puis_10_pos', 'puis_10_neg', 'puis_inv', 'puis_10_mult', 'puis_prefixes'];
  } else if (level === 2) {
    bossBag = ['puis_signe', 'puis_inv', 'puis_regles_mult', 'puis_regles_div', 'puis_sci_vers'];
  } else {
    bossBag = [
      'puis_10_pos',
      'puis_10_neg',
      'puis_inv',
      'puis_signe',
      'puis_10_mult',
      'puis_regles_mult',
      'puis_sci_vers',
      'puis_sci_depuis',
      'puis_regles_div',
      'puis_prod_quot',
      'puis_prefixes'
    ];
  }
  // Mélange de Fisher-Yates
  for (let i = bossBag.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    [bossBag[i], bossBag[j]] = [bossBag[j], bossBag[i]];
  }
  // Évite la répétition immédiate à la jonction de deux sacs
  if (bossBag.length > 1 && bossBag[bossBag.length - 1] === lastBossSkill) {
    [bossBag[0], bossBag[bossBag.length - 1]] = [bossBag[bossBag.length - 1], bossBag[0]];
  }
}

function genPuisBoss(level) {
  if (bossBag.length === 0) refillBossBag(level);
  const skill = bossBag.pop();
  lastBossSkill = skill;
  const targetLevel = level === 1 ? 2 : level === 2 ? 3 : skill === 'puis_sci_vers' || skill === 'puis_prod_quot' || skill === 'puis_prefixes' ? 4 : 3;
  return generateIle3Question(skill, targetLevel);
}

// --- DISPATCHEUR PRINCIPAL ---
export function generateIle3Question(nodeId, level = 1) {
  switch (nodeId) {
    case 'puis_10_pos':
      return genPuis10Pos(level);
    case 'puis_inv':
      return genPuisInv(level);
    case 'puis_signe':
      return genPuisSigne(level);
    case 'puis_10_neg':
      return genPuis10Neg(level);
    case 'puis_10_mult':
      return genPuis10Mult(level);
    case 'puis_regles_mult':
      return genPuisReglesMult(level);
    case 'puis_sci_vers':
      return genPuisSciVers(level);
    case 'puis_sci_depuis':
      return genPuisSciDepuis(level);
    case 'puis_regles_div':
      return genPuisReglesDiv(level);
    case 'puis_prod_quot':
      return genPuisProdQuot(level);
    case 'puis_prefixes':
      return genPuisPrefixes(level);
    case 'puis_boss':
      return genPuisBoss(level);
    default:
      return genPuis10Pos(1);
  }
}