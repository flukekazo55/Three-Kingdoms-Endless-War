// Campaign slots, in selection order. Leave the original game's catalogue intact.
export const roster = ['guan-yu', 'zhang-fei', 'liu-bei', 'zhao-yun', 'zhuge-liang', 'cao-cao', 'sun-jian', 'lu-bu'];

export function activeArt(key) {
  const hero = /^(?:char-|icon-ultimate-|ui-face-|ui-gold-(?:char|face)-)(.+)$/.exec(key);
  return !hero || roster.includes(hero[1]);
}
