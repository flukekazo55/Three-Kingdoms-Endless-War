// Campaign slots, in selection order. Leave the original game's catalogue intact.
export const roster = ['guan-yu', 'zhang-fei', 'liu-bei', 'zhao-yun'];

export function activeArt(key) {
  const hero = /^(?:char-|icon-ultimate-|ui-face-)(.+)$/.exec(key);
  return !hero || roster.includes(hero[1]);
}
