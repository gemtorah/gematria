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
 *   Byzantine  the spelling of the school text edited by Fabio Acerbi, "How
 *              to spell the Greek alphabet letters" (Estudios bizantinos),
 *              Text 2, which writes the 24 names four to a line with each
 *              line's number: ἄλφα βῆτα γάμμα δέλτα ͵ασξη · εἶ ζῆτα ἦτα θῆτα
 *              ϡνη · ἰῶτα κάπα λάμδα μῦ ͵αψκθ · νῦ ξῖ οὖ πῖ ͵απ · ῥῶ σίγμα
 *              ταῦ υ ͵βσνε · φῖ χῖ ψῖ ὦ ͵βχλ
 *   Classical  the older names — εἶ, οὖ, ὖ, ὦ, ξεῖ πεῖ φεῖ χεῖ ψεῖ, λάβδα
 *   Modern     the received names — ἒ ψιλόν, ὂ μικρόν, ὖ ψιλόν, ὦ μέγα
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

  // variant keys: `short` the bare vowel name (ει ου υ ω), `ei` the
  // ει-spelled name, `single` an undoubled consonant, `lamda` / `labda` the
  // two other lambdas, `archaic` a name written with the letter itself
  const GREEK_MILUI_OPTIONS = {
    'α': { default: 'αλφα' },
    'β': { default: 'βητα' },
    'γ': { default: 'γαμμα' },
    'δ': { default: 'δελτα' },
    'ε': { default: 'εψιλον', short: 'ει' },
    'ϝ': { default: 'διγαμμα', archaic: 'ϝαυ' },
    'ζ': { default: 'ζητα' },
    'η': { default: 'ητα' },
    'θ': { default: 'θητα' },
    'ι': { default: 'ιωτα' },
    'κ': { default: 'καππα', single: 'καπα' },
    'λ': { default: 'λαμβδα', lamda: 'λαμδα', labda: 'λαβδα' },
    'μ': { default: 'μυ' },
    'ν': { default: 'νυ' },
    'ξ': { default: 'ξι', ei: 'ξει' },
    'ο': { default: 'ομικρον', short: 'ου' },
    'π': { default: 'πι', ei: 'πει' },
    'ϙ': { default: 'κοππα', archaic: 'ϙοππα' },
    'ρ': { default: 'ρω' },
    'σ': { default: 'σιγμα' },
    'τ': { default: 'ταυ' },
    'υ': { default: 'υψιλον', short: 'υ' },
    'φ': { default: 'φι', ei: 'φει' },
    'χ': { default: 'χι', ei: 'χει' },
    'ψ': { default: 'ψι', ei: 'ψει' },
    'ω': { default: 'ωμεγα', short: 'ω' },
    'ϡ': { default: 'σαμπι' },
  };

  // `heb` is the scheme's tag in its own script, the slot the Hebrew schemes
  // fill with ע״ב / ס״ג. The first scheme is the default.
  const SHORT_VOWELS = { 'ε': 'short', 'ο': 'short', 'υ': 'short', 'ω': 'short' };
  const GREEK_SCHEMES = {
    byzantine: { name: 'Byzantine', heb: 'εἶ · οὖ · κάπα · λάμδα', value: null,
                 spellings: { ...SHORT_VOWELS, 'κ': 'single', 'λ': 'lamda' } },
    classical: { name: 'Classical', heb: 'ξεῖ · πεῖ · λάβδα', value: null,
                 spellings: { ...SHORT_VOWELS, 'ξ': 'ei', 'π': 'ei', 'φ': 'ei', 'χ': 'ei',
                              'ψ': 'ei', 'λ': 'labda', 'ϝ': 'archaic', 'ϙ': 'archaic' } },
    modern:    { name: 'Modern', heb: 'ἒ ψιλόν · ὦ μέγα', value: null, spellings: {} },
  };
  const GREEK_DEFAULT_SCHEME = 'byzantine';

  /* the letter a grapheme stands for: marks off, lowercase, ς → σ, ϛ → ϝ */
  const GREEK_FOLD = { 'ς': 'σ', 'ϛ': 'ϝ' };
  const greekBase = (letter) => {
    const l = stripMarks(String(letter)).toLowerCase();
    return GREEK_FOLD[l] || l;
  };

  /* The name of one Greek letter under a scheme; null for anything else. */
  function chooseGreekSpelling(letter, scheme) {
    const base = greekBase(letter);
    const opts = GREEK_MILUI_OPTIONS[base];
    if (!opts) return null;
    const spec = GREEK_SCHEMES[scheme] || GREEK_SCHEMES[GREEK_DEFAULT_SCHEME];
    return opts[spec.spellings[base] || 'default'];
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
    for (const [skey, spec] of Object.entries(GREEK_SCHEMES)) {
      for (const [letter, variant] of Object.entries(spec.spellings)) {
        assert(GREEK_MILUI_OPTIONS[letter] && variant in GREEK_MILUI_OPTIONS[letter],
          'greek scheme ' + skey + ': spelling ' + letter + '->' + variant + ' missing');
      }
    }
    const total = (word, scheme) => Array.from(stripMarks(word)).reduce((a, g) =>
      (g === ' ' ? a : a + greekSpellingValue(chooseGreekSpelling(g, scheme))), 0);
    // Acerbi's Text 2, line by line: the names as written and their numbers
    const TEXT_2 = [
      ['αβγδ', 'αλφα βητα γαμμα δελτα', 1268],
      ['εζηθ', 'ει ζητα ητα θητα', 958],
      ['ικλμ', 'ιωτα καπα λαμδα μυ', 1729],
      ['νξοπ', 'νυ ξι ου πι', 1080],
      ['ρστυ', 'ρω σιγμα ταυ υ', 2255],
      ['φχψω', 'φι χι ψι ω', 2630],
    ];
    for (const [letters, names, number] of TEXT_2) {
      assert(Array.from(letters).map((l) => chooseGreekSpelling(l, 'byzantine')).join(' ') === names,
        'byzantine names of ' + letters + ' != ' + names);
      assert(total(letters, 'byzantine') === number,
        'byzantine: ' + names + ' != ' + number);
    }
    // Marcus' Delta: five letters, 4+5+30+300+1
    assert(chooseGreekSpelling('Δ', 'modern') === 'δελτα' &&
      greekSpellingValue('δελτα') === 340, 'greek milui: δελτα != 340');
    assert(greekSpellingValue('ιωτα') === 1111, 'greek milui: ιωτα != 1111');
    assert(chooseGreekSpelling('ς', 'byzantine') === 'σιγμα', 'final sigma has no name');
    // Ἀλέξανδρος: αλφα λαμδα ει ξι αλφα νυ δελτα ρω ου σιγμα, and in the
    // modern names αλφα λαμβδα εψιλον ξι αλφα νυ δελτα ρω ομικρον σιγμα
    assert(total('Ἀλέξανδρος', 'byzantine') === 3639, 'greek milui: Ἀλέξανδρος != 3639');
    assert(total('Ἀλέξανδρος', 'modern') === 4381, 'greek milui: Ἀλέξανδρος modern != 4381');
    assert(chooseGreekSpelling('ξ', 'classical') === 'ξει' &&
      chooseGreekSpelling('λ', 'classical') === 'λαβδα' &&
      chooseGreekSpelling('α', 'classical') === 'αλφα', 'classical names broken');
    assert(chooseGreekSpelling('ο', 'no-such-scheme') === 'ου', 'default scheme is not byzantine');
  })();

  return {
    GREEK_MILUI_OPTIONS, GREEK_SCHEMES, GREEK_DEFAULT_SCHEME, greekBase,
    chooseGreekSpelling, greekSpellingValue,
  };
});
