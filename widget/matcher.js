// Finds the best FAQ entry for a question. No network, no dependencies.
const STOP = new Set('a an the is are am do does did i my me you your we it its this that to of for in on at with and or if can could would will what which how much many have has be get got please hello hi there about when where long take took'.split(' '));

const stem = w => w.length < 5 ? w.replace(/s$/, '') : w.replace(/(ings?|ed|es|s|ly|er)$/, '').replace(/(.)\1$/, '$1');
export const words = text => (text.toLowerCase().normalize('NFKD').match(/[a-z0-9]+/g) ?? []);
// "How much" asks for a price and "how long" or "when" for a time, so they must not be lost with the small words.
const phrases = text => text.replace(/\bhow much\b/gi, 'price').replace(/\bhow long\b|\bwhen\b/gi, 'days');
export const tokens = text => words(phrases(text)).filter(w => !STOP.has(w)).map(stem);

/** True when the words differ by one typing mistake: a wrong, missing, extra or swapped letter. */
export function oneTypo(a, b) {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const ra = a.slice(i), rb = b.slice(i);
  return ra.slice(1) === rb.slice(1) || ra.slice(1) === rb || ra === rb.slice(1) || (ra[0] === rb[1] && ra[1] === rb[0] && ra.slice(2) === rb.slice(2));
}

export function createMatcher(items) {
  const docs = items.map(item => ({ item, main: new Set(tokens(item.q)), extra: new Set(tokens(item.words ?? '')), plain: words(item.q).join(' ') }));
  const seen = new Map();
  docs.forEach(d => new Set([...d.main, ...d.extra]).forEach(w => seen.set(w, (seen.get(w) ?? 0) + 1)));
  const weight = w => Math.log(1 + docs.length / (seen.get(w) ?? 1)); // rare words say more than common ones

  /** Returns {item, score, others}. item is null when no entry is a safe match. */
  return question => {
    const plain = words(question).join(' '), asked = [...new Set(tokens(question))];
    const ranked = docs.map(d => {
      if (plain === d.plain) return { item: d.item, score: 1 };
      let got = 0, all = 0;
      for (const w of asked) {
        const inMain = d.main.has(w), inExtra = d.extra.has(w);
        const near = inMain || inExtra ? w : w.length > 4 && [...d.main, ...d.extra].find(x => x.length > 3 && oneTypo(w, x));
        all += near ? weight(near) : 1.6; // unknown words lower the score
        if (near) got += weight(near) * (inMain ? 1 : inExtra ? 0.9 : 0.75);
      }
      return { item: d.item, score: all ? got / all : 0 };
    }).sort((a, b) => b.score - a.score);
    const [best, second] = ranked;
    const safe = best && best.score >= 0.45 && (best.score === 1 || !second || best.score - second.score > 0.04);
    return { item: safe ? best.item : null, score: best?.score ?? 0, others: ranked.filter(r => r.score > 0.15 && (!safe || r !== best)).slice(0, 3).map(r => r.item) };
  };
}
