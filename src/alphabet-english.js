/* ==========================================================================
 * alphabet-english.js — English cipher tables (ordinal, Sumerian, reverse,
 * atbash, small/Pythagorean, tiered isopsephy, Agrippa's Latin). Part of the Gematria module set (see gematria.js).
 * ========================================================================== */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory(require('./core.js'));
  } else {
    const M = root.GematriaModules = root.GematriaModules || {};
    M.english = factory(M.core);
  }
})(globalThis, function (core) {
  'use strict';
  const { assert, tiered } = core;

  const ENGLISH_ORDER = Array.from('abcdefghijklmnopqrstuvwxyz');
  const _enMap = (fn) => {
    const m = {};
    ENGLISH_ORDER.forEach((L, i) => {
      m[L] = fn(i);
      m[L.toUpperCase()] = m[L];
    });
    return m;
  };
  const ENGLISH_ORDINAL = _enMap((i) => i + 1);
  const ENGLISH_SUMERIAN = _enMap((i) => (i + 1) * 6);
  const ENGLISH_REVERSE = _enMap((i) => 26 - i);
  const ENGLISH_ISOPSEPHY = _enMap(tiered);
  // Small / Pythagorean: the digital root of the ordinal value, a–i = 1–9,
  // j–r = 1–9, s–z = 1–8. Genesis = 7+5+5+5+1+9+1 = 33.
  const ENGLISH_REDUCTION = _enMap((i) => (i % 9) + 1);
  // Atbash ordinal: each letter takes the ordinal value of its mirror
  // (a↔z, b↔y …), so G reads T = 20 and Genesis = Tvmvhrh = 111. The values
  // coincide with reverse ordinal; the letter map records the substitution.
  const ENGLISH_ATBASH = _enMap((i) => 26 - i);
  const ENGLISH_ATBASH_LETTER = {};        // letter → its mirror, case kept
  ENGLISH_ORDER.forEach((L, i) => {
    const m = ENGLISH_ORDER[25 - i];
    ENGLISH_ATBASH_LETTER[L] = m;
    ENGLISH_ATBASH_LETTER[L.toUpperCase()] = m.toUpperCase();
  });

  // Agrippa's Latin gematria (De occulta philosophia II.20): the 23 letters
  // of the Latin alphabet take the units, tens and hundreds in order — a–i
  // 1–9, k–s 10–90, t v x y z 100–500 — and the four hundreds left over go
  // to the letters Latin lacked: consonant I (J) 600, consonant V 700, HI
  // 800 and HV (W) 900. Vowel V is U = 200; HI is a digraph, so no single
  // letter carries 800. Jesus = 600+5+90+200+90 = 985.
  const AGRIPPA_ORDER = Array.from('abcdefghiklmnopqrstuxyzjv');
  const ENGLISH_AGRIPPA = {};
  AGRIPPA_ORDER.forEach((L, i) => {
    ENGLISH_AGRIPPA[L] = tiered(i);
    ENGLISH_AGRIPPA[L.toUpperCase()] = ENGLISH_AGRIPPA[L];
  });
  ENGLISH_AGRIPPA.w = ENGLISH_AGRIPPA.W = 900;

  /* ---- load-time validation (fail loudly) --------------------------------- */
  (function validate() {
    assert(Object.keys(ENGLISH_AGRIPPA).length === 52, 'agrippa table incomplete');
    assert(ENGLISH_AGRIPPA['i'] === 9 && ENGLISH_AGRIPPA['k'] === 10 &&
      ENGLISH_AGRIPPA['s'] === 90 && ENGLISH_AGRIPPA['t'] === 100 &&
      ENGLISH_AGRIPPA['u'] === 200 && ENGLISH_AGRIPPA['Z'] === 500 &&
      ENGLISH_AGRIPPA['J'] === 600 && ENGLISH_AGRIPPA['v'] === 700 &&
      ENGLISH_AGRIPPA['w'] === 900, 'agrippa i/k/s/t/u/z/j/v/w values broken');
    assert(ENGLISH_SUMERIAN['z'] === 156, 'sumerian z != 156');
    assert(ENGLISH_ISOPSEPHY['z'] === 800, 'isopsephy z != 800');
    assert(ENGLISH_REVERSE['A'] === 26, 'reverse A != 26');
    assert(ENGLISH_REDUCTION['i'] === 9 && ENGLISH_REDUCTION['j'] === 1 &&
      ENGLISH_REDUCTION['z'] === 8, 'reduction i/j/z != 9/1/8');
    assert(ENGLISH_ATBASH['G'] === 20 && ENGLISH_ATBASH['e'] === 22 &&
      ENGLISH_ATBASH['z'] === 1, 'atbash G/e/z != 20/22/1');
    assert(ENGLISH_ATBASH_LETTER['G'] === 'T' && ENGLISH_ATBASH_LETTER['e'] === 'v' &&
      ENGLISH_ATBASH_LETTER['a'] === 'z', 'atbash letter map broken');
  })();

  return {
    ENGLISH_ORDER, ENGLISH_ORDINAL, ENGLISH_SUMERIAN,
    ENGLISH_REVERSE, ENGLISH_ISOPSEPHY, ENGLISH_REDUCTION,
    ENGLISH_ATBASH, ENGLISH_ATBASH_LETTER, ENGLISH_AGRIPPA,
  };
});
