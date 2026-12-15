// ゲームデータ定義（キャラ・敵・ステージ）
// ここを書き換えるだけでキャラやステージを追加できる。
window.TD = window.TD || {};

TD.ELEMENTS = {
  fire:  { name: '火', color: '#ff6b4a', dark: '#a8321c' },
  water: { name: '水', color: '#4aa8ff', dark: '#1d5aa8' },
  wind:  { name: '風', color: '#5fd68a', dark: '#23804a' },
  light: { name: '光', color: '#ffe066', dark: '#b08a10' },
  dark:  { name: '闇', color: '#a77bff', dark: '#4b2a99' },
};

// 火→風→水→火 の循環で有利（矢印の先に1.5倍）。光と闇は互いに有利。
TD.elemMult = function (atk, def) {
  const strong = { fire: 'wind', wind: 'water', water: 'fire' };
  if (strong[atk] === def) return 1.5;
  if (strong[def] === atk) return 0.75;
  if ((atk === 'light' && def === 'dark') || (atk === 'dark' && def === 'light')) return 1.5;
  return 1;
};

// 攻撃間隔（秒）は職業ごとに固定
TD.ROLE_INTERVAL = { sword: 0.9, archer: 1.0, mage: 1.9, shield: 1.4, priest: 1.6, god: 2.4 };
TD.ROLES = {
  sword:  { name: '剣士',   glyph: '剣', melee: true,  desc: '道に配置。敵を足止めして斬る。1マス後ろからも攻撃が届く' },
  shield: { name: '盾騎士', glyph: '盾', melee: true,  desc: '道に配置。多くの敵を食い止める' },
  archer: { name: '弓兵',   glyph: '弓', melee: false, desc: '草地に配置。長射程の単体攻撃' },
  mage:   { name: '魔導士', glyph: '魔', melee: false, desc: '草地に配置。範囲魔法攻撃' },
  priest: { name: '僧侶',   glyph: '癒', melee: false, desc: '草地に配置。味方を回復' },
  god:    { name: '神',     glyph: '神', melee: false, anywhere: true, desc: '道にも草地にも配置できる。敵は足止めしない' },
};

// range はタイル単位。interval は攻撃間隔（秒）。
TD.CHARS = {
  lydia: {
    name: 'リディア', title: '聖剣の騎士姫', rarity: 5, element: 'light', role: 'sword',
    cost: 14, hp: 2268, atk: 166, def: 85, interval: 0.9, range: 1.6, block: 2, redeploy: 30,
    skill: { name: '天穹断', type: 'allStrike', sp: 30, mult: 5,
             desc: 'フィールド上の全ての敵に攻撃力500%の光属性ダメージ' },
    lines: { deploy: '聖剣の名にかけて！', skill: '天よ、裂けよ――天穹断！' },
  },
  celes: {
    name: 'セレス', title: '氷華の魔女', rarity: 4, kind: 'power', element: 'water', role: 'mage',
    trio: { id: 'frostflame', name: '氷華の共鳴', freezeOnHit: 0.8, skillRadius: 1.5, skillDur: 6,
            desc: 'ノクス・カリンと共に編成されている場合、カリンの炎の秘薬の効果中は、通常攻撃が当たった敵を0.8秒凍結させ、氷華結界の範囲が1.5倍・凍結時間が6秒になる（ボスへの凍結は3分の1）' },
    cost: 12, hp: 980, atk: 140, def: 15, interval: 1.9, range: 2.8, splash: 0.9, redeploy: 30,
    skill: { name: '氷華結界', type: 'freeze', sp: 30, mult: 2, radius: 2.6, dur: 4,
             desc: '周囲の敵を4秒間凍結し、攻撃力200%のダメージ' },
    lines: { deploy: '……凍える覚悟はある？', skill: '咲き誇れ、氷の華――氷華結界' },
  },
  noel: {
    name: 'ノエル', title: '星屑の聖女', rarity: 4, kind: 'tech', element: 'light', role: 'priest',
    cost: 9, hp: 836, atk: 100, def: 14, interval: 1.6, range: 3.0, redeploy: 22,
    profile: '森の奥の星見の祠で祈りを捧げる聖女。その祈りは星屑となって、傷ついた者たちに降りそそぐ。',
    unique: { name: '星屑の癒やし', type: 'areaHeal', radius: 1.5, ratio: 0.5,
              desc: '回復が範囲に広がる。回復した味方の周り1.5マスにいる味方も、回復量の50%回復する' },
    skill: { name: '星降る祈り', type: 'healAll', sp: 26, ratio: 0.3, desc: '配置中の味方全員のHPを30%回復' },
    lines: { deploy: '星の加護が、あなたに届きますように', skill: '降りそそげ、星屑の祈り――！' },
  },
  gald: {
    name: 'ガルド', title: '鉄壁の守護者', rarity: 3, element: 'light', role: 'shield',
    partyFx: { name: '守備隊の構え', type: 'def', add: 0.15, desc: '味方全員の防御+15%' },
    cost: 15, hp: 2860, atk: 55, def: 140, interval: 1.4, range: 1.3, block: 2, redeploy: 30,
    passive: { name: '隊長の号令', type: 'adjAtk', mult: 1.2, desc: '隣接するマスの味方の攻撃力+20%' },
    lines: { deploy: 'ここは一歩も通さん', skill: '我が盾は砕けぬ！不動の誓い！' },
  },
  nox: {
    name: 'ノクス', title: '影の剣士', rarity: 4, kind: 'power', element: 'dark', role: 'sword',
    unique: { name: '影氷の断罪', type: 'frostCrit', frozenCrit: 0.5, elixirCritMult: 3,
              desc: '凍結中の敵へのクリティカル率が50%になり、カリンの炎の秘薬の効果中はクリティカルのダメージが3倍になる' },
    cost: 11, hp: 1658, atk: 148, def: 60, interval: 0.9, range: 1.6, block: 1, redeploy: 25,
    passive: { name: '影の刃', type: 'crit', chance: 0.25, mult: 2, desc: '攻撃の25%が2倍ダメージ（クリティカル）になる' },
    lines: { deploy: '……斬るだけだ', skill: '影に沈め。影縫い' },
  },
  mia: {
    name: 'ミア', title: '見習い僧侶', rarity: 3, element: 'light', role: 'priest',
    partyFx: { name: '見習いの祈り', type: 'hp', add: 0.1, desc: '味方全員の最大HP+10%' },
    cost: 9, hp: 605, atk: 94, def: 5, interval: 1.6, range: 2.8, redeploy: 20,
    skill: { name: '祝福の祈り', type: 'healAll', sp: 30, ratio: 0.4,
             desc: '全ての味方のHPを最大HPの40%回復' },
    lines: { deploy: 'が、がんばりますっ！', skill: '女神さま、みんなを守って！' },
  },
  kai: {
    name: 'カイ', title: '紅蓮の魔導士', rarity: 3, element: 'fire', role: 'mage',
    partyFx: { name: '紅蓮の加護', desc: '魔導士と僧侶の最大HP+10%。さらに魔導士の攻撃+10%、僧侶の回復量+10%',
               effects: [{ type: 'hp', add: 0.1, filter: { role: ['mage', 'priest'] } },
                         { type: 'atk', add: 0.1, filter: { role: 'mage' } },
                         { type: 'atk', add: 0.1, filter: { role: 'priest' }, label: '回復量' }] },
    cost: 12, hp: 660, atk: 89, def: 10, interval: 1.9, range: 2.6, splash: 0.8, redeploy: 25,
    skill: { name: '爆炎陣', type: 'explosion', sp: 25, mult: 5, radius: 1.6,
             desc: '射程内の敵を中心に大爆発。攻撃力500%の範囲ダメージ' },
    lines: { deploy: '燃やし尽くしてやるぜ！', skill: 'まとめて吹き飛べ！爆炎陣！' },
  },
  zephyr: {
    name: 'ゼファー', title: '嵐を纏う射手', rarity: 4, kind: 'power', element: 'wind', role: 'archer',
    cost: 10, hp: 1025, atk: 132, def: 22, interval: 1.0, range: 3.8, redeploy: 25,
    passive: { name: '風の双矢', type: 'multi', count: 2, desc: '攻撃が敵2体に当たる' },
    lines: { deploy: '風が騒いでる……来るぞ', skill: '吹き荒れろ、天嵐の矢雨！' },
  },
  blaire: {
    name: 'ブレア', title: '紅蓮の拳闘士', rarity: 4, kind: 'power', element: 'fire', role: 'shield',
    cost: 12, hp: 2695, atk: 101, def: 140, interval: 1.4, range: 1.3, block: 2, redeploy: 25,
    profile: '籠手で敵の刃を受け止め、そのまま殴り返す拳闘士。殴るほどに拳は速くなる。',
    passive: { name: '連撃', type: 'ramp', step: 0.05, max: 0.5, blockAdd: 1, desc: 'ブロック数+1。攻撃するたびに攻撃速度+5%（最大+50%）。撤退すると元に戻る' },
    lines: { deploy: 'さぁ、かかってきな！', skill: '燃え上がれ！烈火連撃！' },
  },
  rune: {
    name: 'ルーン', title: '翠風の魔導士', rarity: 4, kind: 'power', element: 'wind', role: 'mage',
    cost: 14, hp: 980, atk: 139, def: 15, interval: 1.9, range: 2.8, splash: 0.9, redeploy: 30,
    passive: { name: '風詠みの書', type: 'splash', mult: 2, desc: '魔法の範囲が2倍になる' },
    lines: { deploy: '……この頁を読むのは、何年ぶりかしら', skill: '開け、翠風の頁' },
  },
  thomas: {
    name: 'トマス', title: '見習い騎士', rarity: 3, element: 'water', role: 'shield',
    partyFx: { name: '騎士見習いの誓い', type: 'def', add: 0.2, filter: { role: 'shield' }, desc: '盾騎士の防御+20%' },
    cost: 12, hp: 2090, atk: 44, def: 110, interval: 1.4, range: 1.3, block: 2, redeploy: 25,
    passive: { name: '盾撃ち', type: 'multi', count: 2, desc: '攻撃が敵2体に当たる' },
    lines: { deploy: 'ぼ、僕だって騎士です！', skill: 'ここで退いたら騎士じゃない！' },
  },
  lily: {
    name: 'リリィ', title: '泉の巫女', rarity: 3, element: 'water', role: 'priest',
    partyFx: { name: '泉の祝福', type: 'atk', add: 0.2, filter: { role: 'priest' }, label: '回復量', desc: '僧侶の回復量+20%' },
    cost: 9, hp: 572, atk: 94, def: 5, interval: 1.6, range: 2.8, redeploy: 20,
    passive: { name: '浄化の泉', type: 'healUp', mult: 1.3, cleanse: true, desc: '回復量+30%。回復した味方の毒を消す' },
    lines: { deploy: '泉の加護を、あなたに', skill: '湧き出でよ、癒しの泉' },
  },
  popo: {
    name: 'ポポ', title: 'ドワーフの石弓兵', rarity: 3, element: 'fire', role: 'archer',
    partyFx: { name: '宝探し', type: 'exp', add: 0.3, desc: 'クリア時の経験の書+30%' },
    cost: 9, hp: 682, atk: 73, def: 20, interval: 1.0, range: 3.2, redeploy: 20,
    skill: { name: '連装石弓', type: 'rapid', sp: 25, rate: 2.5, dur: 8,
             desc: '8秒間、攻撃速度が2.5倍になる' },
    lines: { deploy: 'ドワーフの石弓をなめるなよ！', skill: '全弾装填、撃てーっ！' },
  },

  // ---------- 追加キャラ（AI生成イラスト） ----------
  meltia: {
    name: 'メルティア', title: '魔界の恋姫', rarity: 5, element: 'dark', role: 'priest',
    cost: 13, hp: 1134, atk: 167, def: 28, interval: 1.6, range: 3.0, redeploy: 30,
    profile: '魔界から家出してきたお姫さま。退屈しのぎに人間の味方をしているらしい。',
    skill: { name: '魔王の慈愛', type: 'drainHeal', sp: 32, ratio: 1, mult: 2,
             desc: '敵全体に攻撃力200%の闇ダメージを与え、味方全員のHPを全回復' },
    lines: { deploy: 'ふふっ、わたしが遊んであげる♪', skill: 'みんなの痛み、ぜーんぶ吸い取っちゃう！' },
  },
  kagura: {
    name: 'カグラ', title: '紅鎖の星姫', rarity: 5, element: 'fire', role: 'shield',
    cost: 17, hp: 4252, atk: 137, def: 227, interval: 1.4, range: 1.3, block: 3, redeploy: 35,
    profile: '星の鎖を操る巫女。紅い鎖で4体もの敵を同時に食い止める。',
    passive: { name: '紅鎖の陣', type: 'block', add: 2, beamImmune: true, desc: 'ブロック数+2（2→4）。ビームが効かない' },
    lines: { deploy: '……この先へは、行かせません', skill: '星よ、鎖となりて縛めよ' },
  },
  nereia: {
    name: 'ネレイア', title: '深淵竜の魔女', rarity: 5, element: 'dark', role: 'mage',
    cost: 16, hp: 1021, atk: 170, def: 22, interval: 1.9, range: 3.0, splash: 0.9, redeploy: 35,
    profile: '深海の竜を従える魔女。竜が呼ぶ流星は、戦場を焼き尽くす。',
    // wild: 完全ランダムに落ちる割合 / spread: 敵の近くに落ちるときのばらつき（マス）
    skill: { name: '深淵竜の流星雨', type: 'meteor', sp: 34, mult: 3, radius: 1.2, dur: 6, every: 0.75, wild: 0.4, spread: 3,
             desc: '6秒間、フィールドにランダムに隕石を降らせる。着弾地点の周囲の敵に攻撃力300%の範囲ダメージ' },
    lines: { deploy: '……深淵から、来たわ', skill: '降り注ぎなさい、深淵の星' },
  },
  akane: {
    name: 'アカネ', title: '異界の剣道少女', rarity: 4, kind: 'tech', element: 'wind', role: 'sword',
    unique: { name: '異界の剣気', type: 'duo', partner: 'shizuku', count: 2, atk: 0.3, link: 'akane',
              atkByLb: [0.3, 0.3, 0.45, 0.45, 0.6], countByLb: [2, 2, 3, 3, 3], combo: { window: 5, mult: 2.5, lb4: 1.5 },
              desc: 'シズクと共に編成されている場合、アカネの攻撃+30%（顕現2で+45%、顕現4で+60%）、攻撃が2体（顕現2から3体）に当たるようになる。一閃・疾風を使うと、シズクのスキルゲージが半分たまる。2人のスキルを5秒以内に続けて使うと、合体技「異界の一矢一閃」が発動する' },
    cost: 8, hp: 1198, atk: 152, def: 40, interval: 0.9, range: 1.6, block: 1, redeploy: 20,
    profile: '召喚の儀のはずみで、異世界の学校から呼ばれてしまった剣道部員。',
    skill: { name: '一閃・疾風', type: 'execute', sp: 15, mult: 6, mana: 6,
             desc: '敵1体に攻撃力600%のダメージ。倒すとマナが6回復する' },
    lines: { deploy: 'えっ、ここどこ!? ……まあいっか、いくよ！', skill: '面ーーーっ！' },
  },
  shizuku: {
    name: 'シズク', title: '腹ペコ弓道少女', rarity: 4, kind: 'tech', element: 'fire', role: 'archer',
    unique: { name: '腹ペコの絆', type: 'duo', partner: 'akane', count: 2, atk: 0.3, link: 'shizuku', heal: 0.3,
              atkByLb: [0.3, 0.3, 0.45, 0.45, 0.6], countByLb: [2, 2, 3, 3, 3], combo: { window: 5, mult: 2.5, lb4: 1.5 },
              desc: 'アカネと共に編成されている場合、シズクの攻撃+30%（顕現2で+45%、顕現4で+60%）、攻撃が2体（顕現2から3体）に当たるようになる。肉まん配給で、アカネのHPも30%回復する。2人のスキルを5秒以内に続けて使うと、合体技「異界の一矢一閃」が発動する' },
    cost: 8, hp: 746, atk: 110, def: 13, interval: 1.0, range: 3.4, redeploy: 20,
    profile: 'アカネと一緒に異世界から呼ばれた弓道部員。肉まんがあれば戦える。',
    skill: { name: '肉まん配給', type: 'battery', sp: 20, amount: 10,
             desc: '配置中の味方全員の発動スキルのゲージを10増やす' },
    lines: { deploy: '……もぐもぐ。狙いは、つけた', skill: 'みんなの分もあるよ。……一個ずつね' },
  },

  seira: {
    name: 'セイラ', title: '蒼波の剣聖', rarity: 5, element: 'water', role: 'sword',
    cost: 15, hp: 2410, atk: 168, def: 100, interval: 0.9, range: 1.6, block: 2, redeploy: 30,
    profile: '水の都の剣術道場を継ぐ剣聖。受けた刃をそのまま返す「水鏡」の使い手。',
    passive: { name: '常時水鏡', type: 'reflect', ratio: 0.5, defMult: 1.2, blockAdd: 1, desc: '受けたダメージの50%を常に相手に返す。防御+20%。ブロック数+1' },
    lines: { deploy: '参ります。……お覚悟を', skill: '水鏡に映るは、あなた自身の刃' },
  },
  xeno: {
    name: 'ゼノ', title: '黒鉄の守護騎士', rarity: 4, kind: 'tech', element: 'dark', role: 'shield',
    unique: { name: '黒鉄の誓い', type: 'deathRedeploy', mult: 0.5, party: true, short: 'やられた時の再配置半分', desc: '出撃メンバーにいると、味方がやられたときの再配置時間が半分になる' },
    cost: 10, hp: 2928, atk: 65, def: 173, interval: 1.4, range: 1.3, block: 3, redeploy: 25,
    profile: '素顔を誰にも見せない黒鉄の騎士。仲間の盾になることだけを誓っている。',
    skill: { name: '黒鉄の咆哮', type: 'taunt', sp: 22, dur: 8, radius: 3, defMult: 1.5,
             desc: '8秒間、周囲3マスの敵の遠距離攻撃とボスの範囲攻撃を自分に引きつける。防御1.5倍' },
    lines: { deploy: '……背中は、俺が守る', skill: 'こっちだ、化け物ども！' },
  },
  karin: {
    name: 'カリン', title: '火守りの薬師', rarity: 4, kind: 'tech', element: 'fire', role: 'priest',
    trio: { id: 'frostflame', name: '紅蓮の絆', spMult: 0.35, rallyMult: 1.6, regen: 0.02, regenFor: ['karin', 'nox'],
            desc: 'セレス・ノクスと共に編成されている場合、炎の秘薬に必要なゲージが35%になり、攻撃力アップが1.6倍に強まる。さらにカリンとノクスは毎秒最大HPの2%回復する' },
    cost: 8, hp: 746, atk: 95, def: 11, interval: 1.6, range: 2.8, redeploy: 20,
    profile: '火山のふもとで薬屋を営む薬師。調合した秘薬は、飲めば力が湧いてくる。',
    skill: { name: '炎の秘薬', type: 'rally', sp: 24, dur: 10, atkMult: 1.3, ratio: 0.2,
             desc: '10秒間、配置中の味方全員の攻撃力30%アップ。さらにHPを20%回復' },
    lines: { deploy: 'お薬の時間ですよ～？', skill: '特製の秘薬、みんなでどうぞ♪' },
  },
  shigure: {
    name: 'シグレ', title: '時雨の射手', rarity: 4, kind: 'tech', element: 'water', role: 'archer',
    unique: { name: '雨宿りの水衣', type: 'aoeHalf', mult: 0.5, party: true, short: 'ボス範囲攻撃半減', desc: '出撃メンバーにいると、ボスの範囲攻撃で受けるダメージが半分になる' },
    cost: 9, hp: 825, atk: 85, def: 20, interval: 1.0, range: 3.4, redeploy: 25,
    profile: '水をまとう弓を携えた流しの用心棒。雨の日にだけ、ふらりと現れる。放つ矢は、降りしきる時雨のように途切れない。',
    skill: { name: '時雨の水矢', type: 'barrier', sp: 26, dur: 8, mult: 2, reduce: 0.3,
             desc: '射程内の敵全員に攻撃力200%の連射。8秒間、配置中の味方全員の受けるダメージを30%軽減' },
    lines: { deploy: '……雨の匂いがするねぇ', skill: '水の帳の内は、安全さ' },
  },

  aster: {
    name: 'アステル', title: '天翼の盾騎士', rarity: 4, kind: 'tech', element: 'light', role: 'shield',
    unique: { name: '天翼の加護', type: 'lifeUp', add: 2, party: true, short: 'ライフ+2', desc: '出撃メンバーにいると、ステージのライフが+2される' },
    cost: 12, hp: 2795, atk: 89, def: 146, interval: 1.4, range: 1.3, block: 2, redeploy: 25,
    profile: '天空の神殿に仕える盾の騎士。肩の小さな蛇は相棒。大盾ごと敵に突っ込む無鉄砲さが玉に瑕。',
    skill: { name: '天盾突撃', type: 'shieldBash', sp: 24, radius: 1.6, stun: 2.5, dur: 8, defMult: 1.5,
             desc: '周囲の敵を2.5秒間気絶させ、8秒間ブロック数+2・防御1.5倍' },
    lines: { deploy: 'オレの盾は、絶対に割れない！', skill: 'どけどけーっ！ 天盾突撃！' },
  },

  minamo: {
    name: 'ミナモ', title: '蒼流の弓姫', rarity: 5, element: 'water', role: 'archer',
    cost: 15, hp: 1250, atk: 190, def: 35, interval: 1.0, range: 3.8, redeploy: 30,
    profile: '水の都の弓術を極めた姫。放つ矢は奔流となり、どれほど遠くの敵も逃さない。',
    skill: { name: '蒼流穿矢', type: 'snipe', sp: 30, mult: 10,
             desc: 'フィールド上で最もHPの多い敵（ボスを優先）に、射程に関係なく攻撃力1000%のダメージ' },
    lines: { deploy: '……狙いは、もう定めています', skill: '流れよ、蒼き一矢――蒼流穿矢！' },
  },

  // ---------- イベント入手キャラ（召喚には出ない） ----------
  // ★6 古代の英雄：召喚の儀には出ず、全ステージで落ちる「古代の英雄の欠片」で加入・限界突破する
  rin: {
    name: 'リン', title: '英雄王', rarity: 6, ancient: true, element: 'dark', role: 'sword',
    cost: 18, hp: 4150, atk: 307, def: 155, interval: 0.9, range: 1.6, block: 2, redeploy: 40,
    // 顕現ごとのステータス倍率（顕現0は★3より弱く、2で★4を超え、3で★5を超え、4で★5の約1.7倍）
    lbMult: [0.21, 0.4, 0.52, 0.8, 1],
    profile: '千年前、召喚士と共に七つの災厄を封じた英雄たちの王。漆黒の剣は、天も地も等しく断つ。',
    unique: { name: '王の剣圧', type: 'cleave', count: 4, radius: 1, soloMult: 0.5, leftoverMult: 0.25,
              desc: '王の剣圧で4つの斬撃が降り注ぐ' },
    skill: { name: '黒天・終焉斬', type: 'ancientStrike', sp: 30, multByLb: [3, 4, 5, 6, 7], healByLb: [0.2, 0.275, 0.35, 0.425, 0.5],
             desc: 'フィールド上の全ての敵に攻撃力300〜700%の闇ダメージを与え、味方全員のHPを20〜50%回復（本来の力を取り戻すほど強くなる）' },
    lines: { deploy: '……下がっていろ。ここから先は、王の戦場だ', skill: '天よ、地よ、ひれ伏せ――黒天・終焉斬' },
    revPower: { type: 'king', name: '王の剣圧', icon: '⚔', cost: 18, cd: 30, ratio: 0.35, desc: '英雄たち全員に最大HPの35%のダメージ' },
  },
  // ---------- 闇の配下「六柱」（★5・第二部のストーリーで加入。召喚には出ない／強さは召喚の★5と同程度） ----------
  leviath: {
    name: 'リヴァイア', title: '氷鱗の災厄', rarity: 5, dark: true, element: 'water', role: 'mage',
    cost: 16, hp: 1050, atk: 172, def: 25, interval: 1.9, range: 3.0, splash: 1.0, redeploy: 35,
    profile: '千年前、王に仕えた七柱のひとり。凍てつく湖の底で、主の帰還を待ち続けた。',
    unique: { name: '氷鱗の結界', type: 'frostSplash', splashMult: 1.5, chance: 0.25, freeze: 1.5,
              desc: '魔法の範囲が1.5倍になる。さらに当たった敵を25%の確率で1.5秒凍らせて動けなくする（ボスは3分の1）' },
    skill: { name: '絶海・氷鱗の檻', type: 'freeze', sp: 30, mult: 3, radius: 3.2, dur: 4,
             desc: '周囲の敵を4秒間凍らせ、攻撃力300%のダメージ' },
    lines: { deploy: '我が主の御前だ。……凍てつけ', skill: '深き海よ、檻となれ――絶海・氷鱗の檻' },
    revPower: { type: 'tide', name: '大海嘯', icon: '≋', cost: 14, cd: 25, dur: 7, mult: 0.5, desc: '7秒間、英雄たちの攻撃の速さが半分になる' },
  },
  ordra: {
    name: 'オルドラ', title: '原初の災厄', rarity: 5, dark: true, element: 'dark', role: 'shield',
    cost: 17, hp: 4300, atk: 135, def: 225, interval: 1.4, range: 1.3, block: 4, redeploy: 40,
    profile: '七柱を束ねる原初の災厄。王が約束した「永遠」を、千年のあいだ一度も疑わなかった。',
    unique: { name: '原初の糧', type: 'killHeal', ratio: 0.05, desc: '敵を倒すたびに、自分のHPを最大HPの5%回復する' },
    skill: { name: '原初の咆哮', type: 'rally', sp: 30, dur: 12, atkMult: 1.4, ratio: 0.3,
             desc: '12秒間、味方全員の攻撃力1.4倍。味方全員のHPを30%回復' },
    lines: { deploy: '我が主の道を阻むものは、すべて無に還す', skill: '聞け、原初の咆哮を――！' },
    revPower: { type: 'roar', name: '原初の咆哮', icon: '◆', cost: 16, cd: 30, dur: 4, desc: '4秒間、場の魔物すべてに攻撃が効かなくなる' },
  },
  argos: {
    name: 'アルゴス', title: '千眼の災厄', rarity: 5, dark: true, element: 'light', role: 'mage',
    cost: 16, hp: 1000, atk: 168, def: 22, interval: 1.9, range: 3.0, splash: 0.8, redeploy: 35,
    profile: '千の目で世界のすべてを見てきた災厄。王に仕える理由は、ただ「その行く末を見たい」から。',
    unique: { name: '千里の魔眼', type: 'fullRange', fullRange: true, desc: '通常攻撃の射程がフィールド全体になる' },
    skill: { name: '千の目の光線', type: 'argosBeam', sp: 32, mult: 1.4,
             desc: '射程に関係なく、フィールド上の敵すべてに攻撃力140%の光線を放つ' },
    lines: { deploy: 'さあ、王よ。今度はどんな結末を見せてくれる？', skill: '千の目よ、ひらけ――見えぬものなど、ない' },
    revPower: { type: 'gaze', name: '千眼の幻惑', icon: '◉', cost: 12, cd: 22, dur: 8, mult: 0.6, desc: '8秒間、英雄たちの射程が0.6倍になる' },
  },
  verumina: {
    name: 'ヴェルミナ', title: '腐蝕の災厄', rarity: 5, dark: true, element: 'dark', role: 'archer',
    cost: 15, hp: 1250, atk: 185, def: 35, interval: 1.0, range: 3.2, redeploy: 30,
    profile: 'ふれたものすべてを腐らせる災厄。王の「永遠」とは、腐り続けても終わらない世界のことだと信じている。',
    unique: { name: '腐蝕の矢', type: 'darkPoison', stacks: 2, sub: 'rot', desc: '攻撃するたびに敵に毒を2つためる' },
    skill: { name: '腐蝕の極み', type: 'rotMax', sp: 28, mult: 1.5,
             desc: '射程内の敵すべてに攻撃力150%のダメージを与え、毒を一気に最大（猛毒）までためる' },
    lines: { deploy: 'ふふ……みんな、ゆっくり腐っていけばいいのに', skill: '朽ちなさい。終わらないまま、ずっと' },
    revPower: { type: 'rot', name: '腐蝕の霧', icon: '☣', cost: 14, cd: 25, dur: 6, ratio: 0.03, desc: '6秒間、英雄たち全員が毒に侵される（毎秒最大HPの3%）' },
  },
  astrea: {
    name: 'アストレア', title: '天秤の災厄', rarity: 5, dark: true, element: 'light', role: 'priest',
    cost: 13, hp: 1150, atk: 160, def: 30, interval: 1.6, range: 3.0, redeploy: 30,
    profile: '目隠しをした裁きの災厄。王のそばにいるのは、王を裁くため。王が道を誤った時、天秤は傾く。',
    unique: { name: '天秤の眼差し', type: 'fullRange', fullRange: true, desc: '回復の射程がフィールド全体になる' },
    skill: { name: '天秤の裁き', type: 'scaleJudge', sp: 30, ratio: 0.35,
             desc: '味方全員のHPを最大HPの35%回復し、回復した量の合計と同じダメージを射程内の敵すべてに与える' },
    lines: { deploy: '……天秤は、まだ傾いていません', skill: '量りましょう。救いと、罰の重さを' },
    revPower: { type: 'scale', name: '天秤の傾き', icon: '⚖', cost: 15, cd: 28, ratio: 0.2, desc: '場の魔物すべてのHPを全回復し、英雄たち全員に最大HPの20%のダメージ' },
  },
  // ---------- 外伝で仲間になる神（★6・召喚には出ない。主ルートの第二部ステージでは敵なので使えない） ----------
  lumina_god: {
    name: 'ルミナ', title: '生命の循環の神', rarity: 6, gaiden: true, element: 'light', role: 'god',
    cost: 24, hp: 3000, atk: 200, def: 100, interval: 2.4, range: 3, redeploy: 40,
    profile: '生と死の循環をつかさどる神。千年前に王を封じ、記憶を失った王のそばに、小さな精霊として居続けた。',
    unique: { name: '神の雷鎚', type: 'godThunder', count: 4, soloMult: 0.5, leftoverMult: 0.25,
              desc: '通常攻撃が雷に変わり、フィールドのどこにいる敵でも、ランダムに4体まで打つ' },
    skill: { name: '神の使徒', type: 'apostles', sp: 30, count: 4, dur: 20, hpRatio: 0.6, atkRatio: 0.8,
             desc: '先頭の敵の前の道に「神の使徒」を4体召喚する。使徒は敵を足止めして戦い、20秒で消える' },
    lines: { deploy: 'わたしが、皆さんを守ります', skill: '来たれ、神の使徒たち――' },
  },
  // ---------- 時の魔女（★6・第三部のストーリーで仲間になる。召喚には出ない） ----------
  kurena: {
    name: 'クレア', title: '時の魔女', rarity: 6, storyChar: true, element: 'fire', role: 'mage',
    cost: 22, hp: 3500, atk: 330, def: 90, interval: 1.9, range: 3.0, redeploy: 35,
    profile: '召喚陣のいちばん深い場所で眠っていた、正体不明の魔女。すべての欠片が集まった時、気まぐれに目を覚ました。',
    skill: { name: '時の魔女', type: 'timeRewind', sp: 35, ratio: 0.4, back: 5, stop: 2,
             desc: '敵と味方の時を巻き戻す' },   // 効果：味方全員のHPを40%回復し、敵の位置を5秒前に戻して2秒間止める（5秒前にまだ出てきていなかった敵は、出現口に戻る）
    unique: { name: '紅玉の光線', type: 'beamShot', mult: 1.3, width: 0.8, every: 3, bigMult: 2, color: '#ff6a4a', fullRange: true,
              desc: '通常攻撃が、画面のどこにいる敵にも届くビームになる（直線上の敵すべてに攻撃力130%）。3回に1回は、太さとダメージが2倍の「紅玉の大光線」になる' },
    lines: { deploy: '……呼んだのは、あなた？ いいわ、少しだけ付き合ってあげる', skill: '時よ、巻き戻りなさい――' },
  },
  // ---------- 真の隠された英雄（★6・召喚の儀で時の欠片を100個集めると現れる。TD.SECRET_HERO） ----------
  eterna: {
    name: 'エテルナ', title: '永夜の女帝', rarity: 6, secret: true, element: 'water', role: 'shield',
    cost: 22, hp: 6000, atk: 180, def: 300, interval: 1.4, range: 1.3, block: 4, redeploy: 40,
    profile: '時が生まれるより前から、星の玉座に座り続けている女帝。時の欠片は、彼女の夢のかけら。退屈しのぎに、召喚士の呼び声に応えた。',
    unique: { name: '星辰の玉座', type: 'chainBlock', radius: 1.5,
              desc: '星の鎖で周囲にいる敵をブロックする' },
    skill: { name: '終わらない夜', type: 'starChain', sp: 30, mult: 3.5, bind: 4, bossBind: 2,
             desc: 'フィールドの敵すべてを星の鎖で4秒間縛り（ボスは2秒）、攻撃力350%のダメージを与える' },
    lines: { deploy: 'ひざまずかなくていいわ。……今は、あなたの夜だもの', skill: '星よ、縛りなさい。夜は、まだ終わらない' },
  },
  ciel: {
    name: 'シエル', title: '王城の星詠みメイド', rarity: 4, kind: 'tech', eventOnly: true, element: 'light', role: 'mage',
    cost: 13, hp: 902, atk: 132, def: 15, interval: 1.9, range: 2.8, splash: 0.9, redeploy: 30,
    unique: { name: '星詠みの光線', type: 'duoBeam', partner: 'chloe', every: 3, mult: 2.5, width: 0.6,
              desc: 'クロエと共に編成されている場合、通常攻撃3回に1回が、直線上の敵全員を貫くビーム（攻撃力250%）になる' },
    profile: '王城メイド隊の副メイド長。紫水晶の杖で星の魔法を操り、仕事も戦いも段取りが命。',
    skill: { name: '星屑の箒星', type: 'flash', sp: 26, radius: 1.8, stun: 2, mult: 3,
             desc: '周囲の敵を2秒間気絶させ、攻撃力300%のダメージ' },
    lines: { deploy: 'お掃除の時間です。……魔物の、ですが', skill: '星屑よ、塵ひとつ残さずに' },
  },
  chloe: {
    name: 'クロエ', title: '黒薔薇の護衛メイド', rarity: 4, kind: 'tech', eventOnly: true, element: 'dark', role: 'shield',
    cost: 13, hp: 2695, atk: 82, def: 150, interval: 1.4, range: 1.3, block: 2, redeploy: 25,
    unique: { name: 'お嬢様の盾', type: 'duoGuard', partner: 'ciel', blockAdd: 1, hp: 0.25, def: 0.25,
              desc: 'シエルと共に編成されている場合、ブロック数+1、最大HP・防御+25%' },
    profile: '王城メイド隊の護衛担当。黒薔薇の大盾で、主も仲間も守り抜く。',
    skill: { name: '黒薔薇の誓い', type: 'guard', sp: 28, dur: 10,
             desc: '10秒間、防御2倍・ブロック数+2。HPを50%回復' },
    lines: { deploy: 'ここから先は、通しません', skill: '黒薔薇に誓って――お守りします' },
  },

  // ---------- ★3（初心者の戦力・サポート） ----------
  lux: {
    name: 'ルクス', title: '聖光の見習い狙撃手', rarity: 3, element: 'light', role: 'archer',
    partyFx: { name: '聖光の照準', type: 'atk', add: 0.15, filter: { role: 'archer' }, desc: '弓兵の攻撃+15%' },
    cost: 8, hp: 616, atk: 66, def: 12, interval: 1.0, range: 3.4, redeploy: 20,
    profile: '敵の守りを崩す見習い狙撃手。硬い敵やボス戦で真価を発揮する。',
    skill: { name: '聖光の刻印', type: 'defDown', sp: 22, dur: 10, mult: 0.5,
             desc: '射程内の敵全員の防御を10秒間半減する' },
    lines: { deploy: '弱点、見つけてみせます', skill: '光よ、印を刻め！' },
  },
  pico: {
    name: 'ピコ', title: '見習い光術士', rarity: 3, element: 'light', role: 'mage',
    partyFx: { name: '光の導き', type: 'mana', add: 4, desc: 'バトル開始時のマナ+4' },
    cost: 10, hp: 594, atk: 82, def: 8, interval: 1.9, range: 2.6, splash: 0.8, redeploy: 20,
    skill: { name: '閃光弾', type: 'flash', sp: 22, radius: 1.6, stun: 2, mult: 2,
             desc: '周囲の敵を2秒間気絶させ、攻撃力200%のダメージ' },
    lines: { deploy: 'ぼ、ぼくだってやれます！', skill: 'まぶしいの、いっきまーす！' },
  },
  emil: {
    name: 'エミル', title: '王都の新米衛兵', rarity: 3, element: 'light', role: 'sword',
    partyFx: { name: '衛兵の鼓舞', type: 'atk', add: 0.1, desc: '味方全員の攻撃+10%' },
    cost: 9, hp: 1045, atk: 99, def: 40, interval: 0.9, range: 1.6, block: 1, redeploy: 20,
    passive: { name: '衛兵の誇り', type: 'pride', threshold: 0.5, mult: 1.3, desc: 'HPが半分以上の間、攻撃力+30%' },
    lines: { deploy: '衛兵エミル、ただいま参上！', skill: 'ここが踏ん張りどころ！' },
  },
  bold: {
    name: 'ボルド', title: '風車小屋の番人', rarity: 3, element: 'wind', role: 'shield',
    partyFx: { name: '風車の恵み', desc: '剣士・盾騎士・弓兵の最大HP+10%、攻撃+10%',
               effects: [{ type: 'hp', add: 0.1, filter: { role: ['sword', 'shield', 'archer'] } },
                         { type: 'atk', add: 0.1, filter: { role: ['sword', 'shield', 'archer'] } }] },
    cost: 11, hp: 1980, atk: 50, def: 100, interval: 1.4, range: 1.3, block: 2, redeploy: 25,
    skill: { name: '向かい風', type: 'gust', sp: 24, push: 1, dur: 8, defMult: 2,
             desc: '足止め中の敵を1マス押し戻し、8秒間防御2倍' },
    lines: { deploy: 'わしの風車は、壊させんぞ', skill: 'ふんっ、吹き飛べい！' },
  },
  soyo: {
    name: 'ソヨ', title: 'そよ風の歌い手', rarity: 3, element: 'wind', role: 'priest',
    cost: 9, hp: 572, atk: 72, def: 5, interval: 1.6, range: 2.8, redeploy: 20,
    unique: { name: '天使の加護', type: 'invuln', desc: '自身のHPが減らない（敵の攻撃・範囲攻撃・毒を受けない）' },
    profile: '風に歌を乗せる天使のような歌い手。どんな攻撃も、彼女を傷つけることはできない。',
    skill: { name: '追い風の歌', type: 'haste', sp: 24, dur: 8, mult: 1.4, ratio: 0.15,
             desc: '8秒間、配置中の味方全員の攻撃速度1.4倍。さらにHPを15%回復' },
    lines: { deploy: 'ラララ～♪ 風よ、みんなに届いて', skill: '追い風の歌、聴いてください！' },
  },
  hayate: {
    name: 'ハヤテ', title: '疾風の飛脚', rarity: 3, element: 'wind', role: 'sword',
    partyFx: { name: '疾風の運び屋', type: 'stones', add: 0.5, desc: 'クリア時にもらえる魔晶石+50%' },
    cost: 8, hp: 935, atk: 113, def: 30, interval: 0.9, range: 1.6, block: 1, redeploy: 20,
    passive: { name: '疾風二刀', type: 'multi', count: 2, desc: '攻撃が敵2体に当たる' },
    lines: { deploy: '速達だよ！ ……あれ、戦い？', skill: '足には自信があるんだ！' },
  },
  mint: {
    name: 'ミント', title: '森の見張り番', rarity: 3, element: 'wind', role: 'archer',
    partyFx: { name: '見張りの合図', type: 'enemySlow', add: 0.05, desc: '敵全体の移動速度-5%' },
    cost: 8, hp: 616, atk: 68, def: 10, interval: 1.0, range: 3.3, redeploy: 20,
    passive: { name: '見張り', type: 'slowAura', mult: 0.85, desc: '射程内の敵の移動速度を常に15%下げる' },
    lines: { deploy: '見張りなら任せて', skill: 'まとめて足止めっ！' },
  },
  kagerou: {
    name: 'カゲロウ', title: '夜回りの忍び', rarity: 3, element: 'dark', role: 'sword',
    unique: { name: '忍びの毒', type: 'darkPoison', stacks: 1, sub: 'duration', mult: 1.5, desc: '攻撃するたびに敵に毒を1つためる。さらに味方がためた毒の効果時間+50%' },
    cost: 9, hp: 968, atk: 117, def: 30, interval: 0.9, range: 1.6, block: 1, redeploy: 20,
    passive: { name: '隠れ身', type: 'stealth', desc: '遠距離攻撃やボスの範囲攻撃の標的にならない' },
    lines: { deploy: '……御意', skill: '影より出でて、影に消ゆ' },
  },
  glen: {
    name: 'グレン', title: '墓守の大男', rarity: 3, element: 'dark', role: 'shield',
    unique: { name: '墓守の呪毒', type: 'darkPoison', stacks: 1, sub: 'spread', range: 1.5, desc: '攻撃するたびに敵に毒を1つためる。さらに毒が伝染する範囲が1.5マスに広がる' },
    cost: 12, hp: 2200, atk: 46, def: 105, interval: 1.4, range: 1.3, block: 2, redeploy: 25,
    passive: { name: '巨躯', type: 'block', add: 1, desc: 'ブロック数+1（2→3）' },
    lines: { deploy: '……眠りを妨げる者は、通さん', skill: 'ぬうぅん！' },
  },
  luna: {
    name: 'ルナ', title: '月影の狩人', rarity: 3, element: 'dark', role: 'archer',
    unique: { name: '月下の呪毒', type: 'darkPoison', stacks: 1, sub: 'slow', mult: 0.8, desc: '攻撃するたびに敵に毒を1つためる。さらに毒状態の敵の移動速度-20%' },
    cost: 9, hp: 638, atk: 73, def: 12, interval: 1.0, range: 3.2, redeploy: 20,
    skill: { name: '月下の千矢', type: 'poisonVolley', sp: 26, base: 1.5, perStack: 0.35, addStacks: 1,
             desc: 'フィールド上の毒状態の敵全員に矢を放つ。攻撃力150%＋毒1つにつき35%のダメージ（猛毒なら500%）を与え、さらに毒を1つためる' },
    lines: { deploy: '月が綺麗な夜ね', skill: '月の光は、外れない' },
  },
  viola: {
    name: 'ヴィオラ', title: '見習い呪術師', rarity: 3, element: 'dark', role: 'mage',
    unique: { name: '蝕みの呪い', type: 'darkPoison', stacks: 1, sub: 'hunter', mult: 2, desc: '攻撃するたびに敵に毒を1つためる（範囲攻撃なら当たった全員）。さらに毒状態の敵に与えるダメージが2倍になる' },
    cost: 11, hp: 616, atk: 84, def: 8, interval: 1.9, range: 2.6, splash: 0.8, redeploy: 25,
    skill: { name: '呪いの霧', type: 'explosion', sp: 25, mult: 3.5, radius: 1.5,
             poison: 3, desc: '射程内の敵を中心に呪いの霧。攻撃力350%の範囲ダメージを与え、当たった敵に毒を3つためる' },
    lines: { deploy: 'うふふ、呪っちゃおっかな～', skill: 'のろのろ～、のろわれろ～！' },
  },
  shion: {
    name: 'シオン', title: '港町の水術士', rarity: 3, element: 'water', role: 'mage',
    partyFx: { name: '潮の魔力', type: 'atk', add: 0.15, filter: { role: 'mage' }, desc: '魔導士の攻撃+15%' },
    cost: 10, hp: 638, atk: 86, def: 10, interval: 1.9, range: 2.6, splash: 0.8, redeploy: 20,
    skill: { name: '水牢', type: 'freeze', sp: 26, mult: 1.5, radius: 1.6, dur: 2,
             desc: '周囲の敵を2秒間凍結し、攻撃力150%のダメージ' },
    lines: { deploy: '潮の流れは、読めてます', skill: '閉じ込めろ、水牢！' },
  },
  garo: {
    name: 'ガロ', title: '酒場の用心棒', rarity: 3, element: 'fire', role: 'sword',
    partyFx: { name: '用心棒の喝', type: 'atk', add: 0.15, filter: { role: 'sword' }, desc: '剣士の攻撃+15%' },
    cost: 10, hp: 1100, atk: 97, def: 40, interval: 0.9, range: 1.6, block: 1, redeploy: 20,
    passive: { name: '酔拳', type: 'evade', chance: 0.2, desc: '敵の攻撃を20%の確率でかわす' },
    lines: { deploy: 'ひっく……喧嘩なら買うぜ', skill: '燃えてきたぁ！' },
  },
};

// ---------- 育成 ----------
TD.GROWTH = {
  baseMaxLv: 20,      // 初期レベル上限
  lvPerLB: 10,        // 限界突破1回ごとのレベル上限アップ
  maxLB: 4,           // 限界突破の最大回数
  statPerLv: 0.02,    // 1レベルごとのHP/攻撃/防御の上昇率
  statPerLvByRarity: { 5: 0.025, 6: 0.025 },  // ★5は育てるほど大きく伸びる
  statPerLB: 0.05,    // 限界突破1回ごとの上昇率
  expCost: lv => 40 + lv * 15,                  // Lv → Lv+1 に必要な経験の書
  dupStones: { 3: 5, 4: 20, 5: 60 },            // 限界突破上限を超えた重複の変換量
};
TD.maxLv = lb => TD.GROWTH.baseMaxLv + TD.GROWTH.lvPerLB * lb;
// 育成状態を反映したキャラ定義を返す
TD.charStats = function (id, prog) {
  const d = TD.CHARS[id], p = prog || { lv: 1, lb: 0 }, G = TD.GROWTH;
  const perLv = (G.statPerLvByRarity && G.statPerLvByRarity[d.rarity]) || G.statPerLv;
  const m = d.lbMult ? (1 + (p.lv - 1) * perLv) * d.lbMult[Math.min(p.lb, d.lbMult.length - 1)]   // 古代の英雄：限界突破で大きく伸びる
    : 1 + (p.lv - 1) * perLv + p.lb * G.statPerLB;
  return Object.assign({}, d, { hp: Math.round(d.hp * m), atk: Math.round(d.atk * m), def: Math.round(d.def * m), lv: p.lv, lb: p.lb });
};

// ---------- 召喚 ----------
TD.GACHA = {
  single: 30,          // 魔晶石
  ten: 300,
  rates: { 5: 0.03, 4: 0.17, 3: 0.80 },   // 英雄の欠片の呼び寄せやすさ（欠片が尽きた★は除いて分け直す）
  starterGift: 900,    // はじめての召喚士への贈り物
  banners: [
    {
      id: 'standard', name: '英雄召喚の儀', pickup: [], desc: '大陸に散った英雄たちの魂の欠片を、召喚陣に呼び寄せる。', element: 'light',
    },
  ],
};
// ステージ報酬の経験の書（勝利時）
TD.stageExp = st => st.exp || Math.round(30 * (1 + (st.recLv || 1) / 14)) * 10;   // 推奨レベルが高いほど多い（敵の強さとは別に決める）
// 戦闘に出たキャラ（一度でも配置したキャラ）は、経験の書とは別に、それぞれ直接経験値を得る（ステージの経験の書の半分。負けた時は経験の書と同じく2割）
TD.BATTLE_EXP_RATIO = 0.5;

// speed はタイル/秒
TD.ENEMIES = {
  slime:      { name: 'スライム', element: 'water', hp: 260,  atk: 45,  def: 0,   speed: 0.55, interval: 1.5, size: 11, shape: 'slime' },
  goblin:     { name: 'ゴブリン', element: 'dark',  hp: 420,  atk: 75,  def: 20,  speed: 0.6,  interval: 1.3, size: 12, shape: 'goblin' },
  wolf:       { name: '魔狼',     element: 'wind',  hp: 300,  atk: 55,  def: 5,   speed: 1.15, interval: 1.0, size: 11, shape: 'wolf' },
  salamander: { name: '火蜥蜴',   element: 'fire',  hp: 520,  atk: 95,  def: 15,  speed: 0.5,  interval: 1.6, size: 13, shape: 'lizard' },
  skeleton:   { name: '骸骨騎士', element: 'dark',  hp: 1200, atk: 140, def: 90,  speed: 0.4,  interval: 1.8, size: 14, shape: 'skeleton' },
  boss:       { name: '災厄の先触れ ヴァルグ', element: 'dark', hp: 6500, atk: 200, def: 100, speed: 0.28, interval: 2.0, size: 22, shape: 'boss', life: 5, boss: true,
                aoe: { every: 12, radius: 1.4, mult: 0.25, warn: 2.0, below: 0.5 } },
  // 遠距離攻撃をする敵：歩きながら射程内のキャラ（剣・盾以外も）を撃つ
  goblinArcher: { name: 'ゴブリン弓兵', element: 'wind', hp: 300, atk: 55, def: 5, speed: 0.55, interval: 2.0, size: 11, shape: 'goblin', ranged: 2.4 },
  darkMage:     { name: '闇の魔導兵', element: 'dark', hp: 420, atk: 80, def: 10, speed: 0.45, interval: 2.6, size: 12, shape: 'mage', ranged: 2.6 },
  // ---------- 第2章 ----------
  // ---------- 第3章 ----------
  snowWolf:    { name: '雪狼',       element: 'wind',  hp: 380,  atk: 70,  def: 10,  speed: 1.2,  interval: 1.0, size: 12, shape: 'wolf' },
  yeti:        { name: '雪男',       element: 'water', hp: 1600, atk: 160, def: 80,  speed: 0.38, interval: 1.8, size: 16, shape: 'golem' },
  wraith:      { name: '氷霊',       element: 'dark',  hp: 360,  atk: 55,  def: 0,   speed: 0.8,  interval: 1.5, size: 11, shape: 'ghost', flying: true, ranged: 1.5 },
  frostArcher: { name: '氷結の射手', element: 'water', hp: 420,  atk: 70,  def: 15,  speed: 0.5,  interval: 2.0, size: 12, shape: 'goblin', ranged: 2.6 },
  glacies:     { name: '凍嵐の災厄 グラキエス', element: 'wind', hp: 3800, atk: 170, def: 110, speed: 0.27, interval: 2.0, size: 22, shape: 'boss', life: 5, boss: true,
                 aoe: { every: 11, radius: 1.5, mult: 0.25, warn: 2.0, below: 0.7 } },
  // 毒沼のスライム：攻撃した味方を毒にする（毎秒最大HPの2%、6秒）
  bogSlime: { name: '毒沼のスライム', element: 'dark', hp: 420, atk: 50, def: 5, speed: 0.55, interval: 1.4, size: 12, shape: 'slime', poisonOnHit: { ratio: 0.02, dur: 6 } },
  // 飛行する敵：剣・盾で足止めできず、近くのキャラを攻撃しながら飛んでいく
  harpy:    { name: 'ハーピー',     element: 'wind',  hp: 280,  atk: 45,  def: 5,   speed: 0.85, interval: 1.5, size: 11, shape: 'harpy', flying: true, ranged: 1.4 },
  merman:   { name: '半魚人',       element: 'water', hp: 650,  atk: 85,  def: 30,  speed: 0.55, interval: 1.4, size: 13, shape: 'fish' },
  iceGolem: { name: '氷のゴーレム', element: 'water', hp: 2000, atk: 150, def: 130, speed: 0.33, interval: 2.0, size: 16, shape: 'golem' },
  tideMage: { name: '潮の魔導士',   element: 'water', hp: 450,  atk: 85,  def: 10,  speed: 0.45, interval: 2.6, size: 12, shape: 'mage', ranged: 2.6 },
  leviath:  { name: '氷鱗の災厄 リヴァイア', element: 'water', hp: 4300, atk: 180, def: 110, speed: 0.27, interval: 2.0, size: 22, shape: 'boss', life: 5, boss: true,
              aoe: { every: 12, radius: 1.5, mult: 0.25, warn: 2.0, below: 0.7 } },
  // ---------- 第二部 第1章（災厄の残響：黒い靄をまとい半ば透けた姿。倒すと魂が光となって還る） ----------
  echoWolf:   { name: '残響の魔狼',   element: 'dark', hp: 420,  atk: 80,  def: 15,  speed: 1.2,  interval: 1.0, size: 12, shape: 'wolf', echo: true },
  echoGoblin: { name: '残響の小鬼',   element: 'dark', hp: 600,  atk: 95,  def: 30,  speed: 0.7,  interval: 1.2, size: 12, shape: 'goblin', echo: true },
  echoKnight: { name: '残響の骸騎士', element: 'dark', hp: 1800, atk: 170, def: 120, speed: 0.4,  interval: 1.8, size: 14, shape: 'skeleton', echo: true },
  echoMage:   { name: '残響の魔導兵', element: 'dark', hp: 620,  atk: 105, def: 20,  speed: 0.45, interval: 2.5, size: 12, shape: 'mage', ranged: 2.6, echo: true },
  echoShade:  { name: '残響の亡霊',   element: 'dark', hp: 560,  atk: 75,  def: 10,  speed: 0.95, interval: 1.5, size: 11, shape: 'ghost', flying: true, ranged: 1.5, echo: true },
  // ガーゴイル：空を飛び、道を外れてゆっくり拠点へまっすぐ向かう。硬い
  gargoyle:   { name: 'ガーゴイル', element: 'dark', hp: 1500, atk: 110, def: 90, speed: 0.3, interval: 1.8, size: 13, shape: 'gargoyle', flying: true, offPath: true, ranged: 1.3 },
  // 毒を持つ敵：遠くから毒の魔弾を撃ち、当たった味方を毒にする（毎秒最大HPの2%・6秒）
  echoPlague: { name: '残響の毒術師', element: 'dark', hp: 640, atk: 90, def: 20, speed: 0.45, interval: 2.4, size: 12, shape: 'mage', ranged: 2.8, echo: true, poisonOnHit: { ratio: 0.02, dur: 6 } },
  // 結界の守護像：結界石が持ち主の帰還を拒んで目覚めた光の巨像。一定時間ごとに光の障壁で攻撃が効かなくなる
  // 第二部 第3章：ルミナの呼ぶ光の軍勢と、王都騎士団
  lightApostle:  { name: '光の使徒',     element: 'light', hp: 1400, atk: 150, def: 90,  speed: 0.5,  interval: 1.6, size: 13, shape: 'angel' },
  lightSeraph:   { name: '光の熾天使',   element: 'light', hp: 900,  atk: 110, def: 30,  speed: 0.7,  interval: 2.0, size: 13, shape: 'angel', flying: true, ranged: 2.4 },
  archApostle:   { name: '光の大使徒',   element: 'light', hp: 7000, atk: 230, def: 140, speed: 0.26, interval: 1.8, size: 21, shape: 'angel', life: 5, boss: true,
                   healer: { every: 2.5, radius: 3.0, ratio: 0.08, keep: 0.05 }, aoe: { every: 11, radius: 1.5, mult: 0.3, warn: 2.0 } },
  royalKnight:   { name: '王都騎士',     element: 'light', hp: 2000, atk: 180, def: 150, speed: 0.38, interval: 1.7, size: 14, shape: 'knight', smart: true },
  royalArcher:   { name: '王都弓兵',     element: 'light', hp: 800,  atk: 120, def: 40,  speed: 0.45, interval: 2.0, size: 12, shape: 'knight', ranged: 2.8, smart: true },
  knightCaptain: { name: '王都騎士団長', element: 'light', hp: 9000, atk: 300, def: 200, speed: 0.25, interval: 1.8, size: 22, shape: 'knight', life: 5, boss: true, smart: true,
                   aoe: { every: 9, radius: 1.6, mult: 0.35, warn: 1.8 } },
  // ステージの多様化で加えた敵
  splitSlime: { name: '分裂スライム', element: 'water', hp: 900, atk: 70, def: 10, speed: 0.5, interval: 1.5, size: 15, shape: 'slime', split: { e: 'miniSlime', n: 2 } },
  miniSlime:  { name: 'ちびスライム', element: 'water', hp: 280, atk: 40, def: 0, speed: 0.75, interval: 1.2, size: 9, shape: 'slime' },
  lavaWorm:   { name: '溶岩ワーム', element: 'fire', hp: 1100, atk: 120, def: 60, speed: 0.55, interval: 1.6, size: 13, shape: 'lizard', burrow: { at: 0.25, out: 0.65, time: 3.5 } },
  shieldBearer: { name: '大盾の骸兵', element: 'dark', hp: 1500, atk: 120, def: 60, speed: 0.4, interval: 1.8, size: 14, shape: 'skeleton', frontGuard: 0.6 },   // 剣士・盾騎士の攻撃を60%減らす（イベント用）
  barrierGuardian: { name: '結界の守護像', element: 'light', hp: 9000, atk: 240, def: 160, speed: 0.24, interval: 2.0, size: 24, shape: 'golem', life: 5, boss: true,
                     aoe: { every: 10, radius: 1.6, mult: 0.3, warn: 2.0 }, barrier: { first: 8, every: 12, dur: 3 } },
  vargEcho:    { name: '災厄の残響 ヴァルグ', element: 'dark', hp: 6000, atk: 220, def: 100, speed: 0.45, interval: 1.6, size: 22, shape: 'boss', life: 5, boss: true, echo: true, soul: true },
  glaciesEcho: { name: '凍嵐の残響 グラキエス', element: 'wind', hp: 5200, atk: 190, def: 110, speed: 0.28, interval: 2.0, size: 22, shape: 'boss', life: 5, boss: true, echo: true, soul: true,
                 aoe: { every: 11, radius: 1.5, mult: 0.25, warn: 2.0 }, blizzard: { first: 6, every: 14, dur: 6, mult: 0.7 } },
  ignisEcho:   { name: '灼炎の残響 イグニス', element: 'fire', hp: 5600, atk: 230, def: 130, speed: 0.27, interval: 2.0, size: 22, shape: 'boss', life: 5, boss: true, echo: true, soul: true,
                 aoe: { every: 10, radius: 1.6, mult: 0.3, warn: 2.0 }, burnOnDeath: 10 },
  // ---------- ビームを撃つ敵（第3章以降） ----------
  // beam: first 最初の発射までの秒数 / every 間隔 / charge 溜め秒数（その場に留まる）/ range 狙える距離（マス）
  //       width ビームの幅（マス）/ mult 攻撃力の倍率 / dur ビームの見た目が残る秒数
  frostEye: { name: '氷晶の魔眼', element: 'water', hp: 900,  atk: 95,  def: 40, speed: 0.4, interval: 2.0, size: 13, shape: 'eye',
              beam: { first: 4, every: 9, charge: 3, range: 6, width: 0.6, mult: 2.2, dur: 2 } },
  flameEye: { name: '灼熱の魔眼', element: 'fire',  hp: 1100, atk: 110, def: 50, speed: 0.4, interval: 2.0, size: 13, shape: 'eye',
              beam: { first: 4, every: 9, charge: 3, range: 6, width: 0.6, mult: 2.3, dur: 2 } },
  abyssEye: { name: '深淵の魔眼', element: 'dark',  hp: 1300, atk: 125, def: 60, speed: 0.4, interval: 2.0, size: 13, shape: 'eye',
              beam: { first: 4, every: 8, charge: 3, range: 6.5, width: 0.6, mult: 2.4, dur: 2 } },
  // ---------- 第4章（紅蓮の火山） ----------
  fireImp:   { name: '炎の小鬼',     element: 'fire', hp: 560,  atk: 90,  def: 25,  speed: 0.75, interval: 1.2, size: 12, shape: 'goblin' },
  fireMage:  { name: '炎の魔導兵',   element: 'fire', hp: 560,  atk: 100, def: 15,  speed: 0.45, interval: 2.5, size: 12, shape: 'mage', ranged: 2.6 },
  fireDrake: { name: '火竜の子',     element: 'fire', hp: 520,  atk: 75,  def: 15,  speed: 0.8,  interval: 1.5, size: 12, shape: 'harpy', flying: true, ranged: 1.6 },
  lavaGolem: { name: '溶岩ゴーレム', element: 'fire', hp: 2800, atk: 175, def: 150, speed: 0.3,  interval: 2.0, size: 16, shape: 'golem' },
  ignis:     { name: '灼炎の災厄 イグニス', element: 'fire', hp: 3900, atk: 210, def: 130, speed: 0.27, interval: 2.0, size: 22, shape: 'boss', life: 5, boss: true,
               aoe: { every: 10, radius: 1.6, mult: 0.3, warn: 2.0, below: 0.8 } },
  // ---------- 第5章（終章・深淵） ----------
  // 回復役：仲間を回復し、前線の後ろに控える。キャラの射程に入ると下がる
  abyssPriest: { name: '深淵の祈祷師', element: 'dark', hp: 950,  atk: 45,  def: 30,  speed: 0.5,  interval: 2.0, size: 12, shape: 'mage',
                 healer: { every: 2.2, radius: 2.8, ratio: 0.12, keep: 0.12 } },
  abyssKnight: { name: '深淵の騎士',   element: 'dark', hp: 2000, atk: 180, def: 130, speed: 0.4, interval: 1.8, size: 15, shape: 'skeleton' },
  abyssHound:  { name: '冥府の猟犬',   element: 'dark', hp: 700,  atk: 105, def: 25,  speed: 1.15, interval: 1.0, size: 12, shape: 'wolf' },
  shade:       { name: '虚ろな影',     element: 'dark', hp: 560,  atk: 75,  def: 10,  speed: 0.95, interval: 1.5, size: 11, shape: 'ghost', flying: true, ranged: 1.5 },
  // ラスボス：とても硬く、ゆっくり進む。拠点に届いたら即敗北（life 99）。力を溜めて周囲のキャラを即死させる（HP半分以下で溜めが早く・範囲が広くなる）
  ordra: { name: '原初の災厄 オルドラ', element: 'dark', hp: 27000, atk: 420, def: 200, speed: 0.12, interval: 2.2, size: 26, shape: 'boss', life: 99, boss: true,
           aoe: { every: 9, radius: 1.4, mult: 0.35, warn: 1.8 },
           doom: { first: 12, every: 18, every2: 13, charge: 4, radius: 2.2, radius2: 2.8, phase2: 0.5 } },
};

// マップ記号: . 草地(遠距離職) / # 道(近接職) / S 出現地点 / G 結界(防衛地点) / x 岩・木(配置不可)
TD.STAGES = [
  {
    id: '1-1', chapter: '第1章 結界のほころび', name: '始まりの街道',
    brief: '王都へ続く街道に魔物が現れました！まずは剣士を道に、弓兵や魔導士を草地に配置してみましょう。',
    lives: 10, mana: 12, hpScale: 1, reward: 50, recLv: 1,
    map: [
      'x...S....',
      '....#..x.',
      '....#....',
      '.####....',
      '.#.......',
      '.#....x..',
      '.#####...',
      '.....#...',
      'x....#...',
      '..####...',
      '..#....x.',
      '..#......',
      '..G......',
    ],
    waves: [
      { t: 3, e: 'slime', n: 4, gap: 2.5 },
      { t: 16, e: 'goblin', n: 3, gap: 3 },
      { t: 28, e: 'slime', n: 6, gap: 1.4 },
      { t: 40, e: 'goblin', n: 4, gap: 2 },
      { t: 44, e: 'slime', n: 4, gap: 2 },
    ],
  },
  {
    id: '1-2', chapter: '第1章 結界のほころび', name: '魔狼の森',
    brief: '森を素早い魔狼が駆け抜けてきます。風属性の魔狼には火属性が有利ですよ！',
    lives: 10, mana: 12, hpScale: 1.35, reward: 50, recLv: 1,
    map: [
      'S........',
      '#..x.....',
      '#..xx....',
      '######...',
      '.....#..x',
      '.x...#...',
      '..####...',
      '..#....x.',
      '..#####..',
      'x.....#..',
      '.x....#..',
      '......#..',
      '......G..',
    ],
    waves: [
      { t: 3, e: 'wolf', n: 4, gap: 2 },
      { t: 15, e: 'goblin', n: 3, gap: 2.5 },
      { t: 24, e: 'wolf', n: 6, gap: 1.2 },
      { t: 36, e: 'salamander', n: 2, gap: 4 },
      { t: 42, e: 'wolf', n: 8, gap: 1 },
      { t: 55, e: 'goblin', n: 4, gap: 1.5 },
    ],
  },
  {
    id: '1-3', chapter: '第1章 結界のほころび', name: '二つの門',
    brief: '敵が左右の門から同時に攻めてきます。合流地点を固めるのが勝利の鍵です！ 弓を持ったゴブリンは遠くから後衛を狙ってくるので、回復役を連れていきましょう。',
    lives: 10, mana: 14, hpScale: 1.7, reward: 50, recLv: 3,
    map: [
      'S.......S',
      '#...x...#',
      '###...###',
      '..#...#..',
      '..#####..',
      '....#....',
      '.x..#....',
      '....#..x.',
      '..###....',
      '..#......',
      '..####...',
      'x....#...',
      '.....G...',
    ],
    waves: [
      { t: 3, e: 'slime', n: 4, gap: 2, s: 0 },
      { t: 4, e: 'goblin', n: 3, gap: 2.5, s: 1 },
      { t: 18, e: 'salamander', n: 3, gap: 3, s: 0 },
      { t: 20, e: 'wolf', n: 5, gap: 1.2, s: 1 },
      { t: 28, e: 'goblinArcher', n: 3, gap: 3, s: 1 },
      { t: 35, e: 'skeleton', n: 2, gap: 5, s: 0 },
      { t: 38, e: 'goblin', n: 5, gap: 1.5, s: 1 },
      { t: 52, e: 'wolf', n: 6, gap: 1, s: 0 },
      { t: 54, e: 'salamander', n: 3, gap: 2, s: 1 },
    ],
  },
  {
    id: '1-4', chapter: '第1章 結界のほころび', name: '城門前の攻防',
    brief: '夜明け前、魔物の先遣隊が城門に迫っています。遠くから撃ってくる弓兵や魔導兵には、回復役と盾役で備えましょう！',
    lives: 10, mana: 14, hpScale: 1.8, reward: 50, recLv: 5,
    map: [
      '....S....',
      '....#....',
      '.x..#..x.',
      '.####....',
      '.#.......',
      '.#..####.',
      '.#..#..#.',
      '.####..#.',
      '.......#.',
      '.x.....#.',
      '..######.',
      '..#....x.',
      '..G......',
    ],
    waves: [
      { t: 3, e: 'goblin', n: 4, gap: 2.2 },
      { t: 13, e: 'goblinArcher', n: 2, gap: 3 },
      { t: 22, e: 'wolf', n: 6, gap: 1.2 },
      { t: 33, e: 'salamander', n: 3, gap: 2.5 },
      { t: 40, e: 'goblinArcher', n: 2, gap: 2.5 },
      { t: 48, e: 'skeleton', n: 2, gap: 4 },
      { t: 55, e: 'darkMage', n: 1, gap: 0 },
      { t: 58, e: 'goblin', n: 5, gap: 1.5 },
    ],
  },
  {
    id: '1-5', chapter: '第1章 結界のほころび', name: '王都城門・決戦',
    brief: '七つの災厄の先触れ、ヴァルグが現れました！光属性の攻撃が有効です。HPが半分を切ると、赤い円の範囲をまとめて攻撃してきます。円が出たら撤退でかわすのも手ですよ！',
    lives: 10, mana: 16, hpScale: 1.9, reward: 80, recLv: 8,
    map: [
      '..S...S..',
      '..#...#..',
      'x.#...#..',
      '..#####..',
      '....#...x',
      '.####....',
      '.#.......',
      '.#..####.',
      '.####..#.',
      '.x.....#.',
      '..######.',
      '..#....x.',
      '..G......',
    ],
    waves: [
      { t: 3, e: 'goblin', n: 4, gap: 2, s: 0 },
      { t: 5, e: 'slime', n: 4, gap: 2, s: 1 },
      { t: 20, e: 'skeleton', n: 2, gap: 4, s: 1 },
      { t: 22, e: 'wolf', n: 6, gap: 1, s: 0 },
      { t: 30, e: 'goblinArcher', n: 2, gap: 3, s: 1 },
      { t: 38, e: 'salamander', n: 4, gap: 2, s: 0 },
      { t: 40, e: 'skeleton', n: 2, gap: 4, s: 1 },
      { t: 58, e: 'boss', n: 1, gap: 0, s: 0 },
      { t: 62, e: 'goblin', n: 6, gap: 2, s: 1 },
      { t: 70, e: 'wolf', n: 6, gap: 1.5, s: 0 },
    ],
  },
  // ===================== 第2章 =====================
  // マップ記号 ~ は水辺（配置不可）
  {
    id: '2-1', chapter: '第2章 蒼の結界石', name: '湖畔の街道',
    brief: '湖の都アクアリアへ続く街道です。水属性の半魚人には風属性が有利ですよ！',
    lives: 10, mana: 14, hpScale: 1.9, reward: 50, recLv: 10,
    map: [
      'S........',
      '#..~~~...',
      '#..~~~...',
      '####.....',
      '...#.....',
      '.x.####..',
      '......#..',
      '~~....#..',
      '~~.####..',
      '...#.....',
      '...####..',
      '..x...#..',
      '......G..',
    ],
    waves: [
      { t: 3, e: 'slime', n: 5, gap: 1.8 },
      { t: 14, e: 'merman', n: 3, gap: 3 },
      { t: 26, e: 'wolf', n: 6, gap: 1.2 },
      { t: 32, e: 'bogSlime', n: 3, gap: 2 },
      { t: 38, e: 'merman', n: 4, gap: 2.2 },
      { t: 50, e: 'goblinArcher', n: 2, gap: 3 },
      { t: 56, e: 'slime', n: 6, gap: 1.2 },
    ],
  },
  {
    id: '2-2', chapter: '第2章 蒼の結界石', name: 'ハーピーの崖',
    brief: '空を飛ぶハーピーは、剣士や盾騎士では足止めできません！弓兵や魔導士で撃ち落としましょう。',
    lives: 10, mana: 14, hpScale: 2.0, reward: 50, recLv: 12,
    map: [
      '....S....',
      '....#..~~',
      '.####..~~',
      '.#.......',
      '.#.x.....',
      '.######..',
      '......#..',
      '.x....#..',
      '..#####..',
      '..#....~~',
      '..#.x..~~',
      '..###....',
      '....G....',
    ],
    waves: [
      { t: 3, e: 'harpy', n: 3, gap: 2.5 },
      { t: 12, e: 'merman', n: 3, gap: 2.5 },
      { t: 24, e: 'harpy', n: 5, gap: 1.6 },
      { t: 36, e: 'goblin', n: 5, gap: 1.5 },
      { t: 46, e: 'tideMage', n: 2, gap: 3 },
      { t: 54, e: 'harpy', n: 6, gap: 1.2 },
    ],
  },
  {
    id: '2-3', chapter: '第2章 蒼の結界石', name: '氷結の洞穴',
    brief: '左右から来た敵が中央で一つに合流し、また二つに分かれて左右の拠点へ向かいます。合流するところが守りの要です。硬い氷のゴーレムには、防御を下げるスキルが効果的です。',
    lives: 10, mana: 15, hpScale: 2.1, reward: 50, recLv: 14,
    map: ['.S.....S.', '.#..x..#.', '.#.....#.', '.#######.', '....#....', '..x.#.x..', '.#######.', '.#.....#.', '.#.~~~.#.', '.#.~~~.#.', '.#..x..#.', '.#.....#.', '.G.....G.'],
    waves: [
      { t: 3, e: 'merman', n: 3, gap: 2.5, s: 0 },
      { t: 4, e: 'slime', n: 4, gap: 2, s: 1 },
      { t: 18, e: 'iceGolem', n: 1, gap: 0, s: 0 },
      { t: 22, e: 'harpy', n: 4, gap: 1.6, s: 1 },
      { t: 34, e: 'merman', n: 4, gap: 2, s: 1 },
      { t: 42, e: 'iceGolem', n: 1, gap: 0, s: 1 },
      { t: 48, e: 'tideMage', n: 2, gap: 3, s: 0 },
      { t: 56, e: 'wolf', n: 6, gap: 1, s: 0 },
    ],
  },
  {
    id: '2-4', chapter: '第2章 蒼の結界石', name: '水底の回廊',
    brief: '神殿へ続く長い回廊です。新しい敵「分裂スライム」は、倒すと小さなスライム2体に分かれます。範囲攻撃でまとめて倒しましょう。',
    lives: 10, mana: 15, hpScale: 2.2, reward: 50, recLv: 16,
    map: [
      '...S.....',
      '...#..~~.',
      '.###..~~.',
      '.#.......',
      '.#.#####.',
      '.#.#...#.',
      '.###.x.#.',
      '.......#.',
      '.x######.',
      '..#......',
      '..#.~~~..',
      '..####...',
      '.....G...',
    ],
    waves: [
      { t: 18, e: 'splitSlime', n: 3, gap: 2 },
      { t: 48, e: 'splitSlime', n: 4, gap: 1.6 },
      { t: 3, e: 'merman', n: 4, gap: 2 },
      { t: 13, e: 'harpy', n: 4, gap: 1.5 },
      { t: 22, e: 'tideMage', n: 2, gap: 3 },
      { t: 28, e: 'iceGolem', n: 1, gap: 0 },
      { t: 34, e: 'merman', n: 5, gap: 1.6 },
      { t: 40, e: 'bogSlime', n: 4, gap: 1.5 },
      { t: 44, e: 'harpy', n: 6, gap: 1.2 },
      { t: 54, e: 'iceGolem', n: 1, gap: 0 },
      { t: 58, e: 'goblinArcher', n: 3, gap: 2 },
      { t: 64, e: 'merman', n: 5, gap: 1.4 },
    ],
  },
  {
    id: '2-5', chapter: '第2章 蒼の結界石', name: '蒼の神殿',
    brief: '七つの災厄の一柱、リヴァイアが結界石を狙っています！水属性のリヴァイアには風属性が有効です。HPが7割を切ると範囲攻撃を使ってきます。',
    lives: 10, mana: 16, hpScale: 2.2, reward: 80, recLv: 18,
    map: [
      'S...~...S',
      '#...~...#',
      '#.......#',
      '##.....##',
      '.#.....#.',
      '.###.###.',
      '...#.#...',
      '.~.#.#.~.',
      '...###...',
      '....#....',
      '.x..#..x.',
      '..###....',
      '..G......',
    ],
    waves: [
      { t: 3, e: 'merman', n: 3, gap: 2.5, s: 0 },
      { t: 5, e: 'harpy', n: 3, gap: 2, s: 1 },
      { t: 18, e: 'iceGolem', n: 1, gap: 0, s: 0 },
      { t: 22, e: 'tideMage', n: 2, gap: 3, s: 1 },
      { t: 34, e: 'merman', n: 4, gap: 1.8, s: 1 },
      { t: 48, e: 'leviath', n: 1, gap: 0, s: 0 },
      { t: 52, e: 'harpy', n: 5, gap: 1.5, s: 1 },
      { t: 62, e: 'merman', n: 4, gap: 2, s: 0 },
    ],
  },
  // ===================== 第3章 =====================
  // 防衛地点（G）が2つあるステージ。どちらに敵が届いてもライフが減る
  {
    id: '3-1', chapter: '第3章 白銀の結界石', name: '雪原の分かれ道', theme: 'snow',
    brief: '北の雪原では、守るべき拠点が2つあります！左右どちらの拠点に敵が届いてもライフが減るので、戦力を分けて守りましょう。',
    lives: 10, mana: 16, hpScale: 1.8, reward: 60, recLv: 18,
    map: [
      'S.......S',
      '#.......#',
      '###...###',
      '..#...#..',
      '..#.x.#..',
      '.##...##.',
      '.#.....#.',
      '.#..x..#.',
      '.##...##.',
      '..#...#..',
      '..#...#..',
      '..#.x.#..',
      '..G...G..',
    ],
    waves: [
      { t: 3, e: 'snowWolf', n: 3, gap: 1.5, s: 0 },
      { t: 5, e: 'snowWolf', n: 3, gap: 1.5, s: 1 },
      { t: 18, e: 'merman', n: 3, gap: 2.5, s: 0 },
      { t: 20, e: 'frostArcher', n: 2, gap: 3, s: 1 },
      { t: 34, e: 'yeti', n: 1, gap: 0, s: 1 },
      { t: 36, e: 'snowWolf', n: 4, gap: 1.2, s: 0 },
      { t: 50, e: 'goblin', n: 4, gap: 1.5, s: 0 },
      { t: 52, e: 'merman', n: 3, gap: 2, s: 1 },
      { t: 28, e: 'frostEye', n: 1, gap: 0, s: 0 },
    ],
  },
  {
    id: '3-2', chapter: '第3章 白銀の結界石', name: '凍てつく峡谷', theme: 'snow',
    brief: '一本道の先で、敵が左右の拠点に分かれて進みます。分かれ道の手前で食い止めるか、両方に守りを置くか……作戦次第です！',
    lives: 10, mana: 16, hpScale: 2.0, reward: 60, recLv: 19,
    map: [
      '....S....',
      '....#....',
      '.#######.',
      '.#.....#.',
      '.#..x..#.',
      '.###.###.',
      '...#.#...',
      '.x.#.#.x.',
      '...#.#...',
      '.###.###.',
      '.#.....#.',
      '.#.....#.',
      '.G.....G.',
    ],
    waves: [
      { t: 3, e: 'snowWolf', n: 4, gap: 1.4, g: 0 },
      { t: 9, e: 'snowWolf', n: 4, gap: 1.4, g: 1 },
      { t: 20, e: 'wraith', n: 3, gap: 2, g: 0 },
      { t: 26, e: 'frostArcher', n: 2, gap: 3, g: 1 },
      { t: 36, e: 'yeti', n: 1, gap: 0, g: 0 },
      { t: 40, e: 'merman', n: 4, gap: 1.6, g: 1 },
      { t: 52, e: 'wraith', n: 4, gap: 1.5, g: 1 },
      { t: 56, e: 'snowWolf', n: 5, gap: 1, g: 0 },
      { t: 26, e: 'frostEye', n: 1, gap: 0 },
    ],
  },
  {
    id: '3-3', chapter: '第3章 白銀の結界石', name: '氷霊の吹雪', theme: 'snow',
    brief: '空を飛ぶ氷霊が吹雪に乗って現れます。左右から来た敵は中央で合流し、また2つの拠点へ分かれます。',
    lives: 10, mana: 16, hpScale: 2.1, reward: 60, recLv: 20,
    map: [
      'S.......S',
      '#.......#',
      '###...###',
      '..#...#..',
      '..#####..',
      '....#....',
      '.x..#..x.',
      '..#####..',
      '..#...#..',
      '..#.x.#..',
      '.##...##.',
      '.#.....#.',
      '.G.....G.',
    ],
    waves: [
      { t: 3, e: 'wraith', n: 3, gap: 1.8, s: 0, g: 1 },
      { t: 5, e: 'merman', n: 3, gap: 2.2, s: 1, g: 0 },
      { t: 18, e: 'snowWolf', n: 5, gap: 1.1, s: 0, g: 0 },
      { t: 22, e: 'frostArcher', n: 3, gap: 2.5, s: 1, g: 1 },
      { t: 34, e: 'yeti', n: 1, gap: 0, s: 0, g: 1 },
      { t: 36, e: 'wraith', n: 4, gap: 1.5, s: 1, g: 0 },
      { t: 50, e: 'iceGolem', n: 1, gap: 0, s: 1, g: 0 },
      { t: 54, e: 'snowWolf', n: 6, gap: 1, s: 0, g: 1 },
      { t: 24, e: 'frostEye', n: 1, gap: 0 },
      { t: 52, e: 'frostEye', n: 1, gap: 0 },
    ],
  },
  {
    id: '3-4', chapter: '第3章 白銀の結界石', name: '白銀の長城', theme: 'snow',
    brief: '三つの出現口から三本の道が伸び、途中で交差しながら三つの拠点へ向かいます。交差するところに置いたキャラは、何本もの道を同時に守れます。雪男は硬いので、防御ダウンや毒が効果的です。',
    lives: 10, mana: 17, hpScale: 2.3, reward: 60, recLv: 20,
    map: ['S...S...S', '#...#...#', '#.x.#.x.#', '#...#...#', '#########', '#...#...#', '#...#...#', '#.x.#.x.#', '#########', '#...#...#', '#...#...#', '#...#...#', 'G...G...G'],
    waves: [
      { t: 3, e: 'merman', n: 4, gap: 1.8, s: 'all' },
      { t: 12, e: 'snowWolf', n: 5, gap: 1.1, s: 'all' },
      { t: 22, e: 'frostArcher', n: 3, gap: 2.5, s: 'all' },
      { t: 30, e: 'yeti', n: 1, gap: 0, s: 'all' },
      { t: 34, e: 'wraith', n: 4, gap: 1.4, s: 'all' },
      { t: 46, e: 'yeti', n: 1, gap: 0, s: 'all' },
      { t: 50, e: 'bogSlime', n: 4, gap: 1.5, s: 'all' },
      { t: 60, e: 'snowWolf', n: 6, gap: 1, s: 'all' },
      { t: 62, e: 'wraith', n: 3, gap: 1.5, s: 'all' },
      { t: 26, e: 'frostEye', n: 1, gap: 0, s: 'all' },
      { t: 40, e: 'frostEye', n: 1, gap: 0, s: 'all' },
    ],
  },
  {
    id: '3-5', chapter: '第3章 白銀の結界石', name: '凍嵐の玉座', theme: 'snow',
    brief: '七つの災厄の一柱、グラキエスが待ち受けています！ 凍嵐の玉座には、ときどき濃い霧が立ちこめ、しばらく味方の射程が縮みます。霧の間も届く位置に配置しましょう。風属性のグラキエスには火属性が有効です。',
    fog: { first: 12, every: 22, dur: 8, mult: 0.7 },
    lives: 10, mana: 18, hpScale: 2.3, reward: 100, recLv: 20,
    map: [
      'S.......S',
      '#.......#',
      '###...###',
      '..#...#..',
      '..#...#..',
      '..#####..',
      '....#....',
      '.x..#..x.',
      '..#####..',
      '..#...#..',
      '.##.x.##.',
      '.#.....#.',
      '.G.....G.',
    ],
    waves: [
      { t: 3, e: 'snowWolf', n: 4, gap: 1.3, s: 0, g: 0 },
      { t: 5, e: 'wraith', n: 3, gap: 1.8, s: 1, g: 1 },
      { t: 18, e: 'yeti', n: 1, gap: 0, s: 0, g: 1 },
      { t: 22, e: 'frostArcher', n: 3, gap: 2.5, s: 1, g: 0 },
      { t: 36, e: 'merman', n: 4, gap: 1.8, s: 1, g: 1 },
      { t: 50, e: 'glacies', n: 1, gap: 0, s: 0, g: 0 },
      { t: 54, e: 'wraith', n: 4, gap: 1.5, s: 1, g: 1 },
      { t: 64, e: 'snowWolf', n: 5, gap: 1.2, s: 1, g: 0 },
      { t: 30, e: 'frostEye', n: 1, gap: 0, s: 1, g: 1 },
      { t: 58, e: 'frostEye', n: 1, gap: 0, s: 0, g: 0 },
    ],
  },
  // ===================== 第4章 紅蓮の結界石（広い道：2列で並んで進む） =====================
  {
    id: '4-1', chapter: '第4章 紅蓮の結界石', name: '火山のふもと', theme: 'lava',
    brief: '道幅の広い街道です。敵は左右の2列に分かれて進んできます。片側だけ塞いでも、もう片側から抜けられてしまいます。並べて足止めしましょう。',
    lives: 10, mana: 18, hpScale: 2.2, reward: 60, recLv: 22,
    map: [
      '...SS....',
      '...ab....',
      '.x.ab..x.',
      '...abb...',
      '...aab...',
      '....ab...',
      '.x..ab...',
      '....ab.x.',
      '....ab...',
      '..x.ab...',
      '....ab...',
      '....##..x',
      '....G....',
    ],
    waves: [
      { t: 3, e: 'fireImp', n: 6, gap: 1.2, s: 'alt' },
      { t: 14, e: 'salamander', n: 6, gap: 1.2, s: 'alt' },
      { t: 26, e: 'fireMage', n: 4, gap: 1.6, s: 'alt' },
      { t: 36, e: 'lavaGolem', n: 2, gap: 2, s: 'alt' },
      { t: 46, e: 'fireImp', n: 8, gap: 0.9, s: 'alt' },
      { t: 56, e: 'fireDrake', n: 4, gap: 1.5, s: 'alt' },
      { t: 30, e: 'flameEye', n: 1, gap: 0, s: 0 },
    ],
  },
  {
    id: '4-2', chapter: '第4章 紅蓮の結界石', name: '溶岩の川', theme: 'lava',
    brief: '溶岩の川に跳ね橋がかかっています。跳ね橋はときどき上がり、その間、敵は橋の手前で足止めされます。足止めされた敵を範囲攻撃でまとめて倒しましょう。橋の上には配置できません。',
    bridge: { first: 14, up: 6, down: 12 },
    lives: 10, mana: 18, hpScale: 2.3, reward: 60, recLv: 24,
    map: ['.SS......', '.ab..~~..', '.ab..~~..', '.ab......', '.ab.x....', '.abbbbbb.', '.aaaaaab.', '~~~~~~hh~', '~~~~~~hh~', '......ab.', '.x....ab.', '......##.', '......G..'],
    waves: [
      { t: 3, e: 'salamander', n: 6, gap: 1.1, s: 'alt' },
      { t: 12, e: 'fireDrake', n: 4, gap: 1.4, s: 'alt' },
      { t: 22, e: 'lavaGolem', n: 2, gap: 2, s: 'alt' },
      { t: 30, e: 'fireMage', n: 4, gap: 1.5, s: 'alt' },
      { t: 40, e: 'fireImp', n: 8, gap: 0.8, s: 'alt' },
      { t: 50, e: 'lavaGolem', n: 2, gap: 2.5, s: 'alt' },
      { t: 56, e: 'fireDrake', n: 4, gap: 1.2, s: 'alt' },
      { t: 26, e: 'flameEye', n: 2, gap: 2, s: 'alt' },
    ],
  },
  {
    id: '4-3', chapter: '第4章 紅蓮の結界石', name: '二つの火口', theme: 'lava',
    brief: '広い道の途中で、左の列は左の拠点へ、右の列は右の拠点へ分かれます。守る拠点は2つです。',
    lives: 10, mana: 19, hpScale: 2.1, reward: 60, recLv: 26,
    map: [
      '...SS....',
      '...ab....',
      '.x.ab.x..',
      '...ab....',
      '.aaabbbb.',
      '.a.....b.',
      '.a..x..b.',
      '.a.....b.',
      '.a~~~~~b.',
      '.a.....b.',
      '.a..x..b.',
      '.a.....b.',
      '.G.....G.',
    ],
    waves: [
      { t: 3, e: 'fireImp', n: 6, gap: 1.1, s: 'alt' },
      { t: 12, e: 'fireMage', n: 4, gap: 1.6, s: 'alt' },
      { t: 22, e: 'lavaGolem', n: 2, gap: 1, s: 'alt' },
      { t: 30, e: 'fireDrake', n: 6, gap: 1.2, s: 'alt' },
      { t: 42, e: 'salamander', n: 8, gap: 0.9, s: 'alt' },
      { t: 52, e: 'lavaGolem', n: 2, gap: 1, s: 'alt' },
      { t: 56, e: 'fireMage', n: 4, gap: 1.4, s: 'alt' },
      { t: 34, e: 'flameEye', n: 1, gap: 0, s: 1 },
    ],
  },
  {
    id: '4-4', chapter: '第4章 紅蓮の結界石', name: '灼熱の大回廊', theme: 'lava',
    brief: '広い道に加えて、右の細い道からも敵が来ます。新しい敵「溶岩ワーム」は、道の途中で地中に潜り、しばらくして先から現れます。潜っている間は攻撃できないので、出てくる場所の近くで待ち構えましょう。',
    lives: 10, mana: 19, hpScale: 2.35, reward: 60, recLv: 28,
    map: [
      '.SS....S.',
      '.ab....#.',
      '.ab.x..#.',
      '.abb...#.',
      '.aab...#.',
      '..ab...#.',
      '..abb..#.',
      '..aab..#.',
      '...ab..#.',
      '...ab..#.',
      '.x.ab###.',
      '...##....',
      '...G.....',
    ],
    waves: [
      { t: 28, e: 'lavaWorm', n: 3, gap: 2, s: 2 },
      { t: 52, e: 'lavaWorm', n: 3, gap: 2, s: 'alt' },
      { t: 3, e: 'fireImp', n: 6, gap: 1, s: 'alt' },
      { t: 8, e: 'fireDrake', n: 3, gap: 1.5, s: 2 },
      { t: 18, e: 'lavaGolem', n: 2, gap: 1.5, s: 'alt' },
      { t: 22, e: 'fireMage', n: 3, gap: 2, s: 2 },
      { t: 32, e: 'salamander', n: 8, gap: 0.8, s: 'alt' },
      { t: 40, e: 'lavaGolem', n: 1, gap: 0, s: 2 },
      { t: 48, e: 'fireMage', n: 4, gap: 1.4, s: 'alt' },
      { t: 56, e: 'fireImp', n: 6, gap: 1, s: 2 },
      { t: 60, e: 'fireDrake', n: 4, gap: 1.2, s: 'alt' },
      { t: 26, e: 'flameEye', n: 1, gap: 0, s: 2 },
      { t: 44, e: 'flameEye', n: 2, gap: 2, s: 'alt' },
    ],
  },
  {
    id: '4-5', chapter: '第4章 紅蓮の結界石', name: '紅蓮の火口', theme: 'lava',
    brief: '七つの災厄の一柱、イグニスが待ち受けています！火属性のイグニスには水属性が有効です。広い道は最後に左右の拠点へ分かれます。',
    lives: 10, mana: 20, hpScale: 2.05, reward: 100, recLv: 30,
    map: [
      '...SS....',
      '...ab....',
      '.~.ab.~..',
      '.~.ab.~..',
      '...ab....',
      '.x.ab..x.',
      '...ab....',
      '...ab....',
      '.aaabbbb.',
      '.a.....b.',
      '.a.x.x.b.',
      '.a.....b.',
      '.G.....G.',
    ],
    waves: [
      { t: 3, e: 'fireImp', n: 4, gap: 1.2, s: 'alt' },
      { t: 12, e: 'fireMage', n: 4, gap: 1.5, s: 'alt' },
      { t: 22, e: 'lavaGolem', n: 2, gap: 1, s: 'alt' },
      { t: 32, e: 'fireDrake', n: 4, gap: 1.2, s: 'alt' },
      { t: 44, e: 'ignis', n: 1, gap: 0, s: 0 },
      { t: 48, e: 'salamander', n: 8, gap: 1, s: 'alt' },
      { t: 60, e: 'lavaGolem', n: 2, gap: 2, s: 'alt' },
      { t: 64, e: 'fireImp', n: 6, gap: 1, s: 'alt' },
      { t: 26, e: 'flameEye', n: 1, gap: 0, s: 1 },
    ],
  },
  // ===================== 第5章（終章） 原初の災厄（回復役：後方に控えて仲間を癒やす） =====================
  {
    id: '5-1', chapter: '第5章 終章・原初の災厄', name: '魔界の門', theme: 'abyss',
    brief: '緑の十字の敵「深淵の祈祷師」は、仲間を回復します。前に出ず、こちらの射程に入ると下がる賢い敵です。射程の長い弓兵や、全体攻撃で狙いましょう。',
    lives: 10, mana: 20, hpScale: 2.6, reward: 60, recLv: 34,
    map: [
      '.S.......',
      '.#...x...',
      '.#.......',
      '.#####...',
      '.....#.x.',
      '.x...#...',
      '.....###.',
      '.......#.',
      '.x.....#.',
      '.......#.',
      '.#######.',
      '.#....x..',
      '.G.......',
    ],
    waves: [
      { t: 3, e: 'abyssHound', n: 5, gap: 1.2 },
      { t: 8, e: 'abyssPriest', n: 1, gap: 0 },
      { t: 12, e: 'abyssKnight', n: 2, gap: 3 },
      { t: 24, e: 'shade', n: 4, gap: 1.4 },
      { t: 32, e: 'abyssPriest', n: 1, gap: 0 },
      { t: 34, e: 'abyssKnight', n: 3, gap: 2.5 },
      { t: 46, e: 'abyssHound', n: 6, gap: 0.9 },
      { t: 28, e: 'abyssEye', n: 1, gap: 0 },
    ],
  },
  {
    id: '5-2', chapter: '第5章 終章・原初の災厄', name: '嘆きの深淵', theme: 'abyss',
    brief: '広い道に回復役が混じります。前の敵を倒しきれないと、後ろから回復され続けます。',
    lives: 10, mana: 20, hpScale: 2.5, reward: 60, recLv: 38,
    map: [
      '....SS...',
      '....ab...',
      '.x..ab.x.',
      '...aab...',
      '...abb...',
      '...ab....',
      '.~.ab.~..',
      '.~.ab.~..',
      '...ab....',
      '.x.ab..x.',
      '...ab....',
      '...##....',
      '...G.....',
    ],
    waves: [
      { t: 5, e: 'abyssHound', n: 4, gap: 1.3, s: 'alt' },
      { t: 10, e: 'abyssPriest', n: 2, gap: 1, s: 'alt' },
      { t: 14, e: 'abyssKnight', n: 4, gap: 1.6, s: 'alt' },
      { t: 28, e: 'shade', n: 4, gap: 1.2, s: 'alt' },
      { t: 36, e: 'lavaGolem', n: 2, gap: 1, s: 'alt' },
      { t: 40, e: 'abyssPriest', n: 2, gap: 1, s: 'alt' },
      { t: 46, e: 'abyssKnight', n: 4, gap: 1.5, s: 'alt' },
      { t: 56, e: 'abyssHound', n: 8, gap: 0.7, s: 'alt' },
      { t: 22, e: 'abyssEye', n: 2, gap: 2, s: 'alt' },
    ],
  },
  {
    id: '5-3', chapter: '第5章 終章・原初の災厄', name: '冥府の分岐', theme: 'abyss',
    brief: '拠点が盤面の真ん中にあり、四方の出現口から敵が押し寄せます。どの方向からも届くよう、拠点のまわりに配置しましょう。回復役は道の後ろに控えます。',
    lives: 10, mana: 21, hpScale: 2.6, reward: 60, recLv: 42,
    map: ['..S......', '..#......', '..####...', '.....#..x', 'S##..#...', '..#..#...', '..##G##..', '......#..', '.x....##S', '......#..', '......#..', '..x...#..', '......S..'],
    waves: [
      { t: 3, e: 'abyssHound', n: 4, gap: 1, s: 'all' },
      { t: 5, e: 'shade', n: 3, gap: 1.2, s: 'all' },
      { t: 10, e: 'abyssPriest', n: 1, gap: 0, s: 0 },
      { t: 12, e: 'abyssPriest', n: 1, gap: 0, s: 2 },
      { t: 14, e: 'abyssKnight', n: 2, gap: 2, s: 1 },
      { t: 18, e: 'abyssKnight', n: 2, gap: 2, s: 3 },
      { t: 26, e: 'abyssEye', n: 1, gap: 0, s: 0 },
      { t: 32, e: 'fireMage', n: 4, gap: 1.2, s: 'all' },
      { t: 38, e: 'abyssPriest', n: 1, gap: 0, s: 1 },
      { t: 42, e: 'lavaGolem', n: 2, gap: 2, s: 'all' },
      { t: 46, e: 'abyssEye', n: 1, gap: 0, s: 3 },
      { t: 52, e: 'abyssHound', n: 8, gap: 0.6, s: 'all' },
    ],
  },
  {
    id: '5-4', chapter: '第5章 終章・原初の災厄', name: '虚無の大回廊', theme: 'abyss',
    brief: '大きく曲がる広い道の脇に「結界石」があります。遠くから撃つ敵や魔眼の光線は結界石も狙います。結界石が砕けると、敵がすべて強く速くなります。僧侶の回復で守りましょう。',
    crystal: { at: [3, 9], hp: 3500 },
    lives: 10, mana: 22, hpScale: 2.6, reward: 60, recLv: 46,
    map: [
      '......SS.',
      '..~~..ba.',
      '..~~..ba.',
      '......ba.',
      '....x.ba.',
      '.bbbbbba.',
      '.baaaaaa.',
      '.ba..~~~~',
      '.ba..~~~~',
      '.ba......',
      '.ba....x.',
      '.##......',
      '..G......',
    ],
    waves: [
      { t: 16, e: 'darkMage', n: 3, gap: 1.4, s: 'alt' },
      { t: 44, e: 'darkMage', n: 4, gap: 1.2, s: 'alt' },
      { t: 5, e: 'abyssHound', n: 4, gap: 1.3, s: 'alt' },
      { t: 8, e: 'abyssPriest', n: 2, gap: 1, s: 'alt' },
      { t: 12, e: 'abyssKnight', n: 4, gap: 1.5, s: 'alt' },
      { t: 24, e: 'shade', n: 6, gap: 1, s: 'alt' },
      { t: 32, e: 'abyssPriest', n: 2, gap: 1, s: 'alt' },
      { t: 36, e: 'lavaGolem', n: 2, gap: 1.5, s: 'alt' },
      { t: 42, e: 'abyssKnight', n: 4, gap: 1.4, s: 'alt' },
      { t: 54, e: 'abyssHound', n: 8, gap: 0.7, s: 'alt' },
      { t: 58, e: 'shade', n: 4, gap: 1, s: 'alt' },
      { t: 20, e: 'abyssEye', n: 2, gap: 2, s: 'alt' },
      { t: 48, e: 'abyssEye', n: 2, gap: 2, s: 'alt' },
    ],
  },
  {
    id: '5-5', chapter: '第5章 終章・原初の災厄', name: '原初の玉座', theme: 'abyss',
    brief: '原初の災厄オルドラとの最終決戦です。オルドラはとても硬く、ゆっくり進みます。力を溜め終えると、周囲のキャラを即死させます（溜め中は紫の円に「即死」と表示）。円から離れるか、倒されたら再配置して、最後まで食い止めましょう。光属性が有効です。',
    lives: 10, mana: 30, hpScale: 1, reward: 300, recLv: 60, exp: 3000,
    map: [
      '....S....',
      '....#....',
      '.x..#..x.',
      '....#....',
      '....#....',
      '.~..#..~.',
      '....#....',
      '....#....',
      '.~..#..~.',
      '....#....',
      '.x..#..x.',
      '....#....',
      '....G....',
    ],
    waves: [
      { t: 4, e: 'ordra', n: 1, gap: 0 },
    ],
  },
];

// ===================== 第二部 第1章 ほころぶ記憶（第一部の地を逆にたどる。マップは第一部のものを使う） =====================
(function () {
  const C = '第二部 第1章 ほころぶ記憶', mapOf = id => TD.STAGES.find(s => s.id === id).map.slice();
  TD.STAGES.push(
    {
      id: 'Ⅱ1-1', chapter: C, name: '平和の夢', part: 2,
      brief: '大結界が戻って半年。王都郊外の街道に、黒い靄をまとった魔狼が現れました。最後に、討たれたはずのヴァルグの残響が現れます。とても素早いので注意してください。',
      lives: 10, mana: 22, hpScale: 3.7, reward: 120, recLv: 50, map: mapOf('1-1'),
      waves: [
        { t: 3, e: 'echoWolf', n: 6, gap: 1 },
        { t: 14, e: 'echoGoblin', n: 6, gap: 1.2 },
        { t: 26, e: 'echoShade', n: 4, gap: 1.4 },
        { t: 36, e: 'echoKnight', n: 2, gap: 3 },
        { t: 46, e: 'echoWolf', n: 8, gap: 0.8 },
        { t: 58, e: 'vargEcho', n: 1, gap: 0 },
        { t: 62, e: 'echoWolf', n: 6, gap: 1 },
        { t: 40, e: 'gargoyle', n: 1, gap: 0 },
      ],
    },
    {
      id: 'Ⅱ1-2', chapter: C, name: '凍らない湖', part: 2,
      brief: 'かつてリヴァイアが眠っていた湖。氷は溶け、湖面は静かに凪いでいます。残響の群れが湖畔の道を進んできます。',
      lives: 10, mana: 22, hpScale: 3.9, reward: 120, recLv: 52, map: mapOf('2-1'),
      waves: [
        { t: 3, e: 'echoGoblin', n: 6, gap: 1.1 },
        { t: 12, e: 'echoMage', n: 4, gap: 1.6 },
        { t: 22, e: 'echoKnight', n: 3, gap: 2.5 },
        { t: 32, e: 'echoShade', n: 6, gap: 1.2 },
        { t: 42, e: 'abyssEye', n: 2, gap: 2 },
        { t: 48, e: 'echoWolf', n: 8, gap: 0.8 },
        { t: 58, e: 'echoKnight', n: 3, gap: 2 },
        { t: 18, e: 'echoPlague', n: 3, gap: 2 },
        { t: 52, e: 'gargoyle', n: 2, gap: 4 },
      ],
    },
    {
      id: 'Ⅱ1-3', chapter: C, name: '凍嵐の残響', part: 2, theme: 'snow',
      brief: '白銀の古城に、グラキエスの残響が現れます。吹雪が吹き荒れると、しばらくの間、味方全員の射程が縮みます。守る拠点は2つです。',
      lives: 10, mana: 23, hpScale: 4.0, reward: 120, recLv: 54, map: mapOf('3-5'),
      waves: [
        { t: 3, e: 'echoWolf', n: 4, gap: 1.2, s: 0, g: 0 },
        { t: 5, e: 'echoShade', n: 3, gap: 1.6, s: 1, g: 1 },
        { t: 16, e: 'echoKnight', n: 2, gap: 3, s: 0, g: 1 },
        { t: 22, e: 'echoMage', n: 3, gap: 2, s: 1, g: 0 },
        { t: 34, e: 'frostEye', n: 2, gap: 2, s: 'alt' },
        { t: 46, e: 'glaciesEcho', n: 1, gap: 0, s: 0, g: 0 },
        { t: 50, e: 'echoShade', n: 4, gap: 1.4, s: 1, g: 1 },
        { t: 62, e: 'echoWolf', n: 5, gap: 1.1, s: 1, g: 0 },
        { t: 28, e: 'gargoyle', n: 1, gap: 0, s: 1 },
        { t: 40, e: 'echoPlague', n: 2, gap: 2, s: 'alt' },
      ],
    },
    {
      id: 'Ⅱ1-4', chapter: C, name: '喰らう炎', part: 2, theme: 'lava',
      brief: '上と下から挟み撃ちです。拠点は左の真ん中にあり、二つの道が拠点の手前で合流します。紅蓮の火口に、イグニスの残響が現れます。イグニスがいる間に倒された味方の場所は燃え上がり、しばらく配置できません。',
      lives: 10, mana: 23, hpScale: 3.6, reward: 120, recLv: 56, map: ['......S..', '......#..', '.~....#..', '.~....#..', '..#####..', '..#...x..', 'G##......', '..#......', '..#####..', '......#..', '.~....#..', '.~....#..', '......S..'],
      waves: [
        { t: 3, e: 'echoGoblin', n: 6, gap: 1, s: 'alt' },
        { t: 12, e: 'echoMage', n: 4, gap: 1.5, s: 'alt' },
        { t: 22, e: 'echoKnight', n: 2, gap: 1, s: 'alt' },
        { t: 30, e: 'flameEye', n: 1, gap: 0, s: 1 },
        { t: 40, e: 'ignisEcho', n: 1, gap: 0, s: 0 },
        { t: 44, e: 'echoWolf', n: 8, gap: 1, s: 'alt' },
        { t: 56, e: 'echoKnight', n: 2, gap: 2, s: 'alt' },
        { t: 60, e: 'echoGoblin', n: 6, gap: 1, s: 'alt' },
        { t: 26, e: 'echoPlague', n: 2, gap: 2, s: 'alt' },
        { t: 50, e: 'gargoyle', n: 2, gap: 3, s: 'alt' },
      ],
    },
    {
      id: 'Ⅱ1-5', chapter: C, name: '原初の玉座跡', part: 2, theme: 'abyss',
      brief: 'オルドラが倒れた深淵の最奥。黒い結晶を守るように、残響の大群が押し寄せます。最後まで拠点を守り抜きましょう。',
      lives: 10, mana: 24, hpScale: 4.3, reward: 150, recLv: 58, map: mapOf('5-1'),
      waves: [
        { t: 3, e: 'echoWolf', n: 8, gap: 0.8 },
        { t: 12, e: 'echoKnight', n: 3, gap: 2 },
        { t: 20, e: 'abyssPriest', n: 1, gap: 0 },
        { t: 22, e: 'echoMage', n: 4, gap: 1.4 },
        { t: 32, e: 'echoShade', n: 6, gap: 1 },
        { t: 40, e: 'abyssEye', n: 2, gap: 2 },
        { t: 46, e: 'abyssKnight', n: 3, gap: 2 },
        { t: 54, e: 'abyssPriest', n: 1, gap: 0 },
        { t: 56, e: 'echoWolf', n: 10, gap: 0.6 },
        { t: 64, e: 'echoKnight', n: 4, gap: 1.5 },
        { t: 26, e: 'gargoyle', n: 3, gap: 3 },
        { t: 36, e: 'echoPlague', n: 4, gap: 1.5 },
      ],
    },
  );
})();

// ===================== 第二部 第2章 仮面の召喚士（結界石の巡礼。鎖を外すたびに「結界の亀裂」が開く） =====================
(function () {
  const C = '第二部 第2章 仮面の召喚士', mapOf = id => TD.STAGES.find(s => s.id === id).map.slice();
  TD.STAGES.push(
    {
      id: 'Ⅱ2-1', chapter: C, name: '王都の祝祭', part: 2,
      brief: '収穫祭の夜の王都に、魔物が現れました。祭りを守り抜きましょう。',
      lives: 10, mana: 24, hpScale: 4.3, reward: 150, recLv: 58, map: mapOf('1-5'),
      waves: [
        { t: 3, e: 'echoGoblin', n: 8, gap: 0.9 },
        { t: 14, e: 'gargoyle', n: 2, gap: 3 },
        { t: 22, e: 'echoMage', n: 4, gap: 1.4 },
        { t: 32, e: 'echoKnight', n: 3, gap: 2 },
        { t: 42, e: 'echoPlague', n: 3, gap: 1.6 },
        { t: 50, e: 'echoWolf', n: 10, gap: 0.6 },
        { t: 60, e: 'abyssKnight', n: 2, gap: 2 },
      ],
    },
    {
      id: 'Ⅱ2-2', chapter: C, name: '蒼の巡礼', part: 2,
      brief: '蒼の結界石の神殿。戦いの途中で結界に亀裂が走り、思わぬ場所から敵が現れます。 右の道の途中にはワープ門があり、入った敵は道の先へ一気に飛びます。',
      lives: 10, mana: 24, hpScale: 4.4, reward: 150, recLv: 59, map: mapOf('2-5'),
      warps: [{ s: 1, from: 0.25, to: 0.65 }],
      cracks: [{ t: 25, frac: 0.45 }],
      waves: [
        { t: 3, e: 'echoGoblin', n: 6, gap: 1 },
        { t: 12, e: 'echoMage', n: 4, gap: 1.4 },
        { t: 20, e: 'echoKnight', n: 2, gap: 2 },
        { t: 26, e: 'echoWolf', n: 6, gap: 0.8, s: 'c0' },
        { t: 36, e: 'gargoyle', n: 2, gap: 3 },
        { t: 44, e: 'echoPlague', n: 3, gap: 1.5, s: 'c0' },
        { t: 52, e: 'abyssEye', n: 2, gap: 2 },
        { t: 58, e: 'echoKnight', n: 3, gap: 1.5, s: 'c0' },
      ],
    },
    {
      id: 'Ⅱ2-3', chapter: C, name: '白銀の巡礼', part: 2, theme: 'snow',
      brief: '白銀の古城。守る拠点は2つ。鎖を外すと、雪原に亀裂が2か所開きます。',
      lives: 10, mana: 25, hpScale: 4.0, reward: 150, recLv: 60, map: mapOf('3-4'),
      cracks: [{ t: 22, frac: 0.4 }, { t: 40, frac: 0.6 }],
      waves: [
        { t: 3, e: 'echoWolf', n: 6, gap: 1, g: 0 },
        { t: 10, e: 'echoShade', n: 4, gap: 1.4, g: 1 },
        { t: 20, e: 'echoKnight', n: 2, gap: 2.5, g: 1 },
        { t: 23, e: 'echoGoblin', n: 6, gap: 1, s: 'c0' },
        { t: 32, e: 'frostEye', n: 2, gap: 2 },
        { t: 41, e: 'echoPlague', n: 3, gap: 1.5, s: 'c1' },
        { t: 48, e: 'gargoyle', n: 2, gap: 3, g: 0 },
        { t: 56, e: 'echoKnight', n: 3, gap: 1.6, s: 'c0' },
        { t: 60, e: 'echoWolf', n: 6, gap: 0.8, s: 'c1' },
      ],
    },
    {
      id: 'Ⅱ2-4', chapter: C, name: '紅蓮の巡礼', part: 2, theme: 'lava',
      brief: '紅蓮の火口。広い道の途中に亀裂が開き、左右の拠点へ敵が分かれて押し寄せます。',
      lives: 10, mana: 25, hpScale: 3.2, reward: 150, recLv: 60, map: mapOf('4-3'),
      cracks: [{ t: 24, frac: 0.35 }, { t: 38, frac: 0.35, from: 1 }],
      waves: [
        { t: 3, e: 'echoGoblin', n: 6, gap: 1.0, s: 'alt' },
        { t: 12, e: 'echoMage', n: 4, gap: 1.4, s: 'alt' },
        { t: 20, e: 'lavaGolem', n: 2, gap: 1, s: 'alt' },
        { t: 25, e: 'echoWolf', n: 6, gap: 0.8, s: 'c0' },
        { t: 34, e: 'flameEye', n: 2, gap: 2, s: 'alt' },
        { t: 39, e: 'echoPlague', n: 3, gap: 1.5, s: 'c1' },
        { t: 48, e: 'gargoyle', n: 2, gap: 3, s: 'alt' },
        { t: 56, e: 'echoKnight', n: 4, gap: 1.4, s: 'alt' },
      ],
    },
    {
      id: 'Ⅱ2-5', chapter: C, name: '最後の結界石', part: 2, theme: 'abyss',
      brief: '最後の結界石が、持ち主を拒むように「結界の守護像」を目覚めさせます。光の障壁が張られている間は攻撃が効きません。障壁が消えた瞬間に攻撃を集めましょう。闇属性が有効です。',
      lives: 10, mana: 26, hpScale: 3.4, reward: 200, recLv: 60, map: mapOf('5-3'),
      cracks: [{ t: 30, frac: 0.5 }],
      waves: [
        { t: 3, e: 'echoWolf', n: 4, gap: 1.2, s: 0, g: 0 },
        { t: 5, e: 'echoShade', n: 4, gap: 1.4, s: 1, g: 1 },
        { t: 14, e: 'echoKnight', n: 2, gap: 2, s: 0, g: 1 },
        { t: 18, e: 'echoPlague', n: 2, gap: 2, s: 1, g: 0 },
        { t: 30, e: 'echoGoblin', n: 6, gap: 1, s: 'c0' },
        { t: 40, e: 'barrierGuardian', n: 1, gap: 0, s: 0, g: 0 },
        { t: 44, e: 'gargoyle', n: 2, gap: 3, s: 1, g: 1 },
        { t: 54, e: 'echoKnight', n: 3, gap: 1.6, s: 'c0' },
        { t: 62, e: 'echoWolf', n: 6, gap: 0.8, s: 1, g: 1 },
      ],
    },
  );
})();

// ===================== 敵として立ちはだかる英雄たち（第二部 第3章〜） =====================
// キャラの定義から敵を作る（TD.ENEMIES['h_<id>']）。剣・盾は道で足止めされ、弓・魔導は歩きながら撃ち、僧侶は仲間を癒やす
TD.HERO_DEFEAT = {
  // ★3
  gald: '王都は……俺たちの家なんだ……',
  mia: '回復、まだ……届く……！ 届いて……',
  kai: '燃え尽きた……かな。へへ……',
  thomas: '盾が……重い。こんなに、重かったか……',
  lily: 'お祈り、まだ途中だったのに……',
  glen: '墓守が……墓に入るのか……',
  luna: '月が……見えない……',
  viola: '呪いは……解けないままね……',
  kagerou: '影は……光の前では……',
  // ★4
  akane: 'ここまで、か……。風が、止んだ',
  noel: '星が……見えなくなっていく……',
  shizuku: 'どうして……どうして、あなたが……',
  xeno: '……覚えておけ。俺たちは、まだ終わっていない',
  aster: '光よ……まだ……届かない……',
  celes: '凍らせてでも、止めたかったのに……',
  nox: '闇の中でも……あなたの背中は、見えていたのに',
  zephyr: '風よ……あの人に、届け……',
  blaire: '……やっぱり、斬れないねえ。あたしは',
  rune: '星の文字が……読めない……',
  karin: 'あなたの匂い……やっぱり、嫌いになれない……',
  shigure: '雨が……やまない……',
  // ★5
  meltia: '癒やせない傷も、あるのですね……',
  kagura: '星が……初めて、外れました……',
  nereia: 'だから言ったでしょう……死ねる世界のほうが、好きなの……',
  seira: '湖の光……守れなかった……',
  minamo: '今度は……気のせいに、しなかったのに……',
  lydia: '遠くを見る目……最後まで、変わらなかったわね……',
  lumina_god: '……{name}さま。それでも、わたしは……',
  noel: '星が……見えなくなっていく……',
  shizuku: 'どうして……どうして、あなたが……',
  xeno: '……覚えておけ。俺たちは、まだ終わっていない',
  aster: '光よ……まだ……届かない……',
  celes: '凍らせてでも、止めたかったのに……',
};
(function () {
  for (const id in TD.CHARS) {
    const c = TD.CHARS[id];
    if (c.rarity >= 6 || c.dark || c.secret || c.storyChar) continue;   // 敵になる英雄だけ（配下・隠された英雄は除く）
    const melee = c.role === 'sword' || c.role === 'shield';
    TD.ENEMIES['h_' + id] = {
      name: c.name, title: c.title, element: c.element, heroId: id, shape: 'hero', size: c.rarity >= 5 ? 16 : 14,
      hp: Math.round(c.hp * 1.6), atk: Math.round(c.atk * 1.1), def: c.def,
      speed: c.role === 'shield' ? 0.32 : melee ? 0.45 : 0.4, interval: Math.max(1.2, c.interval * 1.3),
      ranged: melee ? 0 : Math.min(2.8, c.range),
      healer: c.role === 'priest' ? { every: 2.4, radius: 2.6, ratio: 0.1, keep: 0.12 } : undefined,
    };
  }
})();

// 第5章のための特別な敵：最後に立ちはだかるリディアと、神ルミナ
TD.ENEMIES.h_lydia_last = Object.assign({}, TD.ENEMIES.h_lydia, {
  name: '騎士姫 リディア', hp: TD.ENEMIES.h_lydia.hp * 3, size: 19, life: 5, boss: true, aoe: { every: 9, radius: 1.4, mult: 0.3, warn: 1.8 },
});
TD.ENEMIES.h_kagura_boss = Object.assign({}, TD.ENEMIES.h_kagura, {
  name: '星詠みの巫女 カグラ', hp: TD.ENEMIES.h_kagura.hp * 2.5, size: 18, life: 5, boss: true, aoe: { every: 10, radius: 1.5, mult: 0.3, warn: 1.8 },
});
TD.ENEMIES.luminaGod = {
  name: '生命の循環の神 ルミナ', element: 'light', heroId: 'lumina_god', shape: 'hero', hp: 30000, atk: 380, def: 220, speed: 0.1, interval: 2.0, size: 27,
  life: 99, boss: true, ranged: 2.6, aoe: { every: 9, radius: 1.8, mult: 0.35, warn: 2.0 }, seal: { first: 6, every: 11, warn: 2.2, dur: 5 },
};

// ===================== 第二部 第3章 裏切りの夜（英雄たちが去っていく。stage.lock 以下の★は出撃できない） =====================
(function () {
  const C = '第二部 第3章 裏切りの夜', mapOf = id => TD.STAGES.find(s => s.id === id).map.slice();
  TD.STAGES.push(
    {
      id: 'Ⅱ3-1', chapter: C, name: '王の帰還', part: 2, theme: 'abyss',
      brief: 'ルミナの呼んだ「光の使徒」が押し寄せます。空を舞う熾天使は、歩きながら遠くから撃ってきます。',
      lives: 10, mana: 25, hpScale: 4.0, reward: 150, recLv: 60, map: mapOf('5-4'),
      waves: [
        { t: 3, e: 'lightApostle', n: 4, gap: 1.4, s: 'alt' },
        { t: 12, e: 'lightSeraph', n: 3, gap: 1.6, s: 'alt' },
        { t: 22, e: 'lightApostle', n: 6, gap: 1.0, s: 'alt' },
        { t: 34, e: 'lightSeraph', n: 4, gap: 1.2, s: 'alt' },
        { t: 44, e: 'lightApostle', n: 6, gap: 0.9, s: 'alt' },
        { t: 54, e: 'lightSeraph', n: 5, gap: 1.0, s: 'alt' },
      ],
    },
    {
      id: 'Ⅱ3-2', chapter: C, name: '真実の光', part: 2, lock: 3,
      brief: '★3の英雄たちは主人公のもとを去りました。王都の騎士団と光の使徒が、二つの門から攻めてきます。 王都の騎士たちは、守りの薄い道を選んで攻めてきます。',
      lives: 10, mana: 25, hpScale: 4.0, reward: 150, recLv: 60, map: mapOf('1-3'),
      waves: [
        { t: 3, e: 'royalKnight', n: 3, gap: 1.8, s: 0 },
        { t: 6, e: 'royalArcher', n: 3, gap: 1.6, s: 1 },
        { t: 18, e: 'lightApostle', n: 5, gap: 1.1, s: 'alt' },
        { t: 30, e: 'royalKnight', n: 4, gap: 1.5, s: 'alt' },
        { t: 38, e: 'lightSeraph', n: 4, gap: 1.3, s: 'alt' },
        { t: 48, e: 'royalArcher', n: 4, gap: 1.2, s: 'alt' },
        { t: 56, e: 'royalKnight', n: 5, gap: 1.2, s: 'alt' },
      ],
    },
    {
      id: 'Ⅱ3-3', chapter: C, name: '裏切りの夜', part: 2, lock: 4,
      brief: '★4の英雄たちも去りました。夜陰にまぎれて「光の大使徒」が現れます。大使徒は周りの使徒を癒やし続けます。',
      lives: 10, mana: 26, hpScale: 4.0, reward: 150, recLv: 60, map: mapOf('2-3'),
      waves: [
        { t: 3, e: 'lightApostle', n: 5, gap: 1.2, s: 'alt' },
        { t: 14, e: 'lightSeraph', n: 4, gap: 1.4, s: 'alt' },
        { t: 26, e: 'royalKnight', n: 4, gap: 1.5, s: 'alt' },
        { t: 36, e: 'archApostle', n: 1, gap: 0, s: 0 },
        { t: 38, e: 'lightApostle', n: 6, gap: 1.0, s: 1 },
        { t: 50, e: 'lightSeraph', n: 5, gap: 1.1, s: 'alt' },
        { t: 60, e: 'royalArcher', n: 4, gap: 1.2, s: 'alt' },
      ],
    },
    {
      id: 'Ⅱ3-4', chapter: C, name: '追う者たち', part: 2, lock: 5, keep: ['lydia'], theme: 'snow',
      brief: 'リディア以外の★5の英雄も去り、カグラを先頭にかつての仲間たちが追ってきます。弓や魔法の使い手は遠くから撃ってきます。戦えるのはリディアと闇の配下だけです。',
      lives: 10, mana: 26, hpScale: 3.2, reward: 150, recLv: 60, map: mapOf('3-3'),
      waves: [
        { t: 3, e: 'royalKnight', n: 3, gap: 1.6, s: 'alt' },
        { t: 10, e: 'h_akane', n: 1, gap: 0, s: 0 },
        { t: 14, e: 'h_noel', n: 1, gap: 0, s: 1 },
        { t: 22, e: 'lightSeraph', n: 4, gap: 1.3, s: 'alt' },
        { t: 30, e: 'h_xeno', n: 1, gap: 0, s: 0 },
        { t: 32, e: 'h_shizuku', n: 1, gap: 0, s: 1 },
        { t: 40, e: 'royalArcher', n: 4, gap: 1.2, s: 'alt' },
        { t: 44, e: 'h_kagura_boss', n: 1, gap: 0, s: 0 },
        { t: 48, e: 'h_aster', n: 1, gap: 0, s: 1 },
        { t: 50, e: 'h_celes', n: 1, gap: 0, s: 0 },
        { t: 58, e: 'royalKnight', n: 5, gap: 1.2, s: 'alt' },
      ],
    },
    {
      id: 'Ⅱ3-5', chapter: C, name: '騎士姫', part: 2, lock: 5, theme: 'abyss',
      brief: 'すべての英雄が去りました。戦えるのは闇の配下だけです。リディアの命を受けた「王都騎士団長」が騎士団を率いて攻めてきます。 騎士団は守りの薄い道を選んで攻めてきます。',
      lives: 10, mana: 30, hpScale: 3.0, reward: 200, recLv: 60, map: mapOf('5-2'),
      waves: [
        { t: 3, e: 'royalKnight', n: 4, gap: 1.6 },
        { t: 14, e: 'royalArcher', n: 4, gap: 1.3 },
        { t: 24, e: 'lightApostle', n: 5, gap: 1.1 },
        { t: 34, e: 'knightCaptain', n: 1, gap: 0 },
        { t: 38, e: 'royalKnight', n: 4, gap: 1.4 },
        { t: 48, e: 'lightSeraph', n: 5, gap: 1.0 },
        { t: 58, e: 'royalArcher', n: 5, gap: 1.0 },
      ],
    },
  );
})();

// ===================== 第二部 第5章 神の座（3段階の最終決戦。英雄がすべて去ったので闇の配下だけで戦う） =====================
(function () {
  const C = '第二部 第5章 神の座', mapOf = id => TD.STAGES.find(s => s.id === id).map.slice();
  const one = (e, t, s) => ({ t, e, n: 1, gap: 0, s });
  const phases = [
    { name: '英雄たちの壁', waves: [
      one('h_gald', 2, 0), one('h_thomas', 3, 1), one('h_mia', 8, 0), one('h_lily', 9, 1), one('h_kai', 13, 0),
      one('h_glen', 18, 1), one('h_luna', 20, 0), one('h_viola', 22, 1), one('h_kagerou', 24, 0),
      one('h_blaire', 32, 0), one('h_xeno', 33, 1), one('h_aster', 36, 0), one('h_karin', 38, 1),
      one('h_akane', 44, 0), one('h_nox', 45, 1), one('h_noel', 48, 0), one('h_zephyr', 49, 1),
      one('h_celes', 54, 0), one('h_rune', 55, 1), one('h_shizuku', 58, 0), one('h_shigure', 59, 1),
    ] },
    { name: '六つの星', waves: [
      one('h_kagura', 2, 0), one('h_meltia', 5, 1), one('h_seira', 14, 1), one('h_minamo', 16, 0),
      one('h_nereia', 26, 0), one('h_lydia_last', 40, 0),
    ] },
    { name: '神ルミナ', waves: [
      one('luminaGod', 2, 0),
      { t: 14, e: 'lightApostle', n: 4, gap: 1.2, s: 1 },
      { t: 34, e: 'lightSeraph', n: 4, gap: 1.2, s: 'alt' },
      { t: 54, e: 'lightApostle', n: 5, gap: 1.0, s: 'alt' },
      { t: 74, e: 'lightSeraph', n: 5, gap: 1.0, s: 'alt' },
    ] },
  ];
  TD.STAGES.push({
    id: 'Ⅱ5-1', chapter: C, name: '神の座', part: 2, lock: 5, theme: 'abyss', phases,
    brief: '最後の戦いです。英雄たちの壁、六つの星、そして神ルミナ――3つの段階を通しで戦います。段階が変わっても配置・HP・魔力・ライフはそのまま引き継がれ、負けたら最初からです。神ルミナは「封印の光」で、配下を1人ずつ封じてきます。',
    lives: 20, mana: 30, hpScale: 3.0, reward: 500, exp: 3000, recLv: 60, map: mapOf('5-4'),
    waves: phases.flatMap(p => p.waves),
  });
})();

// 第三部が始まった後は、時の魔女クレアが案内役になる（ホーム画面のセリフ）
TD.NAVI_LINES_CLAIRE = [
  'おはよう、召喚士さん。……今回は、何回目だったかしら',
  '時の狭間は静かでしょう？ 針の音しか聞こえないもの',
  '剣士や盾騎士は「道」に、弓兵や魔導士は「草地」に。……これも、もう何度も言った気がするわ',
  '属性の相性は 火→風→水→火。光と闇はお互いが弱点よ',
  'どの神が治めても、世界は傾かなかった。……あなたなら、どうする？',
  '巻き戻すのは簡単よ。進めるほうが、ずっと難しいの',
  '……つつかないで。時が乱れるわ',
];

// 第二部 第3章でルミナが去った後は、リンが案内役になる（ホーム画面のセリフ）
TD.NAVI_LINES_RIN = [
  'お帰りなさいませ、主。',
  '千年、お待ちしておりました。……もう、どこへも行かせません。',
  '剣士や盾騎士は「道」に、弓兵や魔導士は「草地」へ。……主には言うまでもないことでしたね。',
  '属性の相性は 火→風→水→火。光と闇は互いが弱点です。',
  '発動スキルが満ちたら、カードを。王の戦場に、迷いは不要です。',
  'あの女の光は、もう主を縛れません。',
  '……触れるな。いや、主ならば……構いませんが。',
  '六柱は、主の号令ひとつで動きます。',
];

// ホーム画面の精霊ルミナのセリフ
TD.NAVI_LINES = [
  'おかえりなさい、{name}さま！',
  '大結界がまた少し弱まっています……。',
  '剣士や盾騎士は「道」に、弓兵や魔導士は「草地」に配置できますよ。',
  '属性の相性は 火→風→水→火。光と闇はお互いが弱点です！',
  '発動スキルのゲージが溜まったら、キャラのカードをタップ！',
  'ひゃっ！？つ、つつかないでください～！',
  'いつか、七つの災厄をすべて退けられる日が来るはずです。',
  '撤退させるとマナが半分戻ってきます。HPが多いうちに下げれば、すぐに再配置できますよ。',
  '弓や魔法を使う敵は、後ろのキャラも狙ってきます。回復役を忘れずに！',
];

// ========== フェーズ4：ログイン報酬・ミッション・デイリー・イベント ==========

// 7日周期のログイン報酬（デイリーミッション「ログインする」の報酬になる）
TD.LOGIN_BONUS = [
  { stones: 50 },
  { crystals: 500 },
  { stones: 50 },
  { crystals: 800 },
  { stones: 100 },
  { crystals: 1000 },
  { stones: 300 },
];

// デイリーミッション（毎日0時にリセット）。key は daily カウンタ名
TD.DAILY_MISSIONS = [
  { id: 'd-login',  name: 'ログインする',                 key: 'login',    goal: 1,  reward: { stones: 50 }, loginCycle: true },  // 報酬は TD.LOGIN_BONUS の日替わり
  { id: 'd-win',    name: 'バトルに3回勝利する',           key: 'wins',     goal: 3,  reward: { stones: 30 } },
  { id: 'd-kill',   name: '敵を50体倒す',                  key: 'kills',    goal: 50, reward: { stones: 20 } },
  { id: 'd-skill',  name: '発動スキルを5回使う',               key: 'skills',   goal: 5,  reward: { crystals: 300 } },
  { id: 'd-lvup',   name: 'キャラをレベルアップする',       key: 'levelups', goal: 1,  reward: { crystals: 200 } },
  { id: 'd-cave',   name: '「古代の書庫」をクリアする',     key: 'caves',    goal: 1,  reward: { crystals: 300 } },
  { id: 'd-all',    name: 'デイリーミッションをすべて達成', key: '_all',     goal: 6,  reward: { stones: 50 } },
];

// 通常ミッション（一度だけ達成）。progress(save) → 現在値
TD.ACHIEVEMENTS = [
  { id: 'a-1-1',   name: '1-1「始まりの街道」をクリア',   goal: 1,  progress: s => s.cleared['1-1'] ? 1 : 0, reward: { stones: 30 } },
  { id: 'a-1-4',   name: '1-5「王都城門・決戦」をクリア', goal: 1,  progress: s => s.cleared['1-5'] ? 1 : 0, reward: { stones: 100 } },
  { id: 'a-star',  name: '第1章で★を15個集める',          goal: 15, progress: s => TD.STAGES.filter(st => st.id[0] === '1').reduce((a, st) => a + (s.cleared[st.id] || 0), 0), reward: { stones: 150 } },
  { id: 'a-2-5',   name: '2-5「蒼の神殿」をクリア',       goal: 1,  progress: s => s.cleared['2-5'] ? 1 : 0, reward: { stones: 150 } },
  { id: 'a-3-5',   name: '3-5「凍嵐の玉座」をクリア',     goal: 1,  progress: s => s.cleared['3-5'] ? 1 : 0, reward: { stones: 200 } },
  { id: 'a-star3', name: '第3章で★を15個集める',          goal: 15, progress: s => TD.STAGES.filter(st => st.id[0] === '3').reduce((a, st) => a + (s.cleared[st.id] || 0), 0), reward: { stones: 250 } },
  { id: 'a-4-5',   name: '4-5「紅蓮の火口」をクリア',     goal: 1,  progress: s => s.cleared['4-5'] ? 1 : 0, reward: { stones: 250 } },
  { id: 'a-5-5',   name: '終章「原初の玉座」をクリア',     goal: 1,  progress: s => s.cleared['5-5'] ? 1 : 0, reward: { stones: 500 } },
  { id: 'a-star2', name: '第2章で★を15個集める',          goal: 15, progress: s => TD.STAGES.filter(st => st.id[0] === '2').reduce((a, st) => a + (s.cleared[st.id] || 0), 0), reward: { stones: 200 } },
  { id: 'a-own8',  name: '英雄を8人仲間にする',           goal: 8,  progress: s => s.owned.length, reward: { stones: 100 } },
  { id: 'a-own13', name: '英雄を13人仲間にする',          goal: 13, progress: s => s.owned.length, reward: { stones: 300 } },
  { id: 'a-lv20',  name: 'いずれかのキャラをLv20にする',   goal: 20, progress: s => Math.max(...Object.values(s.chars).map(c => c.lv)), reward: { stones: 50 } },
  { id: 'a-lb',    name: '英雄に本来の力を取り戻させる',           goal: 1,  progress: s => Math.max(...Object.values(s.chars).map(c => c.lb)), reward: { stones: 50 } },
  { id: 'a-win30', name: 'バトルに通算30回勝利する',        goal: 30, progress: s => s.stats.wins, reward: { stones: 100 } },
  { id: 'a-kill500', name: '敵を通算500体倒す',            goal: 500, progress: s => s.stats.kills, reward: { stones: 100 } },
  { id: 'a-login7', name: '通算7日ログインする',           goal: 7,  progress: s => s.login.total, reward: { stones: 100 } },
];

// デイリークエスト（1日の挑戦回数に制限あり）
TD.DAILY_STAGES = [
  {
    id: 'D-1', type: 'daily', name: '古代の書庫', chapter: 'デイリークエスト', unlockAfter: '1-1', dailyLimit: 3,
    brief: '古の魔導書が眠る書庫です。経験の書がたくさん手に入りますよ！1日3回まで挑戦できます。',
    lives: 10, mana: 14, hpScale: 1.4, reward: 0, exp: 1500,
    map: [
      'xxxxSxxxx',
      'x...#...x',
      'x.###...x',
      'x.#.....x',
      'x.#####.x',
      'x.....#.x',
      'x.x...#.x',
      'x.#####.x',
      'x.#.....x',
      'x.###x..x',
      'x...#...x',
      'x...#...x',
      'xxxxGxxxx',
    ],
    waves: [
      { t: 3, e: 'slime', n: 6, gap: 1.5 },
      { t: 15, e: 'goblin', n: 5, gap: 1.8 },
      { t: 28, e: 'salamander', n: 3, gap: 3 },
      { t: 38, e: 'slime', n: 8, gap: 1 },
      { t: 48, e: 'skeleton', n: 2, gap: 4 },
    ],
  },
];

// 期間限定イベント
TD.ENEMIES.starbeast = { name: '星喰らいの魔獣', element: 'fire', hp: 7000, atk: 260, def: 90, speed: 0.3, interval: 1.8, size: 20, shape: 'boss', life: 3, boss: true,
  aoe: { every: 12, radius: 1.5, mult: 0.25, warn: 2.0 } };

TD.EVENT = {
  id: 'starfest',
  name: '星降る夜の魔導祭',
  start: '2026-11-15', end: '2026-12-14',   // この期間だけ遊べる（端末の日付で判定）
  currency: '星の欠片',
  element: 'dark',
  desc: '年に一度、星が降る夜に開かれる魔導祭。ところが今年は、星を喰らう魔獣が現れて……！',
  story: 'event-starfest',
  stages: [
    {
      id: 'E-1', type: 'event', name: '星降る丘', chapter: '星降る夜の魔導祭', unlockAfter: null,
      brief: '星の欠片を集めて、交換所で報酬と交換しましょう！何度でも挑戦できます。',
      lives: 10, mana: 14, hpScale: 1.5, reward: 50, exp: 500, eventPoints: 30,
      map: [
        '....S....',
        '....#..x.',
        '.x..#....',
        '..###....',
        '..#......',
        '..####...',
        '.....#...',
        '..x..#.x.',
        '.#####...',
        '.#.......',
        '.#####...',
        '.....#...',
        '.....G...',
      ],
      waves: [
        { t: 3, e: 'wolf', n: 5, gap: 1.5 },
        { t: 14, e: 'salamander', n: 3, gap: 3 },
        { t: 20, e: 'goblinArcher', n: 2, gap: 3 },
        { t: 26, e: 'goblin', n: 6, gap: 1.5 },
        { t: 38, e: 'wolf', n: 8, gap: 1 },
        { t: 50, e: 'skeleton', n: 2, gap: 4 },
      ],
    },
    {
      id: 'E-2', type: 'event', name: '魔導祭の夜【上級】', chapter: '星降る夜の魔導祭', unlockAfter: 'E-1',
      brief: '星喰らいの魔獣が現れました！火属性の魔獣には水属性が有効です。報酬の星の欠片は2倍以上！',
      lives: 10, mana: 16, hpScale: 2.0, reward: 80, exp: 900, eventPoints: 70,
      map: [
        'S.......S',
        '#.......#',
        '#..x....#',
        '####.####',
        '...#.#...',
        '...###...',
        '....#....',
        '.x..#..x.',
        '.####....',
        '.#.......',
        '.######..',
        '......#..',
        '......G..',
      ],
      waves: [
        { t: 3, e: 'salamander', n: 3, gap: 2.5, s: 0 },
        { t: 4, e: 'wolf', n: 5, gap: 1.2, s: 1 },
        { t: 20, e: 'skeleton', n: 2, gap: 4, s: 0 },
        { t: 22, e: 'goblin', n: 5, gap: 1.5, s: 1 },
        { t: 30, e: 'darkMage', n: 1, gap: 3, s: 0 },
        { t: 40, e: 'starbeast', n: 1, gap: 0, s: 0 },
        { t: 44, e: 'salamander', n: 4, gap: 2, s: 1 },
        { t: 55, e: 'wolf', n: 6, gap: 1, s: 0 },
      ],
    },
  ],
  // 交換所（limit = 期間中の交換上限）
  shop: [
    { id: 'rune',  name: '★4 ルーン（加入／本来の力を取り戻す）', char: 'rune', cost: 300, limit: 2 },
    { id: 'st100', name: '魔晶石 ×100', reward: { stones: 100 }, cost: 120, limit: 5 },
    { id: 'cr1k',  name: '経験の書 ×1000', reward: { crystals: 1000 }, cost: 40, limit: 10 },
    { id: 'st30',  name: '魔晶石 ×30', reward: { stones: 30 }, cost: 40, limit: 99 },
  ],
};
TD.EVENT_MAID = {
  id: 'maid',
  name: '王城メイド隊 前編　星詠みのシエル', short: 'メイド隊 前編',
  start: '2026-11-23', end: '2027-01-10',
  currency: '銀のティースプーン',
  element: 'light',
  desc: '人手不足の王城に、魔物の群れが押し寄せた！ 立ちはだかるのは、星の魔法を操る副メイド長シエル。銀のティースプーンを集めて、彼女を仲間に迎えよう。',
  story: 'event-maid',
  stages: [
    {
      id: 'M-1', type: 'event', name: '王城の中庭', chapter: '王城メイド隊 前編', unlockAfter: null,
      brief: '王城の中庭に魔物が！ 銀のティースプーンを集めて、交換所でメイドたちの欠片と交換しましょう。',
      lives: 10, mana: 14, hpScale: 1.6, reward: 50, exp: 600, eventPoints: 30, recLv: 10,
      map: [
        '...S.....',
        '...#..x..',
        '.###.....',
        '.#.......',
        '.#####...',
        '.....#.x.',
        '.x...#...',
        '..####...',
        '..#......',
        '..####...',
        '.....#...',
        '.x...#...',
        '.....G...',
      ],
      waves: [
        { t: 3, e: 'goblin', n: 5, gap: 1.8 },
        { t: 14, e: 'wolf', n: 5, gap: 1.2 },
        { t: 24, e: 'goblinArcher', n: 2, gap: 3 },
        { t: 32, e: 'skeleton', n: 2, gap: 4 },
        { t: 42, e: 'wolf', n: 6, gap: 1 },
        { t: 52, e: 'darkMage', n: 2, gap: 3 },
      ],
    },
    {
      id: 'M-2', type: 'event', name: '王城大広間【上級】', chapter: '王城メイド隊 前編', unlockAfter: 'M-1',
      brief: '大広間に魔物の大群が！ 守る拠点は2つ。銀のティースプーンが2倍以上もらえます。',
      lives: 10, mana: 16, hpScale: 2.0, reward: 80, exp: 900, eventPoints: 70, recLv: 16,
      map: [
        'S.......S',
        '#.......#',
        '###...###',
        '..#...#..',
        '..#####..',
        '....#....',
        '.x..#..x.',
        '..#####..',
        '..#...#..',
        '..#.x.#..',
        '.##...##.',
        '.#.....#.',
        '.G.....G.',
      ],
      waves: [
        { t: 3, e: 'goblin', n: 4, gap: 1.5, s: 0, g: 0 },
        { t: 5, e: 'wolf', n: 4, gap: 1.2, s: 1, g: 1 },
        { t: 18, e: 'skeleton', n: 2, gap: 4, s: 0, g: 1 },
        { t: 22, e: 'goblinArcher', n: 3, gap: 2.5, s: 1, g: 0 },
        { t: 34, e: 'harpy', n: 4, gap: 1.5, s: 0, g: 0 },
        { t: 44, e: 'iceGolem', n: 1, gap: 0, s: 1, g: 1 },
        { t: 50, e: 'darkMage', n: 2, gap: 3, s: 0, g: 1 },
        { t: 58, e: 'wolf', n: 6, gap: 1, s: 1, g: 0 },
      ],
    },
  ],
  shop: [
    { id: 'ciel',  name: '★4 シエルの欠片（加入／本来の力を取り戻す）', char: 'ciel', cost: 200, limit: 5 },
    { id: 'st100', name: '魔晶石 ×100', reward: { stones: 100 }, cost: 120, limit: 5 },
    { id: 'bk1k',  name: '経験の書 ×1000', reward: { crystals: 1000 }, cost: 40, limit: 10 },
  ],
};

// 後編：前編の続き。前編のM-1クリアで後編のステージが解放される
TD.EVENT_MAID2 = {
  id: 'maid2',
  name: '王城メイド隊 後編　黒薔薇のクロエ', short: 'メイド隊 後編',
  start: '2026-11-23', end: '2027-01-10',
  currency: '黒薔薇のブローチ',
  element: 'dark',
  desc: '魔物は王城の地下からあふれ出していた。お嬢様を守り、ひとり地下回廊に残った護衛メイド・クロエを救い出せ！',
  story: 'event-maid2',
  stages: [
    {
      id: 'K-1', type: 'event', name: '王城の地下回廊', chapter: '王城メイド隊 後編', unlockAfter: 'M-1', lockText: '前編のM-1クリアで解放',
      brief: '暗い地下回廊に魔物がひしめいています。黒薔薇のブローチを集めて、クロエの欠片と交換しましょう。',
      lives: 10, mana: 15, hpScale: 1.8, reward: 50, exp: 700, eventPoints: 40, recLv: 14,
      map: [
        '....S....',
        '....#....',
        '.x..#..x.',
        '.####....',
        '.#.......',
        '.#..x....',
        '.######..',
        '......#..',
        '.x....#.x',
        '..#####..',
        '..#......',
        '..#...x..',
        '..G......',
      ],
      waves: [
        { t: 3, e: 'goblin', n: 5, gap: 1.6 },
        { t: 14, e: 'bogSlime', n: 4, gap: 1.8 },
        { t: 24, e: 'skeleton', n: 2, gap: 4 },
        { t: 32, e: 'wraith', n: 4, gap: 1.5 },
        { t: 42, e: 'darkMage', n: 3, gap: 2.5 },
        { t: 52, e: 'skeleton', n: 3, gap: 3 },
      ],
    },
    {
      id: 'K-2', type: 'event', name: '封じられた宝物庫【上級】', chapter: '王城メイド隊 後編', unlockAfter: 'K-1',
      brief: '宝物庫の奥から魔物が湧き出しています。左右の通路から敵が合流します。黒薔薇のブローチが2倍もらえます。',
      lives: 10, mana: 17, hpScale: 2.2, reward: 80, exp: 1000, eventPoints: 80, recLv: 20,
      map: [
        'S.......S',
        '#.......#',
        '#..x.x..#',
        '###...###',
        '..#...#..',
        '..##.##..',
        '...###...',
        '.x..#..x.',
        '....#....',
        '..###....',
        '..#...x..',
        '..###....',
        '....G....',
      ],
      waves: [
        { t: 3, e: 'goblin', n: 4, gap: 1.5, s: 0 },
        { t: 5, e: 'bogSlime', n: 4, gap: 1.6, s: 1 },
        { t: 16, e: 'skeleton', n: 2, gap: 4, s: 0 },
        { t: 20, e: 'wraith', n: 4, gap: 1.4, s: 1 },
        { t: 32, e: 'darkMage', n: 3, gap: 2.5, s: 0 },
        { t: 40, e: 'skeleton', n: 3, gap: 3, s: 1 },
        { t: 50, e: 'wraith', n: 5, gap: 1.2, s: 0 },
        { t: 56, e: 'goblin', n: 6, gap: 1, s: 1 },
      ],
    },
  ],
  shop: [
    { id: 'chloe', name: '★4 クロエの欠片（加入／本来の力を取り戻す）', char: 'chloe', cost: 200, limit: 5 },
    { id: 'st100', name: '魔晶石 ×100', reward: { stones: 100 }, cost: 120, limit: 5 },
    { id: 'bk1k',  name: '経験の書 ×1000', reward: { crystals: 1000 }, cost: 40, limit: 10 },
  ],
};
// 開催するイベントの一覧（複数を同時に開催できる）
TD.EVENTS = [TD.EVENT, TD.EVENT_MAID, TD.EVENT_MAID2];
TD.eventOf = st => TD.EVENTS.find(e => e.stages.includes(st)) || TD.EVENT;


// ========== キャラの個性（特性） ==========
// キャラ定義に traits: ['fastRedeploy'] のように書くと、その特性を持つ。
TD.TRAITS = {
  fastRedeploy: { name: '高速再配置', icon: '⚡', desc: '再配置までの待ち時間が半分になる', redeployMult: 0.5 },
};

// 撤退・再配置のルール
TD.RETREAT = {
  minCooldown: 5,   // 撤退時の待ち時間の下限（秒）
  refundRate: 0.5,  // 撤退時に戻るマナの割合
};

// 特性を反映した基本の再配置時間（やられた時はこの時間）
TD.redeployTime = function (def) {
  let t = def.redeploy;
  for (const k of def.traits || []) if (TD.TRAITS[k] && TD.TRAITS[k].redeployMult) t *= TD.TRAITS[k].redeployMult;
  return t;
};
// 撤退時の待ち時間：HPが多く残っているほど短い（下限あり）
//   待ち時間 = max(下限, 基本時間 × (1 − 残りHPの割合))
TD.retreatCooldown = function (def, hpRatio) {
  const r = Math.max(0, Math.min(1, hpRatio));
  return Math.max(TD.RETREAT.minCooldown, TD.redeployTime(def) * (1 - r));
};

// ========== 副官 ==========
// 出撃メンバーの1人目は「召喚士の副官」。ステータス補正を受け、ホーム画面に表示される。
// 副官以外のメンバーは、★の合計が starCap 以下になるようにしか編成できない。
TD.ADJUTANT = { statMult: 1.2, costDown: 5, starCap: 22 };
TD.partyStars = party => party.slice(1).reduce((a, id) => a + (TD.CHARS[id] ? TD.CHARS[id].rarity : 0), 0);
// ★6の人数の制限はなし（★の合計の上限だけ）
TD.partyValid = party => party.length > 0 && TD.partyStars(party) <= TD.ADJUTANT.starCap;
// 編成できない理由（なければ空文字）
TD.partyProblem = party => TD.partyStars(party) > TD.ADJUTANT.starCap ? `副官以外の★の合計が${TD.partyStars(party)}で、上限${TD.ADJUTANT.starCap}を超えています` : '';

// ========== 古代の英雄の欠片 ==========
// 勝利したステージで落ちる。後半のステージほど多い。30個で召喚、50/70/90/100個で顕現1〜4（召喚の儀で選んだ時に進む）
TD.ANCIENT = {
  hero: 'rin',
  need: [30, 50, 70, 90, 100],     // [加入, 突破1, 突破2, 突破3, 突破4]
  // 章ごとの基本の落ちる数 [最小, 最大]。第1・2章は50%の確率で1個
  byChapter: { 1: [0, 1], 2: [0, 1], 3: [1, 2], 4: [1, 2], 5: [2, 3], 6: [2, 3] },   // 6＝第二部
};
TD.ancientDrop = function (st, stars) {
  const ch = st.part >= 2 ? 6 : +String(st.id)[0];
  let [lo, hi] = TD.ANCIENT.byChapter[ch] || [1, 2];   // デイリー・イベントは1〜2個
  let n = lo + Math.floor(Math.random() * (hi - lo + 1));
  if (st.waves && st.waves.some(w => TD.ENEMIES[w.e].boss)) n++;   // ボス戦 +1
  if (stars === 3) n++;                                             // ★3クリア +1
  return n;
};
// 集めた数から、加入済みなら到達している限界突破の回数
TD.ancientLb = frags => TD.ANCIENT.need.slice(1).filter(n => frags >= n).length;

// ========== 状態異常：毒 ==========
// 敵の毒：たまった数で段階が変わる（ボスも同じ。毒は防御を無視する）
//   1〜4   毒   ：毎秒 最大HP × 0.07% × 毒の数
//   5〜9   伝染 ：毎秒 最大HP × 0.1% × 毒の数。さらに毎秒、周り spreadRange マスの敵に毒を1つうつす
//   10     猛毒 ：毎秒 最大HP × 1%（伝染も続く）
// 攻撃が途切れて dur 秒たつと、毒はすべて消える
TD.POISON = { maxStacks: 10, dur: 5, spreadAt: 5, toxicAt: 10, rate: 0.0007, spreadRate: 0.001, toxicRate: 0.01, spreadRange: 1, spreadEvery: 1 };
TD.poisonRate = n => n >= TD.POISON.toxicAt ? TD.POISON.toxicRate : n >= TD.POISON.spreadAt ? TD.POISON.spreadRate * n : TD.POISON.rate * n;
// ========== ユニークスキル（編成）：出撃メンバーにいるだけで有効・重ねがけ可 ==========
// filter（属性・職業）つきの効果は、当てはまる味方にだけ効く
// filter.role / filter.element は1つ、または配列（いずれかに当てはまれば対象）
const fxIn = (v, x) => Array.isArray(v) ? v.includes(x) : v === x;
TD.fxMatch = (f, def) => !f || ((!f.element || fxIn(f.element, def.element)) && (!f.role || fxIn(f.role, def.role)));
// ユニークスキル（編成効果）は1つの効果、または effects に複数の効果を持てる
TD.fxList = p => p ? (p.effects || [p]) : [];
TD.partyEffects = function (party, def) {
  const fx = { atk: 0, def: 0, hp: 0, mana: 0, exp: 0, stones: 0, enemySlow: 0 };
  for (const id of party) {
    for (const p of TD.fxList(TD.CHARS[id] && TD.CHARS[id].partyFx)) {
      if (p.filter && !(def && TD.fxMatch(p.filter, def))) continue; // 対象がしぼられた効果は、def を渡したときだけ数える
      fx[p.type] += p.add;
    }
  }
  // 相方と共に編成されている時の強化（アカネ・シズク、シエル・クロエ）
  const du = def && def.unique;
  if (du && du.partner && party.includes(du.partner)) { fx.atk += TD.duoAtk(du, def.lb) || 0; fx.hp += du.hp || 0; fx.def += du.def || 0; }
  return fx;
};
// アカネ・シズク：顕現するほど連携が強くなる（攻撃力アップと、同時に当たる数）
TD.duoAtk = (du, lb) => du.atkByLb ? du.atkByLb[Math.min(lb || 0, du.atkByLb.length - 1)] : du.atk;
TD.duoCount = (du, lb) => du.countByLb ? du.countByLb[Math.min(lb || 0, du.countByLb.length - 1)] : du.count;
// 常時スキル・相方の効果で増えるブロック数
TD.blockBonus = function (d, party) {
  const pv = d.passive, du = d.unique;
  return (pv ? (pv.type === 'block' ? pv.add : 0) + (pv.blockAdd || 0) : 0)
    + (du && du.type === 'duoGuard' && party && party.includes(du.partner) ? du.blockAdd : 0);
};
TD.partyEffectsText = function (party) {
  const a = [], names = { atk: '攻撃', def: '防御', hp: '最大HP' };
  const sum = {};
  const nm = (v, f) => [].concat(v).map(f).join('、');
  for (const id of party) {
    for (const p of TD.fxList(TD.CHARS[id] && TD.CHARS[id].partyFx)) {
      const who = p.filter ? (p.filter.element ? nm(p.filter.element, e => TD.ELEMENTS[e].name) + '属性' : nm(p.filter.role, r => TD.ROLES[r].name)) : '';
      const key = who + '|' + p.type + '|' + (p.label || '');
      sum[key] = (sum[key] || 0) + p.add;
    }
  }
  for (const [key, v] of Object.entries(sum)) {
    const [who, type, label] = key.split('|');
    if (type === 'mana') a.push(`開始マナ+${v}`);
    else if (type === 'exp') a.push(`経験の書+${Math.round(v * 100)}%`);
    else if (type === 'stones') a.push(`魔晶石+${Math.round(v * 100)}%`);
    else if (type === 'enemySlow') a.push(`敵の移動速度-${Math.round(v * 100)}%`);
    else a.push(`${who ? who + 'の' : ''}${label || names[type]}+${Math.round(v * 100)}%`);
  }
  for (const id of party) { const u = TD.CHARS[id] && TD.CHARS[id].unique; if (u && u.party) a.push(u.short); }
  const dark = party.filter(id => TD.CHARS[id] && TD.CHARS[id].unique && TD.CHARS[id].unique.type === 'darkPoison');
  if (dark.length) a.push(`毒（${dark.map(id => TD.CHARS[id].name).join('・')}）`);
  return a.join('・');
};

// 2回目以降のクリアでもらえる魔晶石（本編ステージ）。★3でクリアすると多くもらえる
TD.REPEAT_REWARD = { base: 30, star3: 40 };

// ========== ルール確認：発動スキルと常時スキルはどちらか1つだけ ==========
for (const [id, d] of Object.entries(TD.CHARS)) {
  if (!!d.skill === !!d.passive) console.warn(`[データ] ${d.name}（${id}）は発動スキルと常時スキルのどちらか1つだけを持つ必要があります`);
}
// ユニークスキルの一覧（編成効果・特性・個別の効果）
// トリオ：3人とも出撃メンバーにいる時だけ、それぞれの trio の効果が有効になる
TD.TRIOS = {
  frostflame: { name: '氷影の炎', members: ['celes', 'nox', 'karin'] },
};
TD.trioActive = (d, party) => !!(d && d.trio && TD.TRIOS[d.trio.id].members.every(m => party.includes(m)));
TD.uniquesOf = function (d) {
  const a = [];
  if (d.trio) a.push({ name: d.trio.name, desc: d.trio.desc, note: '' });
  if (d.partyFx) a.push({ name: d.partyFx.name, desc: d.partyFx.desc, note: '重ねがけ可' });
  for (const k of d.traits || []) if (TD.TRAITS[k]) a.push({ name: TD.TRAITS[k].name, icon: TD.TRAITS[k].icon, desc: TD.TRAITS[k].desc, note: '' });
  if (d.unique) a.push({ name: d.unique.name, desc: d.unique.desc, note: '' });
  return a;
};

// ========== テスト用の隠しコマンド ==========
// 召喚画面の召喚陣（バナー）を3秒以内に7回タップすると、テスト用メニューが開く。
// 公開時に無効にしたい場合は false にする。
TD.DEBUG_COMMANDS = true;

// ★4は「力型（power）」か「技型（tech）」のどちらか。技型はユニークスキルを持つ
for (const [id, d] of Object.entries(TD.CHARS)) {
  if (d.rarity === 4 && !['power', 'tech'].includes(d.kind)) console.warn(`[データ] ★4の${d.name}（${id}）に kind（power/tech）がありません`);
  if (d.kind === 'tech' && !d.unique && !d.partyFx && !d.trio) console.warn(`[データ] 技型の${d.name}（${id}）にユニークスキルがありません`);
}
TD.KIND_LABEL = { power: '力型', tech: '技型' };

// ルール確認：攻撃間隔は職業ごとに固定
for (const [id, d] of Object.entries(TD.CHARS)) {
  if (d.interval !== TD.ROLE_INTERVAL[d.role]) console.warn(`[データ] ${d.name}（${id}）の攻撃間隔が職業の値（${TD.ROLE_INTERVAL[d.role]}秒）と違います`);
}

// イベント入手キャラ：召喚には出ない
TD.eventCharSource = id => TD.EVENTS.find(e => e.shop.some(it => it.char === id));
