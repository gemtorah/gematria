/* ==========================================================================
 * alphabet-greek.js — Greek isopsephy tables (standard, ordinal, small).
 * Part of the Gematria module set (see gematria.js for the layout).
 * ========================================================================== */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory(require('./core.js'));
  } else {
    const M = root.GematriaModules = root.GematriaModules || {};
    M.greek = factory(M.core);
  }
})(globalThis, function (core) {
  'use strict';
  const { assert, tiered } = core;

  // 27-letter numeric alphabet: digamma (6), koppa (90), sampi (900) included.
  const GREEK_ORDER = Array.from('αβγδεϝζηθικλμνξοπϙρστυφχψωϡ');
  const GREEK_EQUIV = { 'ς': 'σ', 'ϛ': 'ϝ' };            // final sigma, stigma

  const GREEK_VALUES = {};
  const GREEK_ORDINALS = {};
  // Pythmenes: each value stripped of its zeros to the single digit it
  // stands on — the πυθμήν, "root", of the letter (the rule of מספר קטן) — so
  // α ι ρ = 1, β κ σ = 2 … θ ϙ ϡ = 9. Ιησους = 1+8+2+7+4+2 = 24.
  const GREEK_SMALL = {};
  GREEK_ORDER.forEach((L, i) => {
    GREEK_VALUES[L] = tiered(i);
    GREEK_ORDINALS[L] = i + 1;
    GREEK_SMALL[L] = (i % 9) + 1;
    const up = L.toUpperCase();
    GREEK_VALUES[up] = GREEK_VALUES[L];
    GREEK_ORDINALS[up] = GREEK_ORDINALS[L];
    GREEK_SMALL[up] = GREEK_SMALL[L];
  });
  for (const [variant, base] of Object.entries(GREEK_EQUIV)) {
    GREEK_VALUES[variant] = GREEK_VALUES[base];
    GREEK_ORDINALS[variant] = GREEK_ORDINALS[base];
    GREEK_SMALL[variant] = GREEK_SMALL[base];
    const up = variant.toUpperCase();
    GREEK_VALUES[up] = GREEK_VALUES[base];
    GREEK_ORDINALS[up] = GREEK_ORDINALS[base];
    GREEK_SMALL[up] = GREEK_SMALL[base];
  }

  const GREEK_NAMES = {
    'α': 'Alpha', 'β': 'Beta', 'γ': 'Gamma', 'δ': 'Delta', 'ε': 'Epsilon',
    'ϝ': 'Digamma', 'ζ': 'Zeta', 'η': 'Eta', 'θ': 'Theta', 'ι': 'Iota',
    'κ': 'Kappa', 'λ': 'Lambda', 'μ': 'Mu', 'ν': 'Nu', 'ξ': 'Xi',
    'ο': 'Omicron', 'π': 'Pi', 'ϙ': 'Koppa', 'ρ': 'Rho', 'σ': 'Sigma',
    'τ': 'Tau', 'υ': 'Upsilon', 'φ': 'Phi', 'χ': 'Chi', 'ψ': 'Psi',
    'ω': 'Omega', 'ϡ': 'Sampi', 'ς': 'Sigma', 'ϛ': 'Stigma',
  };

  /* ---- load-time validation (fail loudly) --------------------------------- */
  (function validate() {
    assert(GREEK_VALUES['ω'] === 800 && GREEK_VALUES['Ω'] === 800, 'omega != 800');
    assert(GREEK_VALUES['ϡ'] === 900, 'sampi != 900');
    assert(GREEK_VALUES['ς'] === 200, 'final sigma != 200');
    // the 24 letters split into three isopsephic parts of 1333, 3999 in all
    // (Acerbi, "How to spell the Greek alphabet letters", Text 1); ψῆφος is 1478
    const part = (letters) => Array.from(letters).reduce((a, L) => a + GREEK_VALUES[L], 0);
    assert(part('ΑΒΓΖΚΣΤΩ') === 1333 && part('ΕΗΙΜΟΡΥΨ') === 1333 &&
      part('ΔΘΛΝΞΠΦΧ') === 1333, 'the three isopsephic parts != 1333');
    assert(part('ψηφος') === 1478, 'ψῆφος != 1478');
    assert(GREEK_SMALL['θ'] === 9 && GREEK_SMALL['ι'] === 1 && GREEK_SMALL['ρ'] === 1 &&
      GREEK_SMALL['ς'] === 2 && GREEK_SMALL['Ω'] === 8 && GREEK_SMALL['ϡ'] === 9,
      'small θ/ι/ρ/ς/Ω/ϡ != 9/1/1/2/8/9');
    assert(Object.keys(GREEK_VALUES).every((L) =>
      GREEK_SMALL[L] === Number(String(GREEK_VALUES[L])[0])), 'small != leading digit');
  })();

  return { GREEK_ORDER, GREEK_VALUES, GREEK_ORDINALS, GREEK_SMALL, GREEK_NAMES };
});
