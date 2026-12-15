// 第二部 外伝ルート「ルミナの物語」
// 第3章の入口で「王として進む（主ルート）」か「ルミナを追う（外伝）」を選ぶ。どちらかの最終章をクリアすると、もう一方も遊べる。
// 外伝では英雄とルミナで戦い、闇の配下とリンは敵になる。使える英雄は、ステージごとに増えていく（maxR：出撃できる★の上限、ban：まだ来ていない英雄）。
window.TD = window.TD || {};

(function () {
  const mapOf = id => TD.STAGES.find(s => s.id === id).map.slice();
  // 第4章（攻守反転）の地図は下から上へ向きを変えてあるので、元の向き（上から下へ）に戻して使う
  // 聖域のマス（z）：置いたキャラの攻撃と射程が上がる
  const sanctum = (map, cells) => map.map((r, y) => r.split('').map((c, x) => cells.some(([cx, cy]) => cx === x && cy === y) && c === '.' ? 'z' : c).join(''));
  const upright = id => TD.STAGES.find(s => s.id === id).map.slice().reverse();

  // ---------- 主ルートの印と、分岐の入口 ----------
  for (const st of TD.STAGES) if (/^Ⅱ[345]-/.test(st.id)) st.route = 'king';
  TD.STAGES.find(s => s.id === 'Ⅱ3-1').after = 'Ⅱ2-5';
  TD.ROUTE_FINAL = { king: 'Ⅱ5-1', lumina: '外5-1' };

  // ---------- 外伝の敵：将たち（ボス）と、王 ----------
  const boss = (id, name, k, extra) => {
    TD.ENEMIES['gb_' + id] = Object.assign({}, TD.ENEMIES['g_' + id], {
      name, hp: Math.round(TD.ENEMIES['g_' + id].hp * k), boss: true, life: 5, size: 19,
      aoe: { every: 10, radius: 1.5, mult: 0.3, warn: 1.8 },
    }, extra || {});
  };
  boss('rin', '英雄王 リン', 3);
  boss('leviath', '氷鱗の災厄 リヴァイア', 3, { blizzard: { first: 10, every: 18, dur: 5, mult: 0.7 } });
  boss('ordra', '原初の災厄 オルドラ', 2.5);
  boss('argos', '千眼の災厄 アルゴス', 3);
  boss('verumina', '腐蝕の災厄 ヴェルミナ', 3, { poisonOnHit: { dur: 4, ratio: 0.02 } });
  boss('astrea', '天秤の災厄 アストレア', 3);
  TD.ENEMIES.theKing = {
    name: '永遠の王', element: 'dark', shape: 'king', hp: 36000, atk: 400, def: 220, speed: 0.12, interval: 2.0, size: 26,
    life: 99, boss: true, ranged: 2.6, aoe: { every: 8, radius: 1.8, mult: 0.35, warn: 2.0 },
    summon: { first: 8, every: 12, e: 'echoKnight', n: 2 },   // 一定時間ごとに、そばに残響の骸騎士を呼ぶ
  };

  // ---------- ステージ ----------
  const C3 = '第二部 外伝 第3章 光の呼び声', C4 = '第二部 外伝 第4章 守り手たち', C5 = '第二部 外伝 第5章 神の座';
  const G = o => Object.assign({ part: 2, gaiden: true, route: 'lumina', lives: 10, mana: 26, hpScale: 4.0, reward: 150, recLv: 60 }, o);
  const one = (e, t, s) => ({ t, e, n: 1, gap: 0, s });
  TD.STAGES.push(
    // ===== 外伝 第3章 光の呼び声 =====
    G({ id: '外3-1', chapter: C3, name: '神の目覚め', after: 'Ⅱ2-5', maxR: 3, map: mapOf('1-4'),
      escort: { s: 0, start: 0.5, ahead: 3, hp: 12000, speed: 0.28, block: 2, name: '避難の馬車' },
      brief: '王都の民を乗せた「避難の馬車」が、魔物に追われながら王都へ向かいます。馬車を拠点まで守り抜けば勝ち、壊されると負けです。馬車は、敵に足止めされている間は進めません。ルミナと★3の英雄で守りましょう。',
      waves: [
        { t: 3, e: 'echoGoblin', n: 6, gap: 1.0 }, { t: 14, e: 'echoWolf', n: 6, gap: 0.8 }, { t: 26, e: 'echoMage', n: 4, gap: 1.4 },
        { t: 38, e: 'echoKnight', n: 3, gap: 1.8 }, { t: 48, e: 'echoShade', n: 5, gap: 1.0 }, { t: 58, e: 'echoWolf', n: 8, gap: 0.6 },
      ] }),
    G({ id: '外3-2', chapter: C3, name: '真実の光', maxR: 3, map: mapOf('1-5'),
      brief: '広場で真実を明かすルミナを、王の命を受けたリンが襲います。英雄王リンは強大です。二つの門に気をつけましょう。',
      waves: [
        { t: 3, e: 'echoWolf', n: 6, gap: 0.8, s: 'alt' }, { t: 14, e: 'echoKnight', n: 3, gap: 1.6, s: 'alt' }, { t: 24, e: 'echoMage', n: 4, gap: 1.2, s: 'alt' },
        one('gb_rin', 34, 0), { t: 40, e: 'echoShade', n: 6, gap: 0.9, s: 'alt' }, { t: 54, e: 'echoGoblin', n: 8, gap: 0.6, s: 'alt' },
      ] }),
    G({ id: '外3-3', chapter: C3, name: '夜明けの合流', maxR: 4, map: mapOf('2-2'),
      brief: '★4の英雄たちが合流しました。目覚めたばかりのリヴァイアが、魔物を率いて追ってきます。リヴァイアは吹雪で射程を縮めてきます。',
      waves: [
        { t: 3, e: 'echoWolf', n: 6, gap: 0.8 }, { t: 14, e: 'gargoyle', n: 2, gap: 3 }, { t: 22, e: 'echoMage', n: 5, gap: 1.2 },
        one('gb_leviath', 32, 0), { t: 36, e: 'echoKnight', n: 4, gap: 1.5 }, { t: 50, e: 'echoShade', n: 6, gap: 0.9 },
      ] }),
    G({ id: '外3-4', chapter: C3, name: '星の導き', maxR: 5, ban: ['lydia'], theme: 'snow', map: sanctum(mapOf('3-4'), [[2, 6], [6, 6]]),
      brief: 'カグラたち★5の英雄が合流しました（リディアはまだいません）。雪原の古い祠には、光る「聖域」のマスがあります。聖域に置いたキャラは、攻撃（回復）が1.3倍、射程が1.2倍になります。三本の道が交差して三つの拠点へ向かいます。',
      waves: [
        { t: 3, e: 'echoWolf', n: 8, gap: 0.7 }, { t: 14, e: 'echoPlague', n: 3, gap: 1.6 }, { t: 24, e: 'gargoyle', n: 3, gap: 2.5 },
        { t: 34, e: 'echoKnight', n: 5, gap: 1.3 }, one('glaciesEcho', 44, 0), { t: 50, e: 'echoShade', n: 6, gap: 0.9 }, { t: 60, e: 'echoMage', n: 6, gap: 1.0 },
      ] }),
    G({ id: '外3-5', chapter: C3, name: '騎士姫の帰還', maxR: 5, theme: 'abyss', reward: 200, map: mapOf('5-2'),
      brief: 'リディアが戻り、すべての英雄がそろいました。復活したオルドラが、王の軍勢の先陣を率いて攻めてきます。オルドラはとても硬いボスです。',
      waves: [
        { t: 3, e: 'echoKnight', n: 4, gap: 1.4, s: 'alt' }, { t: 14, e: 'echoMage', n: 6, gap: 1.0, s: 'alt' }, { t: 26, e: 'gargoyle', n: 3, gap: 2.5, s: 'alt' },
        one('gb_ordra', 36, 0), { t: 40, e: 'echoWolf', n: 10, gap: 0.6, s: 'alt' }, { t: 56, e: 'echoPlague', n: 4, gap: 1.4, s: 'alt' },
      ] }),
    // ===== 外伝 第4章 守り手たち（主ルート第4章と同じ5か所を、英雄側で守る） =====
    G({ id: '外4-1', chapter: C4, name: '王都外壁', map: upright('Ⅱ4-1'),
      brief: '王の軍勢が王都外壁に迫ります。攻め手の将はリヴァイアとオルドラです。',
      waves: [
        { t: 3, e: 'echoGoblin', n: 8, gap: 0.8 }, { t: 14, e: 'echoWolf', n: 6, gap: 0.8 }, one('g_leviath', 22, 0), { t: 28, e: 'echoMage', n: 5, gap: 1.2 },
        one('gb_ordra', 40, 0), { t: 44, e: 'echoKnight', n: 4, gap: 1.5 }, { t: 58, e: 'gargoyle', n: 3, gap: 2.5 },
      ] }),
    G({ id: '外4-2', chapter: C4, name: '蒼の神殿', map: upright('Ⅱ4-2'),
      brief: '湖の神殿を守ります。攻め手の将は千眼のアルゴス。足の速い魔物が増えます。',
      waves: [
        { t: 3, e: 'echoWolf', n: 8, gap: 0.6 }, { t: 14, e: 'echoShade', n: 6, gap: 0.9 }, { t: 24, e: 'echoPlague', n: 3, gap: 1.6 },
        one('gb_argos', 34, 0), { t: 38, e: 'echoWolf', n: 10, gap: 0.5 }, { t: 52, e: 'gargoyle', n: 3, gap: 2.5 },
      ] }),
    G({ id: '外4-3', chapter: C4, name: '白銀の古城', theme: 'snow', map: upright('Ⅱ4-3'),
      brief: '白銀の古城を守ります。攻め手の将は腐蝕のヴェルミナ。当たった英雄を毒にします。二つの道から攻めてきます。',
      waves: [
        { t: 3, e: 'echoGoblin', n: 8, gap: 0.7, s: 'alt' }, { t: 14, e: 'echoMage', n: 6, gap: 1.0, s: 'alt' }, { t: 24, e: 'echoPlague', n: 4, gap: 1.4, s: 'alt' },
        one('gb_verumina', 34, 1), { t: 38, e: 'echoKnight', n: 5, gap: 1.3, s: 'alt' }, { t: 52, e: 'echoShade', n: 8, gap: 0.8, s: 'alt' },
      ] }),
    G({ id: '外4-4', chapter: C4, name: '紅蓮の火口', theme: 'lava', map: upright('Ⅱ4-4'),
      brief: '紅蓮の火口を守ります。攻め手の将は天秤のアストレア。周りの魔物を癒やし続けます。先に倒しましょう。',
      waves: [
        { t: 3, e: 'echoKnight', n: 4, gap: 1.4 }, { t: 14, e: 'lavaGolem', n: 2, gap: 3 }, { t: 22, e: 'echoMage', n: 6, gap: 1.0 },
        one('gb_astrea', 32, 0), { t: 34, e: 'echoKnight', n: 5, gap: 1.2 }, one('ignisEcho', 46, 0), { t: 54, e: 'echoWolf', n: 10, gap: 0.5 },
      ] }),
    G({ id: '外4-5', chapter: C4, name: '天への階', theme: 'abyss', reward: 200, map: upright('Ⅱ4-5'), survive: 100,
      brief: '夜明けまで、神の座へ続く階を守り抜きます。王の軍勢は途切れることなく押し寄せます。100秒しのげば勝ちです（敵をすべて倒す必要はありません）。攻め手の将は英雄王リン。',
      waves: [
        { t: 3, e: 'echoWolf', n: 10, gap: 0.6, s: 'alt' }, { t: 14, e: 'echoKnight', n: 6, gap: 1.2, s: 'alt' }, one('g_leviath', 24, 0), one('g_argos', 26, 1),
        { t: 32, e: 'gargoyle', n: 4, gap: 2, s: 'alt' }, one('gb_rin', 44, 0), { t: 48, e: 'echoMage', n: 8, gap: 0.9, s: 'alt' }, one('vargEcho', 60, 1),
        { t: 66, e: 'echoWolf', n: 12, gap: 0.5, s: 'alt' }, { t: 74, e: 'echoKnight', n: 6, gap: 1, s: 'alt' }, { t: 82, e: 'echoShade', n: 10, gap: 0.6, s: 'alt' },
        { t: 90, e: 'echoPlague', n: 4, gap: 1.2, s: 'alt' }, { t: 94, e: 'echoWolf', n: 12, gap: 0.4, s: 'alt' },
      ] }),
  );
  // ===== 外伝 第5章 神の座（3段階・通しで戦う） =====
  const phases = [
    { name: '王の軍勢', waves: [
      { t: 2, e: 'echoWolf', n: 10, gap: 0.6, s: 'alt' }, { t: 12, e: 'echoKnight', n: 6, gap: 1.2, s: 'alt' }, { t: 22, e: 'gargoyle', n: 4, gap: 2, s: 'alt' },
      one('g_leviath', 30, 0), one('g_ordra', 32, 1), { t: 36, e: 'echoMage', n: 8, gap: 0.9, s: 'alt' }, one('g_argos', 46, 0), one('g_verumina', 48, 1),
    ] },
    { name: '六柱', waves: [
      one('gb_leviath', 2, 0), one('gb_ordra', 6, 1), one('gb_argos', 18, 0), one('gb_verumina', 22, 1), one('gb_rin', 36, 0),
    ] },
    { name: '王', waves: [
      one('theKing', 2, 0), { t: 20, e: 'echoShade', n: 6, gap: 1.0, s: 'alt' }, { t: 44, e: 'echoWolf', n: 8, gap: 0.7, s: 'alt' },
    ] },
  ];
  TD.STAGES.push(G({
    id: '外5-1', chapter: C5, name: '神の座', theme: 'abyss', phases, lives: 20, mana: 30, hpScale: 3.0, reward: 500, exp: 3000, map: mapOf('5-4'),
    brief: '最後の戦いです。王の軍勢、六柱、そして王――3つの段階を通しで戦います。段階が変わっても配置・HP・魔力・ライフはそのまま引き継がれ、負けたら最初からです。王はそばに魔物を呼び続けます。',
    waves: phases.flatMap(p => p.waves),
  }));
})();
