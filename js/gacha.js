// 召喚の儀のロジック。ゲーム内通貨「魔晶石」のみを使用する。
// 世界観：召喚士は、大陸に散った「英雄の魂の欠片」を召喚陣に呼び寄せる。
//   ・その英雄の最初の欠片 → 英雄が仲間になる
//   ・2つ目以降の欠片     → 英雄の力が高まる（限界突破、最大4回）
// 1人の英雄の欠片は「1＋限界突破の最大回数」個。すべて集まった英雄の欠片はもう現れない。
// あるレアリティの欠片が尽きたら、そのレアリティは現れず、残りのレアリティで確率を分け直す。
// すべての欠片が集まったら、召喚はできなくなる。
window.TD = window.TD || {};

TD.Gacha = {
  pool(rarity) {
    const c = id => TD.CHARS[id];   // 召喚に出ない：イベント限定・古代の英雄・闇の配下・外伝の神・隠された英雄
    return Object.keys(TD.CHARS).filter(id => c(id).rarity === rarity && !c(id).eventOnly && !c(id).ancient && !c(id).dark && !c(id).gaiden && !c(id).secret && !c(id).storyChar);
  },

  // その英雄の欠片がすべて集まったか（限界突破が最大）
  maxed(save, id) {
    return !!(save && save.chars && save.chars[id] && save.chars[id].lb >= TD.GROWTH.maxLB);
  },
  // まだ欠片が残っている英雄
  activePool(save, rarity) {
    return this.pool(rarity).filter(id => !this.maxed(save, id));
  },
  // 英雄1人あたり、まだ集まっていない欠片の数
  fragmentsLeftOf(save, id) {
    const G = TD.GROWTH;
    if (!save || !save.owned || !save.owned.includes(id)) return 1 + G.maxLB;
    return Math.max(0, G.maxLB - (save.chars[id] ? save.chars[id].lb : 0));
  },
  // 全体でまだ集まっていない欠片の数（これが0なら召喚できない）
  fragmentsLeft(save) {
    return Object.keys(TD.CHARS).filter(id => !TD.CHARS[id].eventOnly && !TD.CHARS[id].ancient && !TD.CHARS[id].dark && !TD.CHARS[id].gaiden && !TD.CHARS[id].secret && !TD.CHARS[id].storyChar).reduce((a, id) => a + this.fragmentsLeftOf(save, id), 0);
  },

  // 欠片が残っているレアリティだけで、出やすさを分け直す
  rarityRates(save) {
    const base = TD.GACHA.rates, out = {};
    const live = [5, 4, 3].filter(r => this.activePool(save, r).length);
    const sum = live.reduce((a, r) => a + base[r], 0);
    for (const r of live) out[r] = base[r] / sum;
    return out;
  },

  // 英雄ごとの出やすさ（召喚の理の画面用）
  rateTable(banner, save) {
    const rr = this.rarityRates(save), rows = [];
    for (const r of [5, 4, 3]) {
      if (!rr[r]) continue;
      const ids = this.activePool(save, r);
      for (const id of ids) rows.push({ id, rarity: r, rate: rr[r] / ids.length });
    }
    return rows;
  },

  rollRarity(save, minRarity) {
    const rr = this.rarityRates(save);
    let live = [5, 4, 3].filter(r => rr[r]);
    if (minRarity) { const hi = live.filter(r => r >= minRarity); if (hi.length) live = hi; }
    const sum = live.reduce((a, r) => a + rr[r], 0);
    let x = Math.random() * sum;
    for (const r of live) { if ((x -= rr[r]) < 0) return r; }
    return live[live.length - 1];
  },

  pickChar(banner, rarity, save) {
    const ids = this.activePool(save, rarity);
    return ids.length ? ids[Math.floor(Math.random() * ids.length)] : null;
  },

  // 英雄の欠片がすべて出た後は、古代の英雄（リン）の欠片が1つずつ出る。それも出きったら、隠された英雄が1人だけ出る
  ancientLeft(save) {
    const max = TD.ANCIENT.need[TD.ANCIENT.need.length - 1];
    return Math.max(0, max - ((save.ancient && save.ancient.frags) || 0));
  },
  // 隠された英雄：時の欠片を100個集めると、本来の力を取り戻した姿で現れる（召喚の儀でしか手に入らない）
  secretLeft(save) {
    const id = TD.SECRET_HERO;
    if (!id || !TD.CHARS[id] || (save.owned || []).includes(id)) return 0;
    return Math.max(0, TD.SECRET_NEED - (save.secretFrags || 0));
  },
  // 今の召喚で何が出るか：hero（英雄の欠片）→ ancient（古代の英雄の欠片）→ secret（隠された英雄）→ done
  phase(save) {
    return this.fragmentsLeft(save) > 0 ? 'hero' : this.ancientLeft(save) > 0 ? 'ancient' : this.secretLeft(save) > 0 ? 'secret' : 'done';
  },
  remaining(save) { return this.fragmentsLeft(save) + this.ancientLeft(save) + this.secretLeft(save); },

  // 召喚できるか。できない場合は理由を返す
  canPull(save, n) {
    const G = TD.GACHA, cost = n === 10 ? G.ten : G.single * n, left = this.remaining(save);
    if (left <= 0) return { ok: false, reason: 'complete' };
    if (left < n) return { ok: false, reason: 'few' };
    if (save.stones < cost) return { ok: false, reason: 'stones' };
    return { ok: true, cost };
  },

  // n 回召喚して結果を save に反映する。召喚できなければ null。
  pull(save, banner, n) {
    const chk = this.canPull(save, n);
    if (!chk.ok) return null;
    save.stones -= chk.cost;
    const results = [];
    for (let i = 0; i < n; i++) {
      const ph = this.phase(save);
      if (ph === 'ancient') {   // 古代の英雄の欠片を1つ
        save.totalPulls++;
        save.ancient = save.ancient || { frags: 0 };
        save.ancient.frags++;
        results.push({ ancient: 1, rarity: 6, total: save.ancient.frags });
        continue;
      }
      if (ph === 'secret') {    // 時の欠片を1つ。100個目で隠された英雄が現れる
        save.totalPulls++;
        save.secretFrags = (save.secretFrags || 0) + 1;
        if (save.secretFrags >= TD.SECRET_NEED) {
          const r = this.grant(save, TD.SECRET_HERO);
          save.chars[TD.SECRET_HERO].lb = TD.GROWTH.maxLB;   // 最初から本来の力を取り戻している（Lv60まで上げられる）
          r.secret = true;
          results.push(r);
        } else results.push({ timeFrag: 1, rarity: 6, total: save.secretFrags });
        continue;
      }
      // 10回召喚では、★4以上の欠片が必ず1つ含まれる（★4以上の欠片が残っていれば）
      const needHigh = n === 10 && i === 9 && !results.some(r => r.rarity >= 4);
      const rarity = this.rollRarity(save, needHigh ? 4 : 0);
      save.totalPulls++;
      const id = this.pickChar(banner, rarity, save);
      results.push(this.grant(save, id));
    }
    return results;
  },

  // 欠片を受け取る：新たな英雄 / 限界突破
  grant(save, id) {
    const d = TD.CHARS[id], G = TD.GROWTH, res = { id, rarity: d.rarity };
    if (!save.owned.includes(id)) {
      save.owned.push(id);
      save.chars[id] = { lv: 1, lb: 0 };
      res.isNew = true;
    } else if (save.chars[id].lb < G.maxLB) {
      save.chars[id].lb++;
      res.limitBreak = save.chars[id].lb;
    } else {
      // 通常は起こらない（欠片が集まりきった英雄は現れない）。イベント交換所などで重複した場合のみ。
      const s = G.dupStones[d.rarity];
      save.stones += s;
      res.converted = s;
    }
    return res;
  },
};

// 隠された英雄：すべての欠片（英雄・古代の英雄）を集めた後、召喚の儀で1人だけ現れる。
// キャラを作ったら、そのキャラID（TD.CHARS のキー）をここに入れる。null の間は何も出ない。
// キャラには secret: true を付けると、召喚の確率表や通常の召喚に出なくなる。
TD.SECRET_HERO = null;   // 新しい隠しキャラを作ったら、そのキャラIDを入れる（クレアは第三部のストーリーで仲間になるキャラに変更）
TD.SECRET_NEED = 100;        // 必要な時の欠片の数
TD.SECRET_VOICES = [30, 60, 90];   // この数に届いたら、声だけのショートストーリーが流れる（story.js の secret-30 など。新しい隠しキャラ用に書き直す）
