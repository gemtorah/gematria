/* ==========================================================================
 * milui-greek.js — Greek letter names: the inventory and its schemes.
 * Part of the Gematria module set (see gematria.js for the layout).
 *
 * The Greek counterpart of milui: every letter is written out as its name
 * and the name summed in isopsephy (δ → δελτα = 4+5+30+300+1 = 340). The
 * practice is the one Irenaeus reports of Marcus (Against Heresies I.14):
 * the element Delta holds five letters, δ ε λ τ α, each of which is written
 * with further letters in turn — the filling, and the filling of the filling.
 *
 * As on the Hebrew side the inventory only says which names EXIST and each
 * scheme names the variant for exactly the letters it varies:
 *   Standard   the received names — ἒ ψιλόν, ὂ μικρόν, ὖ ψιλόν, ὦ μέγα
 *   Classical  the older names — εἶ, οὖ, ὖ, ὦ, ξεῖ πεῖ φεῖ χεῖ ψεῖ, λάβδα
 * Names are stored without accents or breathings, in lowercase.
 * ========================================================================== */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory(require('./core.js'), require('./alphabet-greek.js'));
  } else {
    const M = root.GematriaModules = root.GematriaModules || {};
    M.miluiGreek = factory(M.core, M.greek);
  }
})(globalThis, function (core, greek) {
  'use strict';
  const { assert, stripMarks } = core;
  const { GREEK_ORDER, GREEK_VALUES } = greek;

  const GREEK_MILUI_OPTIONS = {
    'α': { default: 'αλφα' },
    'β': { default: 'βητα' },
    'γ': { default: 'γαμμα' },
    'δ': { default: 'δελτα' },
    'ε': { default: 'εψιλον', classical: 'ει' },
    'ϝ': { default: 'διγαμμα', classical: 'ϝαυ' },
    'ζ': { default: 'ζητα' },
    'η': { default: 'ητα' },
    'θ': { default: 'θητα' },
    'ι': { default: 'ιωτα' },
    'κ': { default: 'καππα' },
    'λ': { default: 'λαμβδα', classical: 'λαβδα', modern: 'λαμδα' },
    'μ': { default: 'μυ' },
    'ν': { default: 'νυ' },
    'ξ': { default: 'ξι', classical: 'ξει' },
    'ο': { default: 'ομικρον', classical: 'ου' },
    'π': { default: 'πι', classical: 'πει' },
    'ϙ': { default: 'κοππα', classical: 'ϙοππα' },
    'ρ': { default: 'ρω' },
    'σ': { default: 'σιγμα' },
    'τ': { default: 'ταυ' },
    'υ': { default: 'υψιλον', classical: 'υ' },
    'φ': { default: 'φι', classical: 'φει' },
    'χ': { default: 'χι', classical: 'χει' },
    'ψ': { default: 'ψι', classical: 'ψει' },
    'ω': { default: 'ωμεγα', classical: 'ω' },
    'ϡ': { default: 'σαμπι' },
  };

  // `heb` is the scheme's tag in its own script, the slot the Hebrew schemes
  // fill with ע״ב / ס״ג
  const GREEK_SCHEMES = {
    standard:  { name: 'Standard', heb: 'ἒ ψιλόν', value: null, variant: 'default' },
    classical: { name: 'Classical', heb: 'εἶ · οὖ', value: null, variant: 'classical' },
  };

  /* the letter a grapheme stands for: marks off, lowercase, ς → σ, ϛ → ϝ */
  const GREEK_FOLD = { 'ς': 'σ', 'ϛ': 'ϝ' };
  const greekBase = (letter) => {
    const l = stripMarks(String(letter)).toLowerCase();
    return GREEK_FOLD[l] || l;
  };

  /* The name of one Greek letter under a scheme; null for anything else. */
  function chooseGreekSpelling(letter, scheme) {
    const opts = GREEK_MILUI_OPTIONS[greekBase(letter)];
    if (!opts) return null;
    const spec = GREEK_SCHEMES[scheme] || GREEK_SCHEMES.standard;
    return opts[spec.variant] || opts.default;
  }

  const greekSpellingValue = (spelling) =>
    Array.from(spelling).reduce((a, c) => a + GREEK_VALUES[c], 0);

  /* ---- load-time validation (fail loudly) --------------------------------- */
  (function validate() {
    for (const L of GREEK_ORDER) {
      assert(GREEK_MILUI_OPTIONS[L] && GREEK_MILUI_OPTIONS[L].default,
        'greek milui: no name for ' + L);
    }
    for (const [letter, variants] of Object.entries(GREEK_MILUI_OPTIONS)) {
      for (const name of Object.values(variants)) {
        assert(Array.from(name).every((c) => c in GREEK_VALUES && c in GREEK_MILUI_OPTIONS),
          'greek milui: ' + letter + ' name ' + name + ' has a letter without a name');
      }
    }
    const total = (word, scheme) => Array.from(stripMarks(word)).reduce((a, g) =>
      a + greekSpellingValue(chooseGreekSpelling(g, scheme)), 0);
    // Marcus' Delta: five letters, 4+5+30+300+1
    assert(chooseGreekSpelling('Δ', 'standard') === 'δελτα' &&
      greekSpellingValue('δελτα') === 340, 'greek milui: δελτα != 340');
    assert(greekSpellingValue('ιωτα') === 1111, 'greek milui: ιωτα != 1111');
    assert(chooseGreekSpelling('ς', 'standard') === 'σιγμα', 'final sigma has no name');
    // Ἀλέξανδρος: αλφα λαμβδα εψιλον ξι αλφα νυ δελτα ρω ομικρον σιγμα
    assert(total('Ἀλέξανδρος', 'standard') === 4381, 'greek milui: Ἀλέξανδρος != 4381');
    assert(chooseGreekSpelling('ε', 'classical') === 'ει' &&
      chooseGreekSpelling('ο', 'classical') === 'ου' &&
      chooseGreekSpelling('α', 'classical') === 'αλφα', 'classical names broken');
  })();

  return {
    GREEK_MILUI_OPTIONS, GREEK_SCHEMES, greekBase,
    chooseGreekSpelling, greekSpellingValue,
  };
});
