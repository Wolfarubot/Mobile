/**
 * How many effects of a kind can be on the field at once (EFFECT_CAP in balance.ts). Past it nothing is lost: the
 * weakest one left joins the nearest like it, which carries on with what both had left to deal. So more attack speed,
 * ability power or duration still means more damage; it just comes from stronger effects rather than more of them.
 */
export interface EffectRules<T> {
  /** Which can join: only effects of one kind do. An empty kind is left alone. */
  kind: (x: T) => string;
  /** How hard it hits, and how long it goes on (seconds, arrows, bolts), so what it has left to deal is one × the other. */
  power: (x: T) => number;
  left: (x: T) => number;
  at: (x: T) => { x: number; y: number };
  /** `into` takes over from `gone`: it now has this `power`, for this much `left` (together worth what both were). */
  join: (into: T, gone: T, power: number, left: number) => void;
}

/** How far apart (field units) two effects count as very different ones to join, as much as one all but over and one just begun. */
const FAR = 200;

export function holdEffects<T>(list: T[], cap: { each: number; all: number }, rules: EffectRules<T>): T[] {
  if (list.length <= Math.min(cap.each, cap.all)) return list;
  const kinds = new Map<string, T[]>();
  for (const x of list) {
    const k = rules.kind(x);
    if (!k) continue;
    const of = kinds.get(k);
    if (of) of.push(x);
    else kinds.set(k, [x]);
  }
  // Too many over all: every kind gets as much less room as it takes.
  let each = cap.each;
  const total = (): number => {
    let n = 0;
    for (const of of kinds.values()) n += Math.min(of.length, each);
    return n;
  };
  while (each > 1 && total() > cap.all) each--;
  const gone = new Set<T>();
  for (const of of kinds.values()) {
    if (of.length <= each) continue;
    const worth = of.map((x) => rules.power(x) * rules.left(x));
    let longest = 1e-9;
    for (const x of of) longest = Math.max(longest, rules.left(x));
    while (of.length > each) {
      let w = 0;
      for (let i = 1; i < of.length; i++) if (worth[i] < worth[w]) w = i;
      const weak = of[w];
      const { x, y } = rules.at(weak);
      const left = rules.left(weak);
      let near = w ? 0 : 1;
      let best = Infinity;
      for (let i = 0; i < of.length; i++) {
        if (i === w) continue;
        const p = rules.at(of[i]);
        const d = ((p.x - x) ** 2 + (p.y - y) ** 2) / (FAR * FAR) + ((rules.left(of[i]) - left) / longest) ** 2;
        if (d < best) {
          best = d;
          near = i;
        }
      }
      const into = of[near];
      const both = rules.power(into) + rules.power(weak);
      worth[near] += worth[w];
      if (both > 0) rules.join(into, weak, both, worth[near] / both);
      gone.add(weak);
      of.splice(w, 1);
      worth.splice(w, 1);
    }
  }
  return gone.size ? list.filter((x) => !gone.has(x)) : list;
}
