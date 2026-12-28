/**
 * js/ile5_generators.js
 * Générateurs d'exercices pour l'Île 5 : Calcul littéral (12 nœuds)
 * avec explications détaillées (champ `explanation`) en cas d'erreur.
 */

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randNonZero(min, max) {
  let n = 0;
  while (n === 0) n = randInt(min, max);
  return n;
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

/** Formate un polynôme a*x^2 + b*x + c en LaTeX propre */
function fmtPolyLatex(a, b, c) {
  const parts = [];
  if (a !== 0) {
    if (a === 1) parts.push('x^2');
    else if (a === -1) parts.push('-x^2');
    else parts.push(`${a}x^2`);
  }
  if (b !== 0) {
    const absB = Math.abs(b);
    const term = absB === 1 ? 'x' : `${absB}x`;
    if (parts.length === 0) parts.push(b < 0 ? `-${term}` : term);
    else parts.push(b < 0 ? `- ${term}` : `+ ${term}`);
  }
  if (c !== 0 || parts.length === 0) {
    const absC = Math.abs(c);
    if (parts.length === 0) parts.push(String(c));
    else parts.push(c < 0 ? `- ${absC}` : `+ ${absC}`);
  }
  return parts.join(' ');
}

/** Formate un polynôme a*x^2 + b*x + c en forme canonique compacte (sans espaces) */
function fmtPolyCompact(a, b, c) {
  let s = '';
  if (a !== 0) {
    s += a === 1 ? 'x^2' : a === -1 ? '-x^2' : `${a}x^2`;
  }
  if (b !== 0) {
    const absB = Math.abs(b);
    const term = absB === 1 ? 'x' : `${absB}x`;
    if (!s) s += b < 0 ? `-${term}` : term;
    else s += b < 0 ? `-${term}` : `+${term}`;
  }
  if (c !== 0 || !s) {
    if (!s) s += String(c);
    else s += c < 0 ? `${c}` : `+${c}`;
  }
  return s;
}

/** Formate un terme signé pour les explications (ex: + 3x, - 2) */
function fmtSigned(val, suffix = '') {
  if (val >= 0) return `+ ${val}${suffix}`;
  return `- ${Math.abs(val)}${suffix}`;
}

/** Formate un terme signé en supprimant le coefficient 1 (ex: + x, - x², + 3x) */
function fmtSignedTerm(val, unit = '', withLeadingSign = false) {
  if (val === 0) return '';
  const abs = Math.abs(val);
  const coeff = unit && abs === 1 ? '' : String(abs);
  if (val < 0) return withLeadingSign ? `- ${coeff}${unit}` : `-${coeff}${unit}`;
  return withLeadingSign ? `+ ${coeff}${unit}` : `${coeff}${unit}`;
}

/** Génère les variantes d'ordre acceptées pour a*x^2 + b*x + c */
function polyAcceptedForms(a, b, c) {
  const forms = new Set();
  forms.add(fmtPolyCompact(a, b, c));
  // Variante avec b et c inversés (ex : 3x+2 ou 2+3x)
  if (a === 0 && b !== 0 && c !== 0) {
    const termB = Math.abs(b) === 1 ? 'x' : `${Math.abs(b)}x`;
    forms.add(`${c}${b > 0 ? '+' : '-'}${termB}`);
  }
  // Variante avec x^2 et c inversés (ex : x^2-9 ou -9+x^2)
  if (a !== 0 && b === 0 && c !== 0) {
    const termA = a === 1 ? 'x^2' : a === -1 ? '-x^2' : `${a}x^2`;
    forms.add(`${c}${a > 0 ? '+' : ''}${termA}`);
  }
  return [...forms];
}

// --- 1. CONVENTIONS & ÉCRITURE SIMPLIFIÉE (lit_conv) ---
function genLitConv(level) {
  if (level === 1) {
    const mode = pick(['ax', '1x', 'm1x', 'xa']);
    const a = randInt(2, 9);
    if (mode === '1x') {
      return {
        type: 'input',
        inputMode: 'text',
        questionLatex: `\\text{Simplifie l'écriture : } 1 \\times x`,
        answer: 'x',
        acceptedForms: ['x'],
        hint: `Le facteur 1 est sous-entendu : 1 × x = x.`,
        explanation: `Multiplier par 1 ne change pas le nombre : 1 × x s'écrit simplement x.`
      };
    }
    if (mode === 'm1x') {
      return {
        type: 'input',
        inputMode: 'text',
        questionLatex: `\\text{Simplifie l'écriture : } (-1) \\times x`,
        answer: '-x',
        acceptedForms: ['-x'],
        hint: `On écrit simplement -x au lieu de -1x.`,
        explanation: `(-1) × x est l'opposé de x : on supprime le 1 et le signe × pour écrire -x.`
      };
    }
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: `\\text{Simplifie l'écriture : } ${mode === 'ax' ? `${a} \\times x` : `x \\times ${a}`}`,
      answer: `${a}x`,
      acceptedForms: [`${a}x`],
      hint: `On place toujours le nombre devant la lettre, sans le signe ×.`,
      explanation: `Par convention, on supprime le signe × entre un nombre et une lettre, et on écrit le nombre devant : ${a}x.`
    };
  }

  if (level === 2) {
    const mode = pick(['xx', 'axx', 'xxx']);
    if (mode === 'xx') {
      return {
        type: 'input',
        inputMode: 'math',
        questionLatex: `\\text{Simplifie l'écriture : } x \\times x`,
        answer: 'x^2',
        acceptedForms: ['x^2', 'x²'],
        hint: `Le produit de x par lui-même se note x².`,
        explanation: `On multiplie x par lui-même (2 facteurs identiques) : x × x = x².`
      };
    }
    if (mode === 'xxx') {
      return {
        type: 'input',
        inputMode: 'math',
        questionLatex: `\\text{Simplifie l'écriture : } x \\times x \\times x`,
        answer: 'x^3',
        acceptedForms: ['x^3', 'x³'],
        hint: `Le produit de trois facteurs x se note x³.`,
        explanation: `Il y a 3 facteurs x multipliés entre eux : x × x × x = x³.`
      };
    }
    const a = randInt(2, 9);
    return {
      type: 'input',
      inputMode: 'math',
      questionLatex: `\\text{Simplifie l'écriture : } ${a} \\times x \\times x`,
      answer: `${a}x^2`,
      acceptedForms: [`${a}x^2`, `${a}x²`],
      hint: `Le carré ne porte que sur x : ${a}x².`,
      explanation: `On regroupe les facteurs identiques : x × x = x², puis on place le coefficient ${a} devant → ${a}x².`
    };
  }

  // Niveau 3 : distinguer 2x et x², et expressions mixtes
  const a = randInt(2, 8);
  const b = randInt(1, 9);
  if (Math.random() < 0.5) {
    return {
      type: 'input',
      inputMode: 'math',
      questionLatex: `\\text{Simplifie : } x \\times x + ${a} \\times x`,
      answer: `x^2+${a}x`,
      acceptedForms: [`x^2+${a}x`, `${a}x+x^2`],
      hint: `x × x = x² et ${a} × x = ${a}x. On ne peut pas les additionner.`,
      explanation: `On simplifie chaque produit : x × x = x² et ${a} × x = ${a}x. Comme ils n'ont pas la même puissance, on laisse la somme : x² + ${a}x.`
    };
  }
  const ans = `${a}x+${b}`;
  return {
    type: 'input',
    inputMode: 'text',
    questionLatex: `\\text{Simplifie : } x \\times ${a} + ${b} \\times 1`,
    answer: ans,
    acceptedForms: [ans, `${b}+${a}x`],
    hint: `Simplifie chaque terme séparément : ${a}x et ${b}.`,
    explanation: `x × ${a} s'écrit ${a}x et ${b} × 1 = ${b}. On obtient ${a}x + ${b}.`
  };
}

// --- 2. SUBSTITUER / ÉVALUER (lit_subst) ---
function genLitSubst(level) {
  if (level === 1) {
    const a = randInt(2, 6);
    const b = randNonZero(-9, 9);
    const x = randInt(1, 6);
    const val = a * x + b;
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: `\\text{Calcule } ${fmtPolyLatex(0, a, b)} \\text{ pour } x = ${x}`,
      answer: String(val),
      acceptedForms: [String(val)],
      hint: `Remplace x par ${x} : ${a} × ${x} ${fmtSigned(b)}.`,
      explanation: `On remplace x par ${x} : ${a} × ${x} ${fmtSigned(b)} = ${a * x} ${fmtSigned(b)} = ${val}.`
    };
  }

  if (level === 2) {
    const a = randNonZero(-5, 5);
    const b = randNonZero(-9, 9);
    const x = randInt(-5, -1);
    const val = a * x + b;
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: `\\text{Calcule } ${fmtPolyLatex(0, a, b)} \\text{ pour } x = ${x}`,
      answer: String(val),
      acceptedForms: [String(val)],
      hint: `N'oublie pas les parenthèses : ${a} × (${x}) ${fmtSigned(b)}.`,
      explanation: `On remplace x par (${x}) : ${a} × (${x}) ${fmtSigned(b)} = ${a * x} ${fmtSigned(b)} = ${val}.`
    };
  }

  if (level === 3) {
    const x = randInt(-5, -2);
    const useMinus = Math.random() < 0.5;
    const val = useMinus ? -(x * x) : x * x;
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: `\\text{Calcule } ${useMinus ? '-x^2' : 'x^2'} \\text{ pour } x = ${x}`,
      answer: String(val),
      acceptedForms: [String(val)],
      hint: useMinus
        ? `Calcule d'abord (${x})² = ${x * x}, puis prends l'opposé.`
        : `Le carré d'un nombre négatif est positif : (${x}) × (${x}) = ${x * x}.`,
      explanation: useMinus
        ? `-x² signifie -(x²) : -(${x})² = -(${x * x}) = ${val}.`
        : `x² avec x = ${x} : (${x})² = (${x}) × (${x}) = ${val}.`
    };
  }

  // Niveau 4 : polynôme du 2nd degré
  const a = pick([1, -1, 2]);
  const b = randNonZero(-4, 4);
  const c = randNonZero(-6, 6);
  const x = pick([-3, -2, -1, 2, 3]);
  const val = a * x * x + b * x + c;
  return {
    type: 'input',
    inputMode: 'text',
    questionLatex: `\\text{Calcule } ${fmtPolyLatex(a, b, c)} \\text{ pour } x = ${x}`,
    answer: String(val),
    acceptedForms: [String(val)],
    hint: `Remplace x par (${x}) en respectant les priorités (carré d'abord, puis multiplication).`,
    explanation: `On remplace x par (${x}) : ${a}×(${x})² ${fmtSigned(b)}×(${x}) ${fmtSigned(c)} = ${a * x * x} ${fmtSigned(b * x)} ${fmtSigned(c)} = ${val}.`
  };
}

// --- 3. RÉDUIRE UNE SOMME (lit_reduire_add) ---
function genLitReduireAdd(level) {
  if (level === 1) {
    const a = randInt(2, 8);
    const b = randInt(1, 8);
    const sum = a + b;
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: `\\text{Réduis : } ${a}x + ${b}x`,
      answer: `${sum}x`,
      acceptedForms: [`${sum}x`],
      hint: `Additionne les coefficients devant x : ${a} + ${b}.`,
      explanation: `On additionne les coefficients de x : (${a} + ${b})x = ${sum}x.`
    };
  }

  if (level === 2) {
    const a = randNonZero(-7, 7);
    const b = randNonZero(-7, 7);
    const c = randNonZero(-6, 6);
    const d = randNonZero(-6, 6);
    const coeffX = a + c;
    const coeffC = b + d;
    const ans = fmtPolyCompact(0, coeffX, coeffC);

    const expr = `${fmtPolyLatex(0, a, b)} ${fmtSignedTerm(c, 'x', true)} ${fmtSigned(d)}`;
    const xDetail = `${fmtSignedTerm(a, 'x')} ${fmtSignedTerm(c, 'x', true)} = ${fmtSignedTerm(coeffX, 'x') || '0'}`;
    const cDetail = `${b} ${fmtSigned(d)} = ${coeffC}`;

    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: `\\text{Réduis : } ${expr}`,
      answer: ans,
      acceptedForms: polyAcceptedForms(0, coeffX, coeffC),
      hint: `Regroupe les termes en x ensemble (${a} + ${c}) et les nombres ensemble (${b} + ${d}).`,
      explanation: `Termes en x : ${xDetail}. Constantes : ${cDetail}. Résultat : ${ans}.`
    };
  }

  // Niveau 3 : deux termes en x², deux termes en x et deux constantes
  const a1 = randNonZero(-4, 4);
  const a2 = randNonZero(-3, 3);
  const b1 = randNonZero(-5, 5);
  const b2 = randNonZero(-5, 5);
  const c1 = randNonZero(-6, 6);
  const c2 = randNonZero(-5, 5);
  const A = a1 + a2;
  const B = b1 + b2;
  const C = c1 + c2;
  const ans = fmtPolyCompact(A, B, C);

  const expr = `${fmtPolyLatex(a1, b1, c1)} ${fmtSignedTerm(a2, 'x^2', true)} ${fmtSignedTerm(b2, 'x', true)} ${fmtSigned(c2)}`;
  const x2Detail = `${fmtSignedTerm(a1, 'x²')} ${fmtSignedTerm(a2, 'x²', true)} = ${fmtSignedTerm(A, 'x²') || '0'}`;
  const xDetail = `${fmtSignedTerm(b1, 'x')} ${fmtSignedTerm(b2, 'x', true)} = ${fmtSignedTerm(B, 'x') || '0'}`;
  const cDetail = `${c1} ${fmtSigned(c2)} = ${C}`;

  return {
    type: 'input',
    inputMode: 'math',
    questionLatex: `\\text{Réduis : } ${expr}`,
    answer: ans,
    acceptedForms: polyAcceptedForms(A, B, C),
    hint: `Regroupe uniquement les termes de même degré : x² avec x², x avec x, nombres avec nombres.`,
    explanation: `Termes en x² : ${x2Detail}. Termes en x : ${xDetail}. Constantes : ${cDetail}. Résultat : ${ans}.`
  };
}

// --- 4. RÉDUIRE UN PRODUIT (lit_reduire_prod) ---
function genLitReduireProd(level) {
  if (level === 1) {
    const a = randInt(2, 9);
    const b = randInt(2, 9);
    const prod = a * b;
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: `\\text{Réduis : } ${a}x \\times ${b}`,
      answer: `${prod}x`,
      acceptedForms: [`${prod}x`],
      hint: `Multiplie les nombres entre eux : ${a} × ${b}.`,
      explanation: `On multiplie les nombres entre eux : (${a} × ${b})x = ${prod}x.`
    };
  }

  if (level === 2) {
    const a = randNonZero(-6, 6);
    const b = randNonZero(-6, 6);
    const prod = a * b;
    return {
      type: 'input',
      inputMode: 'math',
      questionLatex: `\\text{Réduis : } (${a}x) \\times (${b}x)`,
      answer: fmtPolyCompact(prod, 0, 0),
      acceptedForms: polyAcceptedForms(prod, 0, 0),
      hint: `Multiplie les nombres (${a} × ${b}) et les lettres (x × x = x²).`,
      explanation: `On multiplie les nombres (${a} × ${b} = ${prod}) et les lettres (x × x = x²) → ${fmtPolyCompact(prod, 0, 0)}.`
    };
  }

  // Niveau 3 : (ax)^2
  const a = randNonZero(-7, 7);
  if (a === 1 || a === -1) return genLitReduireProd(3);
  const coeff = a * a;
  return {
    type: 'input',
    inputMode: 'math',
    questionLatex: `\\text{Développe : } (${a}x)^2`,
    answer: `${coeff}x^2`,
    acceptedForms: [`${coeff}x^2`, `${coeff}x²`],
    hint: `Applique le carré au nombre ET à x : (${a})² × x².`,
    explanation: `On élève le nombre ET la lettre au carré : (${a}x)² = (${a})² × x² = ${coeff}x².`
  };
}

// --- 5. SUPPRIMER DES PARENTHÈSES (lit_paren) ---
function genLitParen(level) {
  const b = randNonZero(-6, 6);
  const c = randNonZero(-8, 8);
  const inside = fmtPolyLatex(0, b, c);

  if (level === 1) {
    const a = randNonZero(-6, 6);
    const ans = fmtPolyCompact(0, a + b, c);
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: `\\text{Réduis : } ${a}x + (${inside})`,
      answer: ans,
      acceptedForms: polyAcceptedForms(0, a + b, c),
      hint: `Un signe + devant une parenthèse ne change aucun signe à l'intérieur.`,
      explanation: `Le signe + devant les parenthèses conserve tous les signes : ${a}x ${fmtSigned(b, 'x')} ${fmtSigned(c)} = ${ans}.`
    };
  }

  if (level === 2) {
    const a = randNonZero(-6, 6);
    const ans = fmtPolyCompact(0, a - b, -c);
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: `\\text{Réduis : } ${a}x - (${inside})`,
      answer: ans,
      acceptedForms: polyAcceptedForms(0, a - b, -c),
      hint: `Un signe - devant une parenthèse change le signe de CHAQUE terme à l'intérieur.`,
      explanation: `Le signe - devant les parenthèses inverse chaque signe : ${a}x ${fmtSigned(-b, 'x')} ${fmtSigned(-c)} = ${ans}.`
    };
  }

  // Niveau 3 : suppression combinée
  const a = randNonZero(-5, 5);
  const d = randNonZero(-5, 5);
  const ans = fmtPolyCompact(0, a - b, d - c);
  return {
    type: 'input',
    inputMode: 'text',
    questionLatex: `\\text{Réduis : } ${fmtPolyLatex(0, a, d)} - (${inside})`,
    answer: ans,
    acceptedForms: polyAcceptedForms(0, a - b, d - c),
    hint: `Enlève les parenthèses en changeant les signes de ${inside}, puis regroupe les termes.`,
    explanation: `On inverse les signes dans la parenthèse : ${a}x ${fmtSigned(d)} ${fmtSigned(-b, 'x')} ${fmtSigned(-c)}. Puis on regroupe → ${ans}.`
  };
}

// --- 6. SIMPLE DISTRIBUTIVITÉ (lit_dist_simple) ---
function genLitDistSimple(level) {
  if (level === 1) {
    const k = randInt(2, 6);
    const a = randInt(1, 4);
    const b = randNonZero(-7, 7);
    const ans = fmtPolyCompact(0, k * a, k * b);
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: `\\text{Développe : } ${k}(${fmtPolyLatex(0, a, b)})`,
      answer: ans,
      acceptedForms: polyAcceptedForms(0, k * a, k * b),
      hint: `Distribue ${k} sur chaque terme : ${k} × ${a}x et ${k} × (${b}).`,
      explanation: `On distribue ${k} : ${k} × (${a}x) = ${k * a}x et ${k} × (${b}) = ${k * b}. Résultat : ${ans}.`
    };
  }

  if (level === 2) {
    const k = randInt(-6, -2);
    const a = randInt(1, 4);
    const b = randNonZero(-7, 7);
    const ans = fmtPolyCompact(0, k * a, k * b);
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: `\\text{Développe : } ${k}(${fmtPolyLatex(0, a, b)})`,
      answer: ans,
      acceptedForms: polyAcceptedForms(0, k * a, k * b),
      hint: `Attention au signe négatif : distribue ${k} sur les deux termes.`,
      explanation: `On distribue ${k} : (${k}) × (${a}x) = ${k * a}x et (${k}) × (${b}) = ${k * b}. Résultat : ${ans}.`
    };
  }

  if (level === 3) {
    const a = randNonZero(-4, 4);
    const b = randNonZero(-7, 7);
    const ans = fmtPolyCompact(a, b, 0);
    return {
      type: 'input',
      inputMode: 'math',
      questionLatex: `\\text{Développe : } x(${fmtPolyLatex(0, a, b)})`,
      answer: ans,
      acceptedForms: polyAcceptedForms(a, b, 0),
      hint: `Distribue x sur chaque terme (x × x = x²).`,
      explanation: `On distribue x : x × (${a}x) = ${a}x² et x × (${b}) = ${b}x. Résultat : ${ans}.`
    };
  }

  // Niveau 4 : développer puis réduire avec un terme ajouté
  const k = randNonZero(-4, 4);
  const a = randInt(1, 3);
  const b = randNonZero(-5, 5);
  const extra = randNonZero(-6, 6);
  const ans = fmtPolyCompact(0, k * a, k * b + extra);
  return {
    type: 'input',
    inputMode: 'text',
    questionLatex: `\\text{Développe et réduis : } ${k}(${fmtPolyLatex(0, a, b)}) ${fmtSigned(extra)}`,
    answer: ans,
    acceptedForms: polyAcceptedForms(0, k * a, k * b + extra),
    hint: `Commence par distribuer ${k}, puis regroupe les nombres constants.`,
    explanation: `On distribue ${k} : ${k * a}x ${fmtSigned(k * b)}. Puis on ajoute (${extra}) : ${k * b} ${fmtSigned(extra)} = ${k * b + extra}. Résultat : ${ans}.`
  };
}

// --- 7. DOUBLE DISTRIBUTIVITÉ (lit_dist_double) ---
function genLitDistDouble(level) {
  let a = 1, c = 1, b, d;
  if (level === 1) {
    b = randInt(1, 6);
    d = randInt(1, 6);
  } else if (level === 2) {
    b = randNonZero(-6, 6);
    d = randNonZero(-6, 6);
  } else {
    a = randInt(1, 3);
    c = randInt(1, 3);
    if (a === 1 && c === 1) a = 2;
    b = randNonZero(-5, 5);
    d = randNonZero(-5, 5);
  }

  const A = a * c;
  const B = a * d + b * c;
  const C = b * d;
  const f1 = fmtPolyLatex(0, a, b);
  const f2 = fmtPolyLatex(0, c, d);
  const ans = fmtPolyCompact(A, B, C);

  return {
    type: 'input',
    inputMode: 'math',
    questionLatex: `\\text{Développe et réduis : } (${f1})(${f2})`,
    answer: ans,
    acceptedForms: polyAcceptedForms(A, B, C),
    hint: `Développe les 4 produits, puis regroupe les termes en x.`,
    explanation: `4 produits : ${A}x² ${fmtSigned(a * d, 'x')} ${fmtSigned(b * c, 'x')} ${fmtSigned(C)}. En regroupant les termes en x → ${ans}.`
  };
}

// --- 8. FACTORISER AVEC FACTEUR COMMUN (lit_fact_comm) ---
function genLitFactComm(level) {
  if (level === 1) {
    const k = randInt(2, 6);
    let a = randInt(1, 4);
    let b = randInt(1, 5);
    while (gcd(a, b) !== 1) b = randInt(1, 5);
    const sign = pick([1, -1]);
    const expr = fmtPolyLatex(0, k * a, sign * k * b);
    const inside = fmtPolyCompact(0, a, sign * b);
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: `\\text{Factorise : } ${expr}`,
      answer: `${k}(${inside})`,
      acceptedForms: [`${k}(${inside})`],
      hint: `Le facteur commun est ${k}.`,
      explanation: `Les deux termes sont divisibles par ${k} : ${k} × ${a}x ${sign > 0 ? '+' : '-'} ${k} × ${b} = ${k}(${inside}).`
    };
  }

  if (level === 2) {
    const a = randInt(1, 3);
    const b = randNonZero(-7, 7);
    const expr = fmtPolyLatex(a, b, 0);
    const inside = fmtPolyCompact(0, a, b);
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: `\\text{Factorise : } ${expr}`,
      answer: `x(${inside})`,
      acceptedForms: [`x(${inside})`],
      hint: `x est présent dans les deux termes : mets x en facteur.`,
      explanation: `x est facteur commun : x × (${a === 1 ? 'x' : `${a}x`}) ${fmtSigned(b)} × x = x(${inside}).`
    };
  }

  if (level === 3) {
    const k = randInt(2, 5);
    let a = randInt(1, 3);
    let b = randInt(1, 5);
    while (gcd(a, b) !== 1) b = randInt(1, 5);
    const sign = pick([1, -1]);
    const expr = fmtPolyLatex(k * a, sign * k * b, 0);
    const inside = fmtPolyCompact(0, a, sign * b);
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: `\\text{Factorise : } ${expr}`,
      answer: `${k}x(${inside})`,
      acceptedForms: [`${k}x(${inside})`],
      hint: `Le facteur commun le plus grand est ${k}x.`,
      explanation: `On met ${k}x en facteur : ${k}x × (${a === 1 ? 'x' : `${a}x`}) ${sign > 0 ? '+' : '-'} ${k}x × ${b} = ${k}x(${inside}).`
    };
  }

  // Niveau 4 : facteur commun entre parenthèses (x+a)(bx+c) + (x+a)(dx+e)
  const m = randNonZero(-4, 4);
  const common = fmtPolyLatex(0, 1, m);
  const commonC = fmtPolyCompact(0, 1, m);
  const p = randInt(1, 4);
  const q = randInt(1, 4);
  const c1 = randNonZero(-5, 5);
  const c2 = randNonZero(-5, 5);
  const resInside = fmtPolyCompact(0, p + q, c1 + c2);
  return {
    type: 'input',
    inputMode: 'text',
    questionLatex: `\\text{Factorise : } (${common})(${fmtPolyLatex(0, p, c1)}) + (${common})(${fmtPolyLatex(0, q, c2)})`,
    answer: `(${commonC})(${resInside})`,
    acceptedForms: [`(${commonC})(${resInside})`, `(${resInside})(${commonC})`],
    hint: `Le facteur commun est (${common}). Regroupe le reste dans la seconde parenthèse.`,
    explanation: `On met (${commonC}) en facteur : (${commonC})[(${fmtPolyCompact(0, p, c1)}) + (${fmtPolyCompact(0, q, c2)})] = (${commonC})(${resInside}).`
  };
}

// --- 9. IDENTITÉS REMARQUABLES : DÉVELOPPER (lit_id_rem_dev) ---
function genLitIdRemDev(level) {
  if (level === 1) {
    const a = randInt(1, 7);
    const isPlus = Math.random() < 0.5;
    const B = isPlus ? 2 * a : -2 * a;
    const ans = fmtPolyCompact(1, B, a * a);
    return {
      type: 'input',
      inputMode: 'math',
      questionLatex: `\\text{Développe : } (x ${isPlus ? '+' : '-'} ${a})^2`,
      answer: ans,
      acceptedForms: polyAcceptedForms(1, B, a * a),
      hint: `Utilise (a ${isPlus ? '+' : '-'} b)² = a² ${isPlus ? '+' : '-'} 2ab + b².`,
      explanation: `x² ${isPlus ? '+' : '-'} 2×x×${a} + ${a}² = ${ans}.`
    };
  }

  if (level === 2) {
    const a = randInt(2, 9);
    const swap = Math.random() < 0.5;
    const q = swap ? `(x + ${a})(x - ${a})` : `(x - ${a})(x + ${a})`;
    const ans = fmtPolyCompact(1, 0, -(a * a));
    return {
      type: 'input',
      inputMode: 'math',
      questionLatex: `\\text{Développe : } ${q}`,
      answer: ans,
      acceptedForms: polyAcceptedForms(1, 0, -(a * a)),
      hint: `Utilise (a - b)(a + b) = a² - b².`,
      explanation: `(a - b)(a + b) = a² - b² avec a = x et b = ${a} → x² - ${a}² = ${ans}.`
    };
  }

  // Niveau 3 : avec coefficient (ax ± b)² ou (ax - b)(ax + b)
  const a = randInt(2, 4);
  const b = randInt(1, 5);
  const mode = pick(['plus', 'minus', 'diff']);
  if (mode === 'diff') {
    const ans = fmtPolyCompact(a * a, 0, -(b * b));
    return {
      type: 'input',
      inputMode: 'math',
      questionLatex: `\\text{Développe : } (${a}x - ${b})(${a}x + ${b})`,
      answer: ans,
      acceptedForms: polyAcceptedForms(a * a, 0, -(b * b)),
      hint: `(${a}x)² - ${b}² = ${a * a}x² - ${b * b}.`,
      explanation: `a² - b² = (${a}x)² - ${b}² = ${a * a}x² - ${b * b}.`
    };
  }
  const sign = mode === 'plus' ? 1 : -1;
  const ans = fmtPolyCompact(a * a, sign * 2 * a * b, b * b);
  return {
    type: 'input',
    inputMode: 'math',
    questionLatex: `\\text{Développe : } (${a}x ${sign > 0 ? '+' : '-'} ${b})^2`,
    answer: ans,
    acceptedForms: polyAcceptedForms(a * a, sign * 2 * a * b, b * b),
    hint: `N'oublie pas le double produit : 2 × ${a}x × ${b}.`,
    explanation: `(${a}x)² ${sign > 0 ? '+' : '-'} 2×${a}x×${b} + ${b}² = ${a * a}x² ${sign > 0 ? '+' : '-'} ${2 * a * b}x + ${b * b}.`
  };
}

// --- 10. IDENTITÉS REMARQUABLES : FACTORISER (lit_id_rem_fact) ---
function genLitIdRemFact(level) {
  if (level === 1) {
    const a = randInt(2, 10);
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: `\\text{Factorise : } x^2 - ${a * a}`,
      answer: `(x-${a})(x+${a})`,
      acceptedForms: [`(x-${a})(x+${a})`, `(x+${a})(x-${a})`],
      hint: `Reconnais a² - b² = (a - b)(a + b) avec b = ${a}.`,
      explanation: `a² - b² = (a - b)(a + b) avec a = x et b = ${a} (car ${a}² = ${a * a}) → (x - ${a})(x + ${a}).`
    };
  }

  if (level === 2) {
    const a = randInt(2, 5);
    const b = randInt(1, 6);
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: `\\text{Factorise : } ${a * a}x^2 - ${b * b}`,
      answer: `(${a}x-${b})(${a}x+${b})`,
      acceptedForms: [`(${a}x-${b})(${a}x+${b})`, `(${a}x+${b})(${a}x-${b})`],
      hint: `${a * a}x² = (${a}x)² et ${b * b} = ${b}².`,
      explanation: `On reconnaît (${a}x)² - ${b}² = (${a}x - ${b})(${a}x + ${b}).`
    };
  }

  // Niveau 3 : carrés parfaits x² ± 2ax + a²
  const a = randInt(2, 7);
  const sign = pick([1, -1]);
  const s = sign > 0 ? '+' : '-';
  return {
    type: 'input',
    inputMode: 'math',
    questionLatex: `\\text{Factorise : } ${fmtPolyLatex(1, sign * 2 * a, a * a)}`,
    answer: `(x${s}${a})^2`,
    acceptedForms: [`(x${s}${a})^2`, `(x${s}${a})²`, `(x${s}${a})(x${s}${a})`],
    hint: `Reconnais un carré parfait : a² ${s} 2ab + b² = (a ${s} b)².`,
    explanation: `On vérifie le double produit : 2 × x × ${a} = ${2 * a}x. On reconnaît donc (x ${s} ${a})².`
  };
}

// --- 11. PROGRAMMES DE CALCUL (lit_expr_progr) ---
function genLitExprProgr(level) {
  if (level === 1) {
    const a = randInt(2, 6);
    const b = randInt(1, 9);
    const isAdd = Math.random() < 0.5;
    const ans = fmtPolyCompact(0, a, isAdd ? b : -b);
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: `\\text{Choisir } x, \\text{ multiplier par } ${a}, \\text{ puis ${isAdd ? 'ajouter' : 'soustraire'} } ${b}.`,
      answer: ans,
      acceptedForms: polyAcceptedForms(0, a, isAdd ? b : -b),
      hint: `Traduis étape par étape : x → ${a}x → ${fmtPolyLatex(0, a, isAdd ? b : -b)}.`,
      explanation: `Étape 1 : x × ${a} = ${a}x. Étape 2 : on ${isAdd ? 'ajoute' : 'soustrait'} ${b} → ${ans}.`
    };
  }

  if (level === 2) {
    const a = randInt(1, 6);
    const k = randInt(2, 5);
    const isAdd = Math.random() < 0.5;
    const s = isAdd ? '+' : '-';
    const c = isAdd ? a : -a;
    return {
      type: 'input',
      inputMode: 'text',
      questionLatex: `\\text{Choisir } x, \\text{ ${isAdd ? 'ajouter' : 'soustraire'} } ${a}, \\text{ puis multiplier le résultat par } ${k}. \\text{ (non développé)}`,
      answer: `${k}(x${s}${a})`,
      acceptedForms: [`${k}(x${s}${a})`, `(x${s}${a})${k}`, fmtPolyCompact(0, k, k * c)],
      hint: `Il faut des parenthèses : (x ${s} ${a}) multiplié par ${k}.`,
      explanation: `Étape 1 : x ${s} ${a}. Étape 2 : on multiplie TOUT le résultat par ${k}, d'où les parenthèses : ${k}(x ${s} ${a}).`
    };
  }

  // Niveau 3 : écrire et réduire
  const a = randInt(1, 5);
  const k = randInt(2, 4);
  const r = randInt(1, 8);
  const ans = fmtPolyCompact(0, k, k * a - r);
  return {
    type: 'input',
    inputMode: 'text',
    questionLatex: `\\text{Choisir } x, \\text{ ajouter } ${a}, \\text{ multiplier par } ${k}, \\text{ puis retirer } ${r}. \\text{ (forme réduite)}`,
    answer: ans,
    acceptedForms: polyAcceptedForms(0, k, k * a - r),
    hint: `Écris ${k}(x + ${a}) - ${r}, puis développe et réduis.`,
    explanation: `On obtient ${k}(x + ${a}) - ${r} = ${k}x + ${k * a} - ${r} = ${ans}.`
  };
}

// --- 12. BOSS CALCUL LITTÉRAL (Shuffle Bag exhaustif) ---
let bossBag = [];
let lastBossSkill = null;

function refillBossBag(level) {
  if (level === 1) {
    bossBag = ['lit_conv', 'lit_subst', 'lit_reduire_add', 'lit_reduire_prod'];
  } else if (level === 2) {
    bossBag = ['lit_paren', 'lit_dist_simple', 'lit_fact_comm', 'lit_expr_progr'];
  } else {
    bossBag = [
      'lit_conv',
      'lit_subst',
      'lit_reduire_add',
      'lit_reduire_prod',
      'lit_paren',
      'lit_dist_simple',
      'lit_dist_double',
      'lit_fact_comm',
      'lit_id_rem_dev',
      'lit_id_rem_fact',
      'lit_expr_progr'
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

function genLitBoss(level) {
  if (bossBag.length === 0) refillBossBag(level);
  const skill = bossBag.pop();
  lastBossSkill = skill;
  const targetLevel = level === 1 ? 2 : level === 2 ? 3 : 3;
  return generateIle5Question(skill, targetLevel);
}

// --- DISPATCHEUR PRINCIPAL ---
export function generateIle5Question(nodeId, level = 1) {
  switch (nodeId) {
    case 'lit_conv':
      return genLitConv(level);
    case 'lit_subst':
      return genLitSubst(level);
    case 'lit_reduire_add':
      return genLitReduireAdd(level);
    case 'lit_reduire_prod':
      return genLitReduireProd(level);
    case 'lit_paren':
      return genLitParen(level);
    case 'lit_dist_simple':
      return genLitDistSimple(level);
    case 'lit_dist_double':
      return genLitDistDouble(level);
    case 'lit_fact_comm':
      return genLitFactComm(level);
    case 'lit_id_rem_dev':
      return genLitIdRemDev(level);
    case 'lit_id_rem_fact':
      return genLitIdRemFact(level);
    case 'lit_expr_progr':
      return genLitExprProgr(level);
    case 'lit_boss':
      return genLitBoss(level);
    default:
      return genLitConv(1);
  }
}