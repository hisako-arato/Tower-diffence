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
  const P = o => Object.assign({ part: 3, chapter: C1, banDark: true, lives: 10, mana: 36, hpScale: 4.2, reward: 200, recLv: 60 }, o);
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
    P({ id: 'Ⅲ1-5', name: '混沌の渦', immortal: true, lives: 20, mana: 40, theme: 'abyss', reward: 300, map: mapOf('5-3'),
      vortex: { frac: 0.6, from: 0, first: 12, every: 5, until: 70, pool: chaosPool },
      brief: '世界を飲み込む「混沌の渦」の中心です。四方から敵が押し寄せ、渦からは休みなく敵があふれます。渦の核「混沌の獣」は、そばに猟犬を呼び続けます。',
      waves: [
        { t: 3, e: 'chaosHound', n: 6, gap: 0.8, s: 'all' }, { t: 14, e: 'ironSoldier', n: 4, gap: 1.4, s: 'all' }, { t: 24, e: 'chaosWisp', n: 5, gap: 1.0, s: 'all' },
        one('chaosBeast', 34, 0), { t: 40, e: 'chaosBrute', n: 3, gap: 2.0, s: 'all' }, { t: 52, e: 'ironGunner', n: 5, gap: 1.1, s: 'all' }, { t: 62, e: 'chaosHound', n: 10, gap: 0.5, s: 'all' },
      ] }),
  );

  // ---------- 第2章 衰退の未来（ルミナが勝った世界） ----------
  // 英雄たちは年老いて剣を置き、ルミナは弱った精霊の姿。戦えるのは、時の狭間から呼び出した六柱とリンだけ（lock 5・ルミナは ban）
  // 衰退（decay）：時間が経つほど、魔力の増え方が落ちていく（最低で min 倍）
  Object.assign(TD.ENEMIES, {
    witherShade:     { name: '色褪せた影',   element: 'dark',  hp: 1000, atk: 100, def: 40,  speed: 0.5,  interval: 1.6, size: 12, shape: 'ghost' },
    dustGuard:       { name: '朽ちた結界兵', element: 'light', hp: 2400, atk: 180, def: 160, speed: 0.3,  interval: 2.0, size: 16, shape: 'golem' },
    sleepMoth:       { name: '眠りの蛾',     element: 'wind',  hp: 700,  atk: 70,  def: 10,  speed: 0.75, interval: 1.8, size: 11, shape: 'harpy', flying: true },
    fadedApostle:    { name: '褪せた光の使徒', element: 'light', hp: 1300, atk: 140, def: 90, speed: 0.45, interval: 1.6, size: 13, shape: 'angel',
                       healer: { every: 2.6, radius: 2.4, ratio: 0.08, keep: 0.12 } },
    stagnationLord:  { name: '停滞の霧の主', element: 'light', hp: 26000, atk: 300, def: 200, speed: 0.14, interval: 2.0, size: 26, shape: 'boss', life: 10, boss: true,
                       aoe: { every: 10, radius: 1.7, mult: 0.3, warn: 2.0 }, curse: { first: 8, every: 14, dur: 6, mult: 0.5 } },
  });
  const C2 = '第三部 第2章 衰退の未来';
  const D = o => Object.assign({ part: 3, chapter: C2, lock: 5, ban: ['lumina_god'], lives: 10, mana: 28, hpScale: 4.3, reward: 200, recLv: 60,
    decay: { start: 10, rate: 0.008, min: 0.35 } }, o);
  TD.STAGES.push(
    D({ id: 'Ⅲ2-1', name: '色褪せた王都', map: mapOf('1-5'),
      brief: 'ルミナが勝った世界の王都です。英雄たちは剣を置き、戦えるのは六柱とリンだけです。この世界では「衰退」が進み、時間が経つほど魔力の増え方が落ちていきます。早めに守りを固めましょう。',
      waves: [
        { t: 3, e: 'witherShade', n: 6, gap: 1.0, s: 'alt' }, { t: 14, e: 'fadedApostle', n: 3, gap: 1.6, s: 'alt' }, { t: 24, e: 'witherShade', n: 8, gap: 0.8, s: 'alt' },
        { t: 36, e: 'dustGuard', n: 2, gap: 2.5, s: 'alt' }, { t: 46, e: 'sleepMoth', n: 6, gap: 0.9, s: 'alt' }, { t: 56, e: 'witherShade', n: 10, gap: 0.6, s: 'alt' },
      ] }),
    D({ id: 'Ⅲ2-2', name: '眠る湖', map: mapOf('2-5'),
      brief: '静まり返った湖。空を舞う「眠りの蛾」が、道を外れずに飛んでくるので、剣士や盾騎士では止められません。',
      waves: [
        { t: 3, e: 'sleepMoth', n: 6, gap: 0.9 }, { t: 12, e: 'witherShade', n: 6, gap: 0.9 }, { t: 22, e: 'fadedApostle', n: 4, gap: 1.4 },
        { t: 32, e: 'sleepMoth', n: 8, gap: 0.7 }, { t: 44, e: 'dustGuard', n: 3, gap: 2.2 }, { t: 54, e: 'sleepMoth', n: 10, gap: 0.5 },
      ] }),
    D({ id: 'Ⅲ2-3', name: '結界の内側', theme: 'snow', map: mapOf('3-3'),
      brief: '結界に守られすぎた雪の街。硬い「朽ちた結界兵」と、仲間を癒やす「褪せた光の使徒」が、二つの拠点へ向かってきます。',
      waves: [
        { t: 3, e: 'dustGuard', n: 3, gap: 2.2 }, { t: 12, e: 'fadedApostle', n: 4, gap: 1.4 }, { t: 22, e: 'witherShade', n: 8, gap: 0.8 },
        { t: 34, e: 'dustGuard', n: 4, gap: 1.8 }, { t: 44, e: 'fadedApostle', n: 4, gap: 1.2 }, { t: 54, e: 'sleepMoth', n: 8, gap: 0.6 },
      ] }),
    D({ id: 'Ⅲ2-4', name: '年老いた英雄たち', theme: 'lava', map: mapOf('4-4'),
      brief: '剣を置いた英雄たちが暮らす、冷えた火口の村です。衰退はさらに進み、魔力の増え方が早く落ちていきます。',
      decay: { start: 6, rate: 0.011, min: 0.3 },
      waves: [
        { t: 3, e: 'witherShade', n: 8, gap: 0.8, s: 'alt' }, { t: 12, e: 'sleepMoth', n: 6, gap: 0.9, s: 2 }, { t: 22, e: 'dustGuard', n: 3, gap: 2.0, s: 'alt' },
        { t: 32, e: 'fadedApostle', n: 4, gap: 1.3, s: 2 }, { t: 42, e: 'witherShade', n: 10, gap: 0.6, s: 'alt' }, { t: 54, e: 'dustGuard', n: 4, gap: 1.6, s: 'alt' },
      ] }),
    D({ id: 'Ⅲ2-5', name: '停滞の霧', theme: 'abyss', reward: 300, map: mapOf('5-4'),
      brief: '世界から意志を吸い取る「停滞の霧」の中心です。霧の主は、ときどき「停滞の呪い」で味方全員の攻撃を遅くします。衰退と呪いが重なる前に、決着をつけましょう。',
      waves: [
        { t: 3, e: 'witherShade', n: 8, gap: 0.8, s: 'alt' }, { t: 14, e: 'fadedApostle', n: 4, gap: 1.4, s: 'alt' }, { t: 24, e: 'sleepMoth', n: 6, gap: 0.8, s: 'alt' },
        one('stagnationLord', 32, 0), { t: 38, e: 'dustGuard', n: 4, gap: 1.8, s: 'alt' }, { t: 50, e: 'witherShade', n: 10, gap: 0.6, s: 'alt' }, { t: 60, e: 'fadedApostle', n: 4, gap: 1.2, s: 'alt' },
      ] }),
  );
  // ---------- 第3章 同じ旗の下で（時の狭間） ----------
  // 二つの世界の記憶から、英雄と六柱、ルミナとリンが呼び寄せられ、初めて全員が同じ側に立つ（編成は party6。★の合計の上限はいつも通り）
  // 同じ旗の下で（unity）：配置中の英雄側と闇側（六柱・リン）が1組並ぶごとに、味方全員の攻撃力アップ
  TD.ENEMIES.kingShade = Object.assign({}, TD.ENEMIES.theKing, { name: '王の残影', hp: 18000, atk: 340, life: 10, summon: { first: 8, every: 13, e: 'chaosHound', n: 2 } });
  TD.ENEMIES.godShade = Object.assign({}, TD.ENEMIES.luminaGod, { name: '神の残影', hp: 17000, atk: 320, life: 10, summon: { first: 10, every: 15, e: 'fadedApostle', n: 1 } });
  const twoWorlds = ['chaosHound', 'ironSoldier', 'chaosWisp', 'witherShade', 'sleepMoth', 'fadedApostle'];
  const C3 = '第三部 第3章 同じ旗の下で';
  const U = o => Object.assign({ part: 3, chapter: C3, unity: { per: 0.06, max: 0.3 }, lives: 10, mana: 28, hpScale: 4.4, reward: 200, recLv: 60 }, o);
  TD.STAGES.push(
    U({ id: 'Ⅲ3-1', name: '呼び寄せられた者たち', theme: 'abyss', map: mapOf('2-4'),
      brief: '時の狭間に、二つの世界の英雄と六柱、ルミナとリンが呼び寄せられました。この章では英雄と六柱を一緒に編成できます。英雄側と闇側（六柱・リン）が並んで戦うほど、味方全員の攻撃力が上がります。',
      waves: [
        { t: 3, e: 'chaosHound', n: 6, gap: 0.8 }, { t: 12, e: 'witherShade', n: 6, gap: 0.9 }, { t: 22, e: 'ironSoldier', n: 4, gap: 1.5 },
        { t: 32, e: 'sleepMoth', n: 6, gap: 0.9 }, { t: 42, e: 'echoKnight', n: 4, gap: 1.6 }, { t: 54, e: 'chaosHound', n: 10, gap: 0.5 },
      ] }),
    U({ id: 'Ⅲ3-2', name: '剣と刃', immortal: true, theme: 'snow', map: mapOf('3-5'),
      brief: '混沌の世界の記憶が流れ込む雪原です。ここでは敵が死ねません。ボス以外の敵は、一度倒しても起き上がります。リディアとリンが、初めて同じ戦場に立ちます。',
      waves: [
        { t: 3, e: 'ironSoldier', n: 4, gap: 1.5, s: 'alt' }, { t: 12, e: 'chaosHound', n: 6, gap: 0.8, s: 'alt' }, { t: 22, e: 'ironGunner', n: 4, gap: 1.3, s: 'alt' },
        { t: 34, e: 'chaosBrute', n: 2, gap: 2.5, s: 'alt' }, { t: 44, e: 'chaosWisp', n: 6, gap: 0.9, s: 'alt' }, { t: 56, e: 'ironSoldier', n: 6, gap: 1.0, s: 'alt' },
      ] }),
    U({ id: 'Ⅲ3-3', name: '天秤と炎', theme: 'lava', map: mapOf('4-3'),
      decay: { start: 15, rate: 0.006, min: 0.5 },
      brief: '衰退の世界の記憶が流れ込む火口です。時間が経つと魔力の増え方が落ちていきます（第2章ほどではありません）。仲間を癒やす光の使徒と、硬い結界兵が、二つの火口から向かってきます。',
      waves: [
        { t: 3, e: 'witherShade', n: 8, gap: 0.8, s: 'alt' }, { t: 14, e: 'fadedApostle', n: 3, gap: 1.6, s: 'alt' }, { t: 24, e: 'dustGuard', n: 3, gap: 2.0, s: 'alt' },
        { t: 34, e: 'chaosBrute', n: 2, gap: 2.5, s: 'alt' }, { t: 44, e: 'fadedApostle', n: 4, gap: 1.2, s: 'alt' }, { t: 54, e: 'witherShade', n: 10, gap: 0.6, s: 'alt' },
      ] }),
    U({ id: 'Ⅲ3-4', name: '二つの記憶', theme: 'abyss', map: mapOf('4-5'),
      vortex: { frac: 0.5, first: 16, every: 3.5, until: 56, pool: twoWorlds },
      decay: { start: 20, rate: 0.006, min: 0.5 },
      brief: '混沌と衰退、二つの世界の記憶がぶつかり合う場所です。道の途中に「記憶の渦」が開き、どちらの世界の敵が出てくるか分かりません。魔力の増え方も、時間とともに少しずつ落ちていきます。',
      waves: [
        { t: 3, e: 'chaosHound', n: 6, gap: 0.8 }, { t: 12, e: 'witherShade', n: 6, gap: 0.9 }, { t: 24, e: 'ironGunner', n: 4, gap: 1.3 },
        { t: 36, e: 'dustGuard', n: 3, gap: 2.0 }, { t: 46, e: 'chaosBrute', n: 3, gap: 2.0 }, { t: 58, e: 'sleepMoth', n: 8, gap: 0.6 },
      ] }),
    U({ id: 'Ⅲ3-5', name: '王と神の残影', theme: 'abyss', reward: 300, map: mapOf('5-5'),
      brief: '時の狭間の奥で、二つの結末の主「王の残影」と「神の残影」が同時に現れます。王の残影は猟犬を、神の残影は光の使徒を呼び続けます。全員の力を合わせて、二つの影を越えましょう。',
      waves: [
        { t: 3, e: 'chaosHound', n: 6, gap: 0.8 }, { t: 12, e: 'witherShade', n: 6, gap: 0.9 }, { t: 22, e: 'ironSoldier', n: 4, gap: 1.4 },
        one('kingShade', 30), one('godShade', 38), { t: 46, e: 'chaosBrute', n: 3, gap: 2.0 }, { t: 56, e: 'fadedApostle', n: 4, gap: 1.2 }, { t: 66, e: 'chaosHound', n: 10, gap: 0.5 },
      ] }),
  );
  // ---------- 第4章 繰り返す魔女 ----------
  // クレアが巻き戻すたびに、なかったことにされた時が「時の澱」となって狭間に積もり、魔物になった
  // 時の澱（sludge）：一定時間ごとに、少し前に倒した敵が弱った姿でよみがえる。クレアはこの章では敵（ban）
  Object.assign(TD.ENEMIES, {
    sludgeOoze:  { name: '時の澱',         element: 'dark', hp: 1000, atk: 100, def: 50,  speed: 0.55, interval: 1.4, size: 13, shape: 'slime' },
    sludgeKnight:{ name: '澱の骸騎士',     element: 'dark', hp: 2200, atk: 190, def: 140, speed: 0.36, interval: 1.8, size: 15, shape: 'skeleton' },
    clockWraith: { name: '止まった針の亡霊', element: 'wind', hp: 780, atk: 95,  def: 15,  speed: 0.8,  interval: 1.6, size: 11, shape: 'ghost', flying: true, ranged: 2.2 },
    witchClaire: { name: '時の魔女 クレア', element: 'fire', heroId: 'kurena', shape: 'hero', hp: 22000, atk: 340, def: 200, speed: 0.12, interval: 2.0, size: 27,
                   life: 10, boss: true, ranged: 3.0, aoe: { every: 9, radius: 1.8, mult: 0.35, warn: 2.0 },
                   rewind: { first: 10, every: 20, back: 5, warn: 2.5 }, summon: { first: 14, every: 16, e: 'clockWraith', n: 2 } },
  });
  const C4 = '第三部 第4章 繰り返す魔女';
  const W = o => Object.assign({ part: 3, chapter: C4, unity: { per: 0.06, max: 0.3 }, ban: ['kurena'], lives: 10, mana: 28, hpScale: 4.5, reward: 200, recLv: 60,
    sludge: { first: 18, every: 14, n: 3, window: 12, ratio: 0.6 } }, o);
  TD.STAGES.push(
    W({ id: 'Ⅲ4-1', name: '時の澱', theme: 'abyss', map: mapOf('2-2'),
      brief: '姿を消したクレアを追って、時の狭間の底へ。ここには「時の澱」が積もっています。一定時間ごとに、少し前に倒した敵が弱った姿でよみがえります（ボスは除く）。',
      waves: [
        { t: 3, e: 'sludgeOoze', n: 6, gap: 1.0 }, { t: 14, e: 'echoWolf', n: 8, gap: 0.6 }, { t: 24, e: 'sludgeOoze', n: 8, gap: 0.8 },
        { t: 36, e: 'sludgeKnight', n: 3, gap: 2.0 }, { t: 46, e: 'clockWraith', n: 6, gap: 0.9 }, { t: 56, e: 'sludgeOoze', n: 10, gap: 0.6 },
      ] }),
    W({ id: 'Ⅲ4-2', name: '千回目の朝', map: mapOf('3-2'),
      brief: 'クレアの記憶に残る、小さな町の朝です。何度も繰り返された朝に、止まった針の亡霊が漂っています。亡霊は空を飛び、道を外れずにやってきます。',
      waves: [
        { t: 3, e: 'clockWraith', n: 6, gap: 0.9, s: 'alt' }, { t: 12, e: 'sludgeOoze', n: 6, gap: 0.9, s: 'alt' }, { t: 22, e: 'clockWraith', n: 8, gap: 0.7, s: 'alt' },
        { t: 34, e: 'sludgeKnight', n: 3, gap: 2.0, s: 'alt' }, { t: 44, e: 'clockWraith', n: 8, gap: 0.6, s: 'alt' }, { t: 54, e: 'sludgeOoze', n: 10, gap: 0.6, s: 'alt' },
      ] }),
    W({ id: 'Ⅲ4-3', name: '失われた人', theme: 'lava', survive: 70, map: mapOf('4-2'),
      brief: 'クレアが「大切な人」を失った日の記憶です。燃える町に、澱の魔物が途切れることなく押し寄せます。70秒間、拠点を守り抜けば勝ちです（敵を全部倒す必要はありません）。',
      waves: [
        { t: 3, e: 'sludgeOoze', n: 10, gap: 0.8 }, { t: 12, e: 'sludgeKnight', n: 4, gap: 2.0 }, { t: 22, e: 'clockWraith', n: 8, gap: 0.7 },
        { t: 32, e: 'sludgeOoze', n: 12, gap: 0.6 }, { t: 42, e: 'sludgeKnight', n: 5, gap: 1.6 }, { t: 52, e: 'clockWraith', n: 10, gap: 0.5 }, { t: 60, e: 'sludgeOoze', n: 12, gap: 0.5 },
      ] }),
    W({ id: 'Ⅲ4-4', name: '澱の海', theme: 'abyss', map: mapOf('5-1'),
      vortex: { frac: 0.5, first: 18, every: 3.5, until: 54, pool: ['sludgeOoze', 'sludgeKnight', 'clockWraith'] },
      sludge: { first: 14, every: 11, n: 4, window: 12, ratio: 0.6 },
      brief: '千回分の「なかったことにされた時」が積もった、澱の海です。澱の渦が開いて魔物を吐き出し、倒した敵もさらに早くよみがえります。',
      waves: [
        { t: 3, e: 'sludgeOoze', n: 8, gap: 0.8 }, { t: 14, e: 'sludgeKnight', n: 3, gap: 2.0 }, { t: 26, e: 'clockWraith', n: 8, gap: 0.7 },
        { t: 38, e: 'sludgeKnight', n: 4, gap: 1.6 }, { t: 50, e: 'sludgeOoze', n: 12, gap: 0.5 }, { t: 60, e: 'clockWraith', n: 8, gap: 0.6 },
      ] }),
    W({ id: 'Ⅲ4-5', name: '繰り返す魔女', theme: 'abyss', reward: 300, map: mapOf('3-1'),
      brief: '時の狭間の最奥で、クレアが待っています。クレアは一定時間ごとに時を巻き戻し、こちらの配置・HP・スキルゲージ・魔力を5秒前に戻します（その間に置いたキャラは手札に戻ります）。クレア自身のHPも戻るので、巻き戻された直後が攻めどきです。',
      waves: [
        { t: 3, e: 'sludgeOoze', n: 8, gap: 0.8, s: 'alt' }, { t: 14, e: 'clockWraith', n: 6, gap: 0.9, s: 'alt' }, { t: 24, e: 'sludgeKnight', n: 3, gap: 2.0, s: 'alt' },
        one('witchClaire', 32, 0), { t: 40, e: 'sludgeOoze', n: 10, gap: 0.6, s: 'alt' }, { t: 52, e: 'sludgeKnight', n: 4, gap: 1.6, s: 'alt' }, { t: 64, e: 'clockWraith', n: 8, gap: 0.6, s: 'alt' },
      ] }),
  );
  // ---------- 第5章 三つ目の道（最終章） ----------
  // 二つの失敗の結末がひとつになった「混沌と停滞の竜」。英雄・六柱・ルミナ・リン・クレア、全員で挑む（編成は party6・同じ旗の下で）
  TD.ENEMIES.chaosDragon = {
    name: '混沌と停滞の竜', element: 'dark', shape: 'boss', hp: 34000, atk: 380, def: 230, speed: 0.1, interval: 2.0, size: 30,
    life: 20, boss: true, ranged: 2.8, aoe: { every: 10, radius: 1.9, mult: 0.35, warn: 2.0 },
    // 二つの顔を every 秒ごとに入れ替える。混沌：そばから魔物が湧き続ける／停滞：味方全員の攻撃の速さ rate 倍・魔力の増え方 mana 倍
    faces: { every: 15, chaos: { first: 2, every: 3.5, n: 1, pool: ['chaosHound', 'chaosWisp', 'ironSoldier', 'sludgeOoze'] }, stasis: { rate: 0.6, mana: 0.5 } },
  };
  const C5 = '第三部 第5章 三つ目の道';
  const F = o => Object.assign({ part: 3, chapter: C5, unity: { per: 0.06, max: 0.3 }, lives: 10, mana: 28, hpScale: 4.6, reward: 250, recLv: 60 }, o);
  const p5 = [
    { name: '二つの結末', waves: [
      { t: 2, e: 'chaosHound', n: 8, gap: 0.6, s: 'alt' }, { t: 10, e: 'witherShade', n: 8, gap: 0.7, s: 'alt' }, { t: 20, e: 'ironSoldier', n: 5, gap: 1.2, s: 'alt' },
      { t: 30, e: 'fadedApostle', n: 4, gap: 1.2, s: 'alt' }, { t: 40, e: 'chaosBrute', n: 3, gap: 2.0, s: 'alt' }, { t: 50, e: 'dustGuard', n: 3, gap: 2.0, s: 'alt' },
      { t: 60, e: 'sludgeKnight', n: 4, gap: 1.5, s: 'alt' },
    ] },
    { name: '混沌と停滞の竜', waves: [
      one('chaosDragon', 3, 0),
      { t: 16, e: 'sleepMoth', n: 6, gap: 0.8, s: 'alt' }, { t: 34, e: 'sludgeKnight', n: 4, gap: 1.5, s: 'alt' },
      { t: 54, e: 'clockWraith', n: 8, gap: 0.6, s: 'alt' }, { t: 74, e: 'chaosBrute', n: 3, gap: 2.0, s: 'alt' },
    ] },
  ];
  TD.STAGES.push(
    F({ id: 'Ⅲ5-1', name: '澱の底へ', theme: 'abyss', map: mapOf('1-3'),
      sludge: { first: 16, every: 13, n: 3, window: 12, ratio: 0.6 },
      brief: '最終章です。クレアも仲間に加わり、全員で時の狭間の最も深い場所を目指します。積もった時の澱から、倒した敵がよみがえってきます。',
      waves: [
        { t: 3, e: 'sludgeOoze', n: 8, gap: 0.8, s: 'alt' }, { t: 14, e: 'chaosHound', n: 6, gap: 0.8, s: 'alt' }, { t: 24, e: 'witherShade', n: 8, gap: 0.7, s: 'alt' },
        { t: 36, e: 'sludgeKnight', n: 4, gap: 1.6, s: 'alt' }, { t: 48, e: 'clockWraith', n: 8, gap: 0.6, s: 'alt' }, { t: 58, e: 'sludgeOoze', n: 12, gap: 0.5, s: 'alt' },
      ] }),
    F({ id: 'Ⅲ5-2', name: '混沌の咆哮', immortal: true, theme: 'lava', map: mapOf('2-1'),
      vortex: { frac: 0.5, first: 14, every: 3, until: 60, pool: chaosPool },
      brief: '竜の「混沌」の息が、狭間を王の世界の色に染めています。敵は一度倒しても起き上がり、混沌の渦からは休みなく敵があふれます。',
      waves: [
        { t: 3, e: 'chaosHound', n: 8, gap: 0.6 }, { t: 14, e: 'ironSoldier', n: 5, gap: 1.2 }, { t: 26, e: 'chaosWisp', n: 6, gap: 0.9 },
        { t: 38, e: 'chaosBrute', n: 3, gap: 2.0 }, { t: 50, e: 'ironGunner', n: 6, gap: 1.0 }, { t: 60, e: 'chaosHound', n: 10, gap: 0.5 },
      ] }),
    F({ id: 'Ⅲ5-3', name: '停滞の吐息', theme: 'snow', map: mapOf('3-2'),
      decay: { start: 8, rate: 0.009, min: 0.35 },
      brief: '竜の「停滞」の息が、狭間を神の世界の色に染めています。魔力の増え方が早くから落ち、霧の主の呪いがまた攻撃を鈍らせます。',
      waves: [
        { t: 3, e: 'witherShade', n: 8, gap: 0.7, s: 'alt' }, { t: 12, e: 'fadedApostle', n: 4, gap: 1.3, s: 'alt' }, { t: 22, e: 'sleepMoth', n: 8, gap: 0.7, s: 'alt' },
        one('stagnationLord', 30, 0), { t: 38, e: 'dustGuard', n: 4, gap: 1.8, s: 'alt' }, { t: 50, e: 'witherShade', n: 10, gap: 0.5, s: 'alt' },
      ] }),
    F({ id: 'Ⅲ5-4', name: '全員の旗', theme: 'abyss', map: mapOf('4-2'),
      sludge: { first: 18, every: 14, n: 3, window: 12, ratio: 0.6 }, vortex: { frac: 0.55, first: 20, every: 4, until: 56, pool: twoWorlds },
      brief: '竜の目の前、最後の守りです。二つの世界の軍勢と、時の澱、記憶の渦がすべて押し寄せます。英雄と六柱、ルミナ、リン、クレア――全員の旗を掲げて押し返しましょう。',
      waves: [
        { t: 3, e: 'chaosHound', n: 8, gap: 0.6, s: 'alt' }, { t: 12, e: 'witherShade', n: 8, gap: 0.7, s: 'alt' }, { t: 22, e: 'sludgeKnight', n: 4, gap: 1.6, s: 'alt' },
        { t: 32, e: 'chaosBrute', n: 3, gap: 2.0, s: 'alt' }, { t: 42, e: 'fadedApostle', n: 4, gap: 1.2, s: 'alt' }, { t: 52, e: 'clockWraith', n: 8, gap: 0.6, s: 'alt' },
        { t: 62, e: 'dustGuard', n: 4, gap: 1.6, s: 'alt' },
      ] }),
    F({ id: 'Ⅲ5-5', name: '三つ目の道', theme: 'abyss', phases: p5, waves: p5.flatMap(p => p.waves), lives: 20, mana: 30, reward: 500, exp: 3000, map: mapOf('5-4'),
      brief: '最後の戦いです。二つの結末の軍勢を退けたあと、「混沌と停滞の竜」が目を覚まします。2つの段階を通しで戦い、段階が変わっても配置・HP・魔力・ライフはそのまま引き継がれます。竜は15秒ごとに顔を入れ替えます。混沌の顔では魔物が湧き続け、停滞の顔では味方全員の攻撃と魔力の増え方が鈍ります。',
    }),
  );
})();
