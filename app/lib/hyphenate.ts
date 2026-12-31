import type { CSSProperties } from "react";

// Where long words in the About and Projects text may break at a line end. Set by hand because browsers' automatic hyphenation needs a
// dictionary that isn't always installed (Chrome skipped it in testing, 2026-12-29). People's names never break.
// New long words in any of that text: add them here.
const WORD_BREAKS = [
  "ar-rang-er", "ar-range-ment", "com-pos-er", "com-poses", "com-po-si-tion", "Com-po-si-tion", "ed-u-ca-tor",
  "march-ing", "con-cert", "cham-ber", "ap-pear-ance", "Re-gion-al", "Cham-pi-on", "Cham-pi-on-ship", "cham-pi-on-ship",
  "Ac-tiv-i-ties", "As-so-ci-a-tion", "tech-ni-cian", "pro-gram", "di-rec-tor", "teach-es", "teach-ers", "week-ly",
  "mel-lo-phone", "sec-tion-als", "ad-vis-es", "stu-dent", "stu-dents", "lead-ers", "pri-vate", "les-sons", "mid-dle",
  "bal-ance", "en-sem-ble", "en-sem-bles", "play-ing", "Sym-phon-ic", "pre-miered", "pub-lish-es", "cat-a-log",
  "com-pa-ny", "Pub-lish-ing", "Record-ings", "Mas-ter", "Doc-tor", "Mu-si-cal", "Bach-e-lor", "Uni-ver-si-ty",
  "pur-su-ing", "in-clude", "writ-ing", "down-load-ing",
  // Timeline
  "sis-ter", "par-ents", "ev-ery-one", "jour-ney", "Down-load-ed", "start-ed", "Start-ed", "tin-ker-ing", "Some-thing",
  "some-thing", "fas-ci-nat-ed", "dis-like", "Play-ing", "mel-lo-phone", "chal-leng-ing", "re-ward-ing", "new-found",
  "pas-sion", "Count-less", "place-ments", "ex-pe-ri-enc-es", "sen-ior", "proud-er", "help-ing", "sum-mit",
  "Grad-u-at-ed", "ed-u-ca-tion", "any-way", "stub-born", "of-fered", "tech-ing", "sea-son", "ar-ranged",
  "ar-rang-ing", "lock-down", "Con-tin-ued", "at-tend-ing", "com-mu-ni-ty", "col-lege", "en-joy-ing", "dropped",
  "con-fus-ing", "mas-ter", "con-vinced", "scor-ing", "call-ing", "re-quired", "Some-how", "re-vis-it", "mes-saged",
  "sax-o-phone", "bal-lad", "fi-nal-ly", "re-al-ized", "Fin-ished", "an-oth-er", "An-oth-er", "Su-per",
  "per-formed", "whirl-wind", "cym-bals", "in-door", "lead-er-ship", "amaz-ing", "re-al-ly", "work-ing", "ca-reer",
  "fu-ture", "sec-ond",
  // Places (people's names still never break)
  "In-di-an-ap-o-lis", "Mis-sis-sippi", "Ten-nes-see", "In-di-ana", "Her-nan-do",
  // Projects page
  "vid-e-os", "fa-vor-ite", "pro-duc-tions", "tran-scribed", "an-a-lyzed", "an-no-tat-ed", "dis-cov-er", "in-ter-ac-tive",
  "tun-ing", "in-to-na-tion", "ad-just-ments", "di-a-ton-ic", "Di-rec-tors", "ex-act-ly", "rel-a-tive", "tem-per-a-ment",
  "guess-ing", "plot-ting", "ac-tiv-i-ty", "train-ing", "train-er", "guess-er", "soft-ware", "con-tent", "In-sta-gram",
  "var-i-ous", "top-ics", "fol-low",
];
const SOFT_HYPHEN = "\u00AD"; // invisible unless the line breaks there
// Pieces of one or two letters at either end of a word stay attached ("com-pany", not "compa-ny").
const BREAKS = new Map(WORD_BREAKS.map((w) => [
  w.replaceAll("-", ""),
  w.replace(/^(\w{1,2})-/, "$1").replace(/-(\w{1,2})$/, "$1").replaceAll("-", SOFT_HYPHEN),
]));
// Exception to the two-letter rule (Cooper, 2026-12-29).
BREAKS.set("trainer", `train${SOFT_HYPHEN}er`);

// The last word never breaks, so a paragraph can't end on a scrap like "lege."
// `more`: the paragraph carries on after this piece (an italic title or a link follows), so its last word may break too.
export const hyphenate = (text: string, more = false) =>
  text.replace(more ? /[A-Za-z]+/g : /[A-Za-z]+(?=[^A-Za-z]+[A-Za-z])/g, (w) => BREAKS.get(w) ?? w);

// Text lines up on both sides (Cooper, 2026-12-29: bio, timeline, and Projects on phones). Long words may break with a hyphen
// where WORD_BREAKS allows, so the gaps between words stay small.
export const JUSTIFIED: CSSProperties = { textAlign: "justify", hyphens: "manual", WebkitHyphens: "manual" };
