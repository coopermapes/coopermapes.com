// Keeps a title in the display font (Alfa Slab One, uppercase) on one line by shrinking it to its
// column (Cooper, 2026-12-26: titles never wrap). Pure CSS once rendered: no measuring in the
// browser, so nothing jumps on load.
//
// Letter widths in em, read from the font file with fontTools. Check: "FOR SOLO PIANO:" adds up to
// 9.677, the same as measured in the browser. If the display font changes, regenerate these.
const WIDTHS: Record<string, number> = {
  A: 0.806, B: 0.775, C: 0.722, D: 0.804, E: 0.713, F: 0.632, G: 0.782, H: 0.84, I: 0.42, J: 0.666,
  K: 0.835, L: 0.653, M: 1.143, N: 0.942, O: 0.792, P: 0.738, Q: 0.81, R: 0.8, S: 0.674, T: 0.78,
  U: 0.781, V: 0.786, W: 1.207, X: 0.8, Y: 0.776, Z: 0.689,
  "0": 0.732, "1": 0.522, "2": 0.649, "3": 0.623, "4": 0.694, "5": 0.651, "6": 0.693, "7": 0.648, "8": 0.7, "9": 0.693,
  " ": 0.3, "\u00a0": 0.3, "!": 0.339, "?": 0.63, "&": 0.828, "'": 0.193, "\u2019": 0.21, "\"": 0.356,
  ".": 0.244, ",": 0.245, ":": 0.244, ";": 0.245, "-": 0.389, "\u2013": 0.553, "/": 0.423, "(": 0.374, ")": 0.374, "#": 0.732,
};
const UNKNOWN = 1.21; // anything not listed counts as the widest letter, so it can only come out smaller
const MARGIN = 1.02;  // 2% spare, for rounding

function widthEm(text: string) {
  return [...text.toUpperCase()].reduce((sum, ch) => sum + (WIDTHS[ch] ?? UNKNOWN), 0);
}

// `base` = the normal font size (any CSS length); used as is when the title already fits.
// The title's parent must set `containerType: "inline-size"` (100cqi = that parent's width), and the
// title itself `whiteSpace: "nowrap"`. For fixed line breaks pass every line; the widest one decides.
export function fitTitle(base: string, ...lines: string[]) {
  const em = Math.max(...lines.map(widthEm)) * MARGIN;
  return `min(${base}, calc(100cqi / ${em.toFixed(3)}))`;
}
