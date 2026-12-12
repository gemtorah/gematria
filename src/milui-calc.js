/* ==========================================================================
 * milui-calc.js — milui, milui d'milui, ne'elam and full-spectrum
 * calculations; registers the ne'elam ciphers, whose table follows the
 * selected naming scheme.
 * Part of the Gematria module set (see gematria.js for the layout).
 *
 * Pure consumers of milui-schemes: given a phrase and a scheme key they
 * total the fillings; no scheme knowledge lives here.
 * ========================================================================== */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory(
      require('./core.js'),
      require('./alphabet-hebrew.js'),
      require('./milui-options.js'),
      require('./milui-schemes.js'),
      require('./alphabet-greek.js'),
      require('./ciphers.js'));
  } else {
    const M = root.GematriaModules = root.GematriaModules || {};
    M.miluiCalc = factory(M.core, M.hebrew, M.miluiOptions, M.miluiSchemes, M.greek, M.ciphers);
  }
})(globalThis, function (core, hebrew, options, schemes, greek, ciphers) {
  'use strict';
  const { assert, graphemes, stripMarks } = core;
  const { SCHEMES, chooseSpelling, spellingOptions, spellingValue } = schemes;

  /* Milui total of a phrase under one scheme (Hebrew or Greek letters). */
  function miluiTotal(text, scheme) {
    let total = 0;
    for (const g of graphemes(text)) {
      const sp = chooseSpelling(g, scheme);
      if (sp) total += spellingValue(sp);
    }
    return total;
  }

  /* ---- milui d'milui: the filling of the filling --------------------------
   * Each letter of a letter's own spelling is itself spelled out under the
   * same scheme, and those spelling values are summed. */

  /* Milui-d'milui value of one letter; null for a character with no letter name. */
  function miluiDmiluiValue(letter, scheme) {
    const sp = chooseSpelling(letter, scheme);
    if (!sp) return null;
    let total = 0;
    for (const c of sp) total += spellingValue(chooseSpelling(c, scheme));
    return total;
  }

  /* Milui-d'milui total of a phrase under one scheme (Hebrew or Greek letters). */
  function miluiDmiluiTotal(text, scheme) {
    let total = 0;
    for (const g of graphemes(text)) {
      const v = miluiDmiluiValue(g, scheme);
      if (v) total += v;
    }
    return total;
  }

  /* ---- מספר נעלם: the hidden part of the names ----------------------------
   * A letter's name opens with the letter itself — the נגלה, the revealed
   * part — and the letters after it are the נעלם (also נסתר), the hidden
   * part the spelling adds: יוד is י revealed and וד hidden. Mispar Ne'elam
   * counts the hidden letters only, so the milui of a word is its plain
   * value plus its ne'elam: יהוה filled with yodin is 72 = 26 + 46. */

  /* the letters of a letter's name after the first; null with no name */
  function hiddenPart(letter, scheme) {
    const sp = chooseSpelling(letter, scheme);
    return sp == null ? null : Array.from(sp).slice(1).join('');
  }
  /* Ne'elam value of one letter; null for a character with no letter name. */
  function neelamValue(letter, scheme) {
    const hidden = hiddenPart(letter, scheme);
    return hidden == null ? null : spellingValue(hidden);
  }
  /* Ne'elam total of a phrase under one scheme (Hebrew or Greek letters). */
  function neelamTotal(text, scheme) {
    let total = 0;
    for (const g of graphemes(text)) total += neelamValue(g, scheme) || 0;
    return total;
  }

  // The ne'elam ciphers read whichever scheme each script has selected, so
  // their letter table follows the scheme pills. A key the script lacks is
  // ignored, keeping the last valid choice.
  const neelamScheme = { he: schemes.defaultScheme('he'), el: schemes.defaultScheme('el') };
  function setNeelamScheme(script, key) {
    const reg = schemes.schemesFor(script);
    if (reg && key in reg) neelamScheme[script] = key;
  }
  const getNeelamScheme = (script) => neelamScheme[script];
  const SCRIPT_LETTERS = { he: hebrew.HEBREW_VALUES, el: greek.GREEK_VALUES };
  function neelamMap(script) {
    const map = {};
    for (const L of Object.keys(SCRIPT_LETTERS[script])) {
      const v = neelamValue(L, neelamScheme[script]);
      if (v != null) map[L] = v;
    }
    return map;
  }
  // `spelled` marks a cipher whose table comes from a naming scheme; each
  // letter is labelled with the hidden letters it is counted as (י → וד),
  // a dash where the name is the letter alone (υ)
  const hiddenLabels = (script) => (letters) =>
    letters.map((l) => hiddenPart(l, neelamScheme[script]) || '–');
  ciphers.CIPHERS.he.neelam = {
    label: 'מספר נעלם / Hidden Gematria (Ne\'elam)', short: 'hidden', line: 'Mispar Ne\'elam',
    get heb() { return 'נעלם ' + SCHEMES[neelamScheme.he].heb; },
    get map() { return neelamMap('he'); },
    spelled: true, substitution: true, groups: hiddenLabels('he'),
  };
  ciphers.CIPHERS.el.hidden = {
    label: 'Greek Hidden (Onomata)', short: 'hidden', line: 'Gr. Hidden',
    get map() { return neelamMap('el'); },
    spelled: true, substitution: true, groups: hiddenLabels('el'),
  };

  /* Full milui spectrum: every reachable total via Minkowski sums —
   * stays small even when `combos` is astronomically large. */
  function enumerateMilui(text) {
    let combos = 1n;
    const valueSets = [];
    const perLetter = [];
    for (const g of graphemes(text)) {
      const base = hebrew.baseLetter(stripMarks(g));
      const opts = spellingOptions(base);
      if (!opts) continue;
      const spellings = Object.values(opts);
      const vals = [...new Set(spellings.map(spellingValue))].sort((a, b) => a - b);
      combos *= BigInt(spellings.length);
      valueSets.push(vals);
      perLetter.push({ letter: base, values: vals });
    }
    let totals = new Set([0]);
    for (const set of valueSets) {
      const next = new Set();
      for (const a of totals) for (const b of set) next.add(a + b);
      totals = next;
    }
    const distinct = [...totals].sort((a, b) => a - b);
    return {
      combos,
      distinct,
      nDistinct: distinct.length,
      min: distinct[0] ?? 0,
      max: distinct[distinct.length - 1] ?? 0,
      perLetter,
      hasLetters: valueSets.length > 0,
    };
  }

  /* ---- load-time validation (fail loudly) --------------------------------- */
  (function validate() {
    // the Name spells to each scheme's signature value
    const NAME = 'יהוה';
    for (const [skey, spec] of Object.entries(SCHEMES)) {
      if (spec.value != null) {
        assert(miluiTotal(NAME, skey) === spec.value,
          skey + ': ' + NAME + ' != ' + spec.value);
      }
    }
    // dalet's plain name: ד+ל+ת = 434 under the schemes that once mis-spelled it
    assert(miluiTotal('ד', 'sag') === 434, 'sag: dalet milui != 434');
    assert(miluiTotal('ד', 'av') === 434, 'av: dalet milui != 434');

    // ne'elam: the Name is 26 revealed, so its hidden part is each scheme's
    // signature less 26 (ע״ב 46 · ס״ג 37 · מ״ה 19 · ב״ן 26); milui = plain + ne'elam
    const plain = (text) => graphemes(text).reduce((a, g) =>
      a + (chooseSpelling(g, 'standard') ? spellingValue(core.stripMarks(g)[0]) : 0), 0);
    for (const [skey, spec] of Object.entries(SCHEMES)) {
      if (spec.value != null) {
        assert(neelamTotal(NAME, skey) === spec.value - 26, skey + ": ne'elam of " + NAME + ' broken');
      }
      assert(miluiTotal('בראשית ברא', skey) === plain('בראשית ברא') + neelamTotal('בראשית ברא', skey),
        skey + ": milui != plain + ne'elam");
    }
    assert(neelamValue('י', 'av') === 10 && hiddenPart('י', 'av') === 'וד' &&
      neelamValue('ך', 'av') === neelamValue('כ', 'av'), "ne'elam of yod / final kaf broken");
    // Greek: λόγος is 373, its names 1355, the hidden letters 982; υ is its own name
    assert(neelamTotal('λόγος', 'byzantine') === 982 && neelamValue('υ', 'byzantine') === 0 &&
      neelamValue('ϝ', 'byzantine') === null, 'greek hidden broken');
    // the registry ciphers follow the selected scheme
    setNeelamScheme('he', 'av');
    const viaCipher = (script, key, word) => core.getValues(word, ciphers.CIPHERS[script][key].map)
      .values.reduce((a, b) => a + b, 0);
    assert(viaCipher('he', 'neelam', NAME) === 46 &&
      ciphers.CIPHERS.he.neelam.heb === 'נעלם ע״ב' &&
      ciphers.CIPHERS.he.neelam.groups(Array.from(NAME)).join(' ') === 'וד י יו י',
      "ne'elam cipher under yodin broken");
    setNeelamScheme('he', 'no-such-scheme');
    assert(getNeelamScheme('he') === 'av', "ne'elam scheme accepted an unknown key");
    setNeelamScheme('he', schemes.defaultScheme('he'));
    assert(viaCipher('he', 'neelam', NAME) === 28 && viaCipher('el', 'hidden', 'λόγος') === 982 &&
      !/[A-Za-z]/.test(ciphers.CIPHERS.he.neelam.heb) &&
      ciphers.CIPHERS.el.hidden.line.length <= 20, "ne'elam cipher defaults broken");

    // milui d'milui: hand-computed landmark (א → אלף → אלף,למד,פא under Alafin
    // = 111+74+81) plus the defining identity — the filling of the filling
    // equals the plain milui of the concatenated first filling
    assert(miluiDmiluiValue('א', 'mah') === 266, 'aleph milui² Alafin != 266');
    // the Greek filling of the filling: δ → δελτα → δελτα ει λαμδα ταυ αλφα
    // Acerbi's own example of the second spelling: ἄλφα → ἀλφαλαμδαφιάλφα
    assert(miluiDmiluiValue('α', 'byzantine') === 532 + 76 + 510 + 532,
      'alpha milui² byzantine != 1650');
    assert(miluiDmiluiValue('δ', 'byzantine') === 340 + 15 + 76 + 701 + 532,
      'delta milui² byzantine != 1664');
    for (const skey of Object.keys(SCHEMES)) {
      const filled = graphemes(NAME).map((g) => chooseSpelling(g, skey)).join('');
      assert(miluiDmiluiTotal(NAME, skey) === miluiTotal(filled, skey),
        skey + ": milui² != milui of the filling");
    }
  })();

  return {
    miluiTotal, miluiDmiluiValue, miluiDmiluiTotal, enumerateMilui,
    hiddenPart, neelamValue, neelamTotal, setNeelamScheme, getNeelamScheme,
  };
});
