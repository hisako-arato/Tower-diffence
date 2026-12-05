// 第三部「時の魔女」
// 王が勝った世界は混沌に、ルミナが勝った世界は衰退に向かった。時の魔女クレアは時の狭間で世界を繰り返し、正しい道を探していた。
// 第二部の二つの物語（主ルート・外伝）を両方クリアすると始まる。
window.TD = window.TD || {};

(function () {
  const mapOf = id => TD.STAGES.find(s => s.id === id).map.slice();
  const one = (e, t, s) => ({ t, e, n: 1, gap: 0, s });

  // ---------- 第三部の敵 ----------
  Object.assign(TD.ENEMIES, {
    // 王が勝った世界（混沌の未来）
    ironSoldier: { name: '鉄の都の兵',   element: 'dark', hp: 1500, atk: 160, def: 120, speed: 0.42, interval: 1.6, size: 14, shape: 'knight' },
    ironGunner:  { name: '鉄の都の砲兵', element: 'fire', hp: 800,  atk: 130, def: 40,  speed: 0.45, interval: 2.2, size: 12, shape: 'knight', ranged: 3.0 },
    chaosHound:  { name: '混沌の猟犬',   element: 'dark', hp: 900,  atk: 120, def: 30,  speed: 1.0,  interval: 1.0, size: 12, shape: 'wolf' },
    chaosBrute:  { name: '混沌の巨兵',   element: 'fire', hp: 2600, atk: 220, def: 140, speed: 0.32, interval: 2.0, size: 16, shape: 'golem' },
    chaosWisp:   { name: '混沌の火の粉', element: 'fire', hp: 700,  atk: 90,  def: 10,  speed: 0.7,  interval: 2.0, size: 11, shape: 'ghost', flying: true, ranged: 2.4 },
    chaosBeast:  { name: '混沌の獣', element: 'dark', hp: 26000, atk: 330, def: 180, speed: 0.15, interval: 2.0, size: 26, shape: 'boss', life: 10, boss: true,
                   aoe: { every: 9, radius: 1.7, mult: 0.35, warn: 2.0 }, summon: { first: 6, every: 10, e: 'chaosHound', n: 3 } },
  });
  const chaosPool = ['chaosHound', 'chaosBrute', 'chaosWisp', 'ironSoldier', 'ironGunner'];

  // ---------- 第1章 混沌の未来（王が勝った世界） ----------
  // 六柱とリンはこの世界の支配者側なので使えない（banDark）。不死：ボス以外の敵は一度だけ起き上がる（immortal）
  const C1 = '第三部 第1章 混沌の未来';
  const P = o => Object.assign({ part: 3, chapter: C1, banDark: true, lives: 10, mana: 26, hpScale: 4.2, reward: 200, recLv: 60 }, o);
  TD.STAGES.push(
    P({ id: 'Ⅲ1-1', name: '時の狭間', after: '外5-1', theme: 'abyss', map: mapOf('2-3'),
      brief: '時の狭間に漂う、二つの世界の記憶が襲ってきます。第三部では、第三部用の編成で出撃します。この章では、六柱とリンは別の世界の支配者側にいるため使えません。',
      waves: [
        { t: 3, e: 'echoWolf', n: 6, gap: 0.8 }, { t: 12, e: 'echoGoblin', n: 6, gap: 0.9 }, { t: 22, e: 'echoMage', n: 4, gap: 1.4 },
        { t: 32, e: 'echoKnight', n: 3, gap: 1.8 }, { t: 42, e: 'echoShade', n: 6, gap: 0.9 }, { t: 54, e: 'echoWolf', n: 8, gap: 0.6 },
      ] }),
    P({ id: 'Ⅲ1-2', name: '鉄の都', immortal: true, theme: 'lava', map: mapOf('4-1'),
      brief: '王が勝った世界の、鉄と魔法の都です。この世界では誰も死にません。ボス以外の敵は、一度倒しても起き上がります（HP半分で復活）。',
      waves: [
        { t: 3, e: 'ironSoldier', n: 4, gap: 1.6, s: 'alt' }, { t: 14, e: 'ironGunner', n: 4, gap: 1.4, s: 'alt' }, { t: 24, e: 'chaosHound', n: 6, gap: 0.8, s: 'alt' },
        { t: 36, e: 'ironSoldier', n: 5, gap: 1.3, s: 'alt' }, { t: 48, e: 'ironGunner', n: 5, gap: 1.2, s: 'alt' }, { t: 58, e: 'chaosHound', n: 8, gap: 0.6, s: 'alt' },
      ] }),
    P({ id: 'Ⅲ1-3', name: '死ねない英雄たち', immortal: true, theme: 'snow', map: mapOf('3-4'),
      brief: 'この世界の英雄たちは、死ねないまま戦い続けています。かつての仲間が敵として現れ、倒しても一度は起き上がります。三本の道から押し寄せます。',
      waves: [
        { t: 3, e: 'ironSoldier', n: 3, gap: 1.6, s: 'all' }, one('h_garo', 10, 0), one('h_hayate', 12, 2), one('h_emil', 16, 1),
        { t: 24, e: 'ironGunner', n: 4, gap: 1.3, s: 'all' }, one('h_akane', 32, 0), one('h_blaire', 34, 2), one('h_nox', 40, 1),
        { t: 46, e: 'chaosHound', n: 8, gap: 0.6, s: 'all' }, one('h_xeno', 54, 0), one('h_shizuku', 56, 2),
      ] }),
    P({ id: 'Ⅲ1-4', name: '腐蝕の領地', immortal: true, theme: 'abyss', map: mapOf('5-2'),
      vortex: { frac: 0.5, first: 20, every: 4, until: 44, pool: chaosPool },
      brief: 'この世界でヴェルミナが治める、腐り続ける領地です。道の途中に「混沌の渦」が開き、しばらくの間、何が出てくるか分からない敵を吐き出し続けます。',
      waves: [
        { t: 3, e: 'ironSoldier', n: 4, gap: 1.5, s: 'alt' }, { t: 12, e: 'echoPlague', n: 3, gap: 1.6, s: 'alt' }, one('gb_verumina', 30, 0),
        { t: 34, e: 'chaosWisp', n: 5, gap: 1.0, s: 'alt' }, { t: 48, e: 'ironGunner', n: 5, gap: 1.1, s: 'alt' }, { t: 58, e: 'chaosHound', n: 8, gap: 0.6, s: 'alt' },
      ] }),
    P({ id: 'Ⅲ1-5', name: '混沌の渦', immortal: true, theme: 'abyss', reward: 300, map: mapOf('5-3'),
      vortex: { frac: 0.6, from: 0, first: 12, every: 3.5, until: 70, pool: chaosPool },
      brief: '世界を飲み込む「混沌の渦」の中心です。四方から敵が押し寄せ、渦からは休みなく敵があふれます。渦の核「混沌の獣」は、そばに猟犬を呼び続けます。',
      waves: [
        { t: 3, e: 'chaosHound', n: 6, gap: 0.8, s: 'all' }, { t: 14, e: 'ironSoldier', n: 4, gap: 1.4, s: 'all' }, { t: 24, e: 'chaosWisp', n: 5, gap: 1.0, s: 'all' },
        one('chaosBeast', 34, 0), { t: 40, e: 'chaosBrute', n: 3, gap: 2.0, s: 'all' }, { t: 52, e: 'ironGunner', n: 5, gap: 1.1, s: 'all' }, { t: 62, e: 'chaosHound', n: 10, gap: 0.5, s: 'all' },
      ] }),
  );
})();
