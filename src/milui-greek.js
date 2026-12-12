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
 * Only attested names are kept. The one scheme, Byzantine, is the spelling
 * of the text edited by Fabio Acerbi, "How to spell the Greek alphabet
 * letters", Estudios bizantinos 7 (2019) 119-130, Text 2: the 24 names
 * written four to a line with each line's number, so spelled that together
 * they make exactly one myriad —
 *   ἄλφα βῆτα γάμμα δέλτα ͵ασξη (1268) · εἶ ζῆτα ἦτα θῆτα ϡνη (958)
 *   ἰῶτα κάππα λάμδα μῦ ͵αωθ (1809)    · νῦ ξῖ οὖ πῖ ͵απ (1080)
 *   ῥῶ σίγμα ταῦ ὗ ͵βσνε (2255)        · φῖ χῖ ψῖ ὦ ͵βχλ (2630)
 *   ὁμοῦ α′ (10,000)
 * The third line follows Par. gr. 1630 (f. 101v). The older Par. suppl. gr.
 * 920 writes κάπα and 1729 there, which leaves the total at 9920; Acerbi
 * takes that for a slip the later copy mends. Lambda is λάμδα in both
 * manuscripts — λάμβδα would overshoot the myriad by two.
 * The text names the 24 letters only, so the numeral signs ϝ ϙ ϡ have no
 * name here and are passed over. Names are stored without accents or
 * breathings, in lowercase.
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
    'α': { default: 'αλφα' }, 'β': { default: 'βητα' },
    'γ': { default: 'γαμμα' }, 'δ': { default: 'δελτα' },
    'ε': { default: 'ει' }, 'ζ': { default: 'ζητα' },
    'η': { default: 'ητα' }, 'θ': { default: 'θητα' },
    'ι': { default: 'ιωτα' }, 'κ': { default: 'καππα' },
    'λ': { default: 'λαμδα' }, 'μ': { default: 'μυ' },
    'ν': { default: 'νυ' }, 'ξ': { default: 'ξι' },
    'ο': { default: 'ου' }, 'π': { default: 'πι' },
    'ρ': { default: 'ρω' }, 'σ': { default: 'σιγμα' },
    'τ': { default: 'ταυ' }, 'υ': { default: 'υ' },
    'φ': { default: 'φι' }, 'χ': { default: 'χι' },
    'ψ': { default: 'ψι' }, 'ω': { default: 'ω' },
  };

  // The Hebrew schemes carry a tag in their own script (ע״ב / ס״ג) that is
  // part of their name; the one Greek scheme is named plainly, Byzantine,
  // and its `hint` — the spellings that set it apart — shows on the scheme
  // pill only. A further attested spelling would be a new variant
  // key in the inventory and a scheme naming it in `spellings`.
  const GREEK_SCHEMES = {
    byzantine: { name: 'Byzantine', heb: '', hint: 'εἶ · οὖ · κάππα · λάμδα', value: null,
                 spellings: {} },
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
    assert(Object.keys(GREEK_MILUI_OPTIONS).length === 24 &&
      Object.keys(GREEK_MILUI_OPTIONS).every((L) => GREEK_ORDER.includes(L)),
      'greek milui: the inventory is not the 24 letters');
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
      ['ικλμ', 'ιωτα καππα λαμδα μυ', 1809],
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
    // ὁμοῦ α′: the 24 names together are one myriad
    assert(TEXT_2.reduce((a, line) => a + line[2], 0) === 10000 &&
      total(Object.keys(GREEK_MILUI_OPTIONS).join(''), 'byzantine') === 10000,
      'byzantine: the 24 names != 10000');
    // the period of 532 years is "the number of ἄλφα" (Par. suppl. gr. 920, f. 3r)
    assert(greekSpellingValue('αλφα') === 532, 'αλφα != 532');
    // Marcus' Delta: five letters, 4+5+30+300+1
    assert(chooseGreekSpelling('Δ', 'byzantine') === 'δελτα' &&
      greekSpellingValue('δελτα') === 340, 'greek milui: δελτα != 340');
    assert(greekSpellingValue('ιωτα') === 1111, 'greek milui: ιωτα != 1111');
    assert(chooseGreekSpelling('ς', 'byzantine') === 'σιγμα', 'final sigma has no name');
    assert(chooseGreekSpelling('ϝ', 'byzantine') === null, 'digamma should have no name');
    // Ἀλέξανδρος: αλφα λαμδα ει ξι αλφα νυ δελτα ρω ου σιγμα
    assert(total('Ἀλέξανδρος', 'byzantine') === 3639, 'greek milui: Ἀλέξανδρος != 3639');
    assert(chooseGreekSpelling('ο', 'no-such-scheme') === 'ου', 'default scheme is not byzantine');
  })();

  return {
    GREEK_MILUI_OPTIONS, GREEK_SCHEMES, GREEK_DEFAULT_SCHEME, greekBase,
    chooseGreekSpelling, greekSpellingValue,
  };
});
