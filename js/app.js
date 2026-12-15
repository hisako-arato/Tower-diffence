// 画面遷移・ホーム・編成/育成・召喚・ステージ選択・設定
window.TD = window.TD || {};

// 丸いバストアップ（silhouette=true で未所持のシルエット表示）
TD.portraitHTML = function (id, big, silhouette) {
  const d = TD.CHARS[id];
  return `<span class="pt el-${d.element} r${d.rarity}${d.dark ? ' pillar' : ''}${big ? ' big' : ''}${silhouette ? ' silhouette' : ''}"><span class="pt-art">${TD.charArtHTML(id, 'bust')}</span><i>${TD.ROLES[d.role].glyph}</i></span>`;
};
// 全身の立ち絵
TD.fullArtHTML = function (id, silhouette) {
  const d = TD.CHARS[id];
  return `<span class="full-art el-${d.element} r${d.rarity}${silhouette ? ' silhouette' : ''}">${TD.charArtHTML(id, 'full')}</span>`;
};
TD.starsHTML = (n, max = 5) => `<span class="stars">${'★'.repeat(n)}<span class="off">${'★'.repeat(Math.max(0, max - n))}</span></span>`;
TD.elemChip = el => `<span class="chip el-${el}">${TD.ELEMENTS[el].name}</span>`;
TD.lbHTML = lb => `<span class="lb">${'◆'.repeat(lb)}<span class="off">${'◆'.repeat(TD.GROWTH.maxLB - lb)}</span></span>`;

(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let save = TD.Save.load();
  // 分岐ができる前に第3章以降を進めていたデータは、「王として進む」を選んだことにする
  if (!save.route && TD.STAGES.some(st => st.route === 'king' && (save.cleared[st.id] || save.story[st.id + '-pre']))) save.route = 'king';
  TD.prefs = save.opts;
  let battle = null, currentStage = null;
  let partyCtx = null;   // 編成画面を第二部のステージから開いた時、そのステージ
  let saveWarned = false;
  const persist = () => {
    TD.prefs = save.opts;
    const ok = TD.Save.store(save);
    if (!ok && !saveWarned) {
      saveWarned = true;
      setTimeout(() => alertBox('このブラウザではデータを保存できません（プライベートブラウズ等）。閉じると最初からになります。通常モードで開くか、ホーム画面に追加したアプリで遊んでください。'), 600);
    }
    return ok;
  };
  const owns = id => save.owned.includes(id);

  // ---------- 共通 ----------
  function show(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id));
    if (id === 'screen-home') renderHome();
    if (id === 'screen-stages') renderStages();
    if (id !== 'screen-party') $('#char-sheet').classList.remove('show');
    if (id !== 'screen-party' && partyCtx) { const st = partyCtx; partyCtx = null; if (id === 'screen-stages') setTimeout(() => openBrief(st), 0); }
    if (id === 'screen-party') renderParty();
    if (id === 'screen-summon') { summonFeat = null; renderSummon(); }
    if (id === 'screen-story') renderStoryList();
    if (id === 'screen-mission') renderMissions();
  }
  document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.go === 'screen-stages' && b.closest('#screen-home')) openQuest([]);   // ホームから入るとトップから
    else show(b.dataset.go);
  }));

  function modal(html, cls = '') {
    const m = $('#modal');
    m.querySelector('.modal-body').innerHTML = html;
    m.querySelector('.modal-body').className = 'modal-body ' + cls;
    m.classList.add('show');
    return m.querySelector('.modal-body');
  }
  function closeModal() { $('#modal').classList.remove('show'); }
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal' && !$('#modal .modal-body').classList.contains('locked')) closeModal(); });

  function updateCurrency() {
    document.querySelectorAll('.stones-val').forEach(e => e.textContent = save.stones);
    document.querySelectorAll('.crystals-val').forEach(e => e.textContent = save.crystals);
  }

  // 通貨表示をタップすると用途を説明する
  document.querySelectorAll('[data-cur]').forEach(b => b.addEventListener('click', () => {
    const books = b.dataset.cur === 'books';
    const body = modal(
      `<div class="cur-help"><div class="ch-icon">${books ? '<i class="expbook big"></i>' : '<i class="gem big"></i>'}</div>` +
      `<div class="ch-name">${books ? '経験の書' : '魔晶石'}<small class="cur-label ${books ? 'grow' : 'summon'}">${books ? '育成用' : '召喚用'}</small></div>` +
      `<p>${books
        ? 'キャラのレベルアップに使う本です。<br>ステージクリアで毎回手に入ります。デイリークエスト「古代の書庫」ならたくさん集められます。'
        : '英雄の召喚に使う魔法の石です。<br>初回クリア報酬・ミッション（毎日のログイン報酬を含む）・イベント交換所で手に入ります。'}</p>` +
      `<div class="ch-own">所持数 <b>${books ? save.crystals : save.stones}</b></div></div>` +
      `<div class="btn-row"><button class="btn primary">閉じる</button></div>`);
    body.querySelector('button').onclick = closeModal;
  }));

  function alertBox(text) {
    const body = modal(`<p class="alert-text">${esc(text)}</p><div class="btn-row"><button class="btn primary">OK</button></div>`);
    body.querySelector('button').onclick = closeModal;
  }

  // ---------- ホーム ----------
  let lineIdx = 0;
  function renderHome() {
    updateCurrency();
    renderAdjutant();
    applyNavi();
    const cleared = Object.keys(save.cleared).length;
    $('#home-name').textContent = save.playerName || '召喚士';
    $('#btn-install').hidden = !installPrompt;
    const curIdx = TD.STAGES.findIndex(st => !save.cleared[st.id]);
    const curCh = (TD.STAGES[curIdx] || TD.STAGES[TD.STAGES.length - 1]).chapter;
    const chStages = TD.STAGES.filter(st => st.chapter === curCh);
    const chCleared = chStages.filter(st => save.cleared[st.id]).length;
    $('#home-progress').textContent = `${curCh.split(' ')[0]} 進行度 ${chCleared}/${chStages.length}・英雄 ${save.owned.length}/${Object.keys(TD.CHARS).length}`;
    if (TD.Live.ensureDaily(save)) persist();
    const n = TD.Live.claimableCount(save), badge = $('#mission-badge');
    badge.textContent = n; badge.hidden = !n;
    const evb = $('#home-event'), actives = activeEvents(), ev = actives[0];
    evb.hidden = !ev;
    if (ev) evb.innerHTML = `<span class="he-tag">EVENT${actives.length > 1 ? ' ×' + actives.length : ''}</span><span class="he-name">${esc(ev.name)}</span><span class="he-left">あと${TD.Live.eventDaysLeft(ev)}日</span>`;
  }
  // アプリを開いたまま日付が変わった場合も、デイリーミッション（ログイン報酬）を更新する
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && $('#screen-home').classList.contains('active')) renderHome();
  });
  // 案内役：第二部 第3章の冒頭でルミナが去った後は、リン
  // 案内役：はじめはルミナ。第二部 第3章の冒頭でルミナが去った後はリン、第三部が始まった後はクレア
  const NAVI = {
    lumina: { lines: () => TD.NAVI_LINES, name: 'ルミナ', label: '精霊ルミナ' },
    rin: { id: () => TD.ANCIENT.hero, lines: () => TD.NAVI_LINES_RIN, name: 'リン', label: '英雄王リン' },
    claire: { id: () => 'kurena', lines: () => TD.NAVI_LINES_CLAIRE, name: 'クレア', label: '時の魔女クレア' },
  };
  const naviWho = () => save.story['Ⅲ1-1-pre'] ? 'claire' : save.story['Ⅱ3-1-pre'] && owns(TD.ANCIENT.hero) ? 'rin' : 'lumina';
  const rinNavi = () => naviWho() !== 'lumina';
  const naviLines = () => NAVI[naviWho()].lines();
  const miniNavi = () => { const w = NAVI[naviWho()]; return w.id ? `<span class="mini-navi rin">${TD.portraitHTML(w.id())}</span>` : '<span class="mini-navi"></span>'; };
  let naviSvg = null;
  function applyNavi() {
    const n = $('#navi'), who = naviWho(), w = NAVI[who];
    if (naviSvg == null) naviSvg = n.innerHTML;
    if (n.dataset.who === who) return;
    n.dataset.who = who;
    n.classList.toggle('rin', !!w.id);
    n.innerHTML = w.id ? TD.portraitHTML(w.id(), true) : naviSvg;
    n.setAttribute('aria-label', w.label);
    $('.navi-name').textContent = w.name;
    naviSay(naviLines()[0]);
  }
  function naviSay(text) {
    const b = $('#navi-bubble');
    b.textContent = text.replace(/\{name\}/g, save.playerName || '召喚士');
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
  }
  // ---------- 副官（ホーム） ----------
  let adjLine = 0;
  function renderAdjutant() {
    const id = save.party[0], box = $('#adjutant'), plate = $('#adj-plate');
    if (!id) { box.innerHTML = ''; plate.innerHTML = ''; return; }
    if (box.dataset.id !== id) { box.innerHTML = TD.fullArtHTML(id); box.dataset.id = id; }
    const d = TD.CHARS[id];
    plate.innerHTML = `<span class="ap-tag">副官</span><span class="ap-title">${esc(d.title)}</span><span class="ap-name">${esc(d.name)}</span>${TD.starsHTML(d.rarity, 0)}<span class="ap-lv">Lv${save.chars[id].lv}</span>`;
  }
  $('#adjutant').addEventListener('click', () => {
    const id = save.party[0]; if (!id) return;
    const d = TD.CHARS[id], lines = [d.lines.deploy, d.lines.skill].filter(Boolean);
    const b = $('#navi-bubble');
    b.textContent = `${d.name}「${lines[adjLine++ % lines.length]}」`;
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    const a = $('#adjutant'); a.classList.remove('poke'); void a.offsetWidth; a.classList.add('poke');
  });

  $('#navi').addEventListener('click', () => {
    lineIdx = (lineIdx + 1) % naviLines().length;
    naviSay(naviLines()[lineIdx]);
    const n = $('#navi');
    n.classList.remove('poke'); void n.offsetWidth; n.classList.add('poke');
  });
  $('#btn-settings').addEventListener('click', openSettings);

  function checkGift(next) {
    if (save.giftReceived) { next && next(); return; }
    save.giftReceived = true;
    save.stones += TD.GACHA.starterGift;
    persist();
    updateCurrency();
    const body = modal(
      `<div class="gift"><div class="gift-title">${esc(save.playerName || '召喚士')}さまへの贈り物</div>` +
      `<div class="gift-item"><i class="gem big"></i>魔晶石 ×${TD.GACHA.starterGift}</div>` +
      `<p>結界の精霊ルミナより。<br>「召喚」で新たな英雄を呼び出しましょう！</p></div>` +
      `<div class="btn-col"><button class="btn primary" data-act="summon">召喚へ</button><button class="btn ghost" data-act="close">あとで</button></div>`, 'locked');
    body.querySelector('[data-act=summon]').onclick = () => { closeModal(); show('screen-summon'); };
    body.querySelector('[data-act=close]').onclick = () => { closeModal(); next && next(); };
  }

  // ---------- ミッション ----------
  let missionTab = 'daily';
  function renderMissions() {
    updateCurrency();
    const list = missionTab === 'daily' ? TD.Live.dailyList(save) : TD.Live.achList(save);
    document.querySelectorAll('#mission-tabs [data-mt]').forEach(b => {
      b.classList.toggle('on', b.dataset.mt === missionTab);
      const n = (b.dataset.mt === 'daily' ? TD.Live.dailyList(save) : TD.Live.achList(save)).filter(x => x.done && !x.claimed).length;
      b.querySelector('em').textContent = n || '';
    });
    const sorted = [...list].sort((a, b) => (a.claimed - b.claimed) || (b.done - a.done));
    $('#mission-list').innerHTML = (missionTab === 'daily' ? `<div class="small">毎日0時にリセットされます</div>` : '') +
      sorted.map(x => `<div class="mission${x.claimed ? ' claimed' : x.done ? ' done' : ''}">` +
        `<div class="ms-body"><div class="ms-name">${esc(x.m.name)}</div>` +
        `<div class="ms-bar"><i style="width:${x.cur / x.m.goal * 100}%"></i></div>` +
        `<div class="ms-meta"><span>${x.cur}/${x.m.goal}</span><span>${x.m.reward.stones ? '<i class="gem"></i>' : '<i class="expbook"></i>'} ×${x.m.reward.stones || x.m.reward.crystals}</span></div></div>` +
        `<button class="btn ${x.done && !x.claimed ? 'primary' : 'ghost'}" data-claim="${x.m.id}" ${x.done && !x.claimed ? '' : 'disabled'}>${x.claimed ? '受取済' : x.done ? '受け取る' : '未達成'}</button></div>`).join('');
    $('#mission-list').querySelectorAll('[data-claim]').forEach(b => b.onclick = () => {
      const r = TD.Live.claim(save, missionTab, b.dataset.claim);
      if (r) { persist(); renderMissions(); toast(`${TD.Live.rewardText(r)} を受け取りました`); }
    });
    $('#btn-claim-all').disabled = !list.some(x => x.done && !x.claimed);
  }
  document.querySelectorAll('#mission-tabs [data-mt]').forEach(b => b.addEventListener('click', () => { missionTab = b.dataset.mt; renderMissions(); }));
  $('#btn-claim-all').addEventListener('click', () => {
    const t = TD.Live.claimAll(save, missionTab);
    persist(); renderMissions();
    const text = TD.Live.rewardText(t);
    if (text) toast(`${text} を受け取りました`);
  });
  function toast(text) {
    const t = $('#app-toast');
    t.textContent = text;
    t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
  }

  // ---------- イベント ----------
  // 開催中のイベント：新しく始まったものが上。同じ開始日なら定義順（前編 → 後編）
  function activeEvents() { return TD.EVENTS.filter(e => TD.Live.eventActive(e)).sort((a, b) => b.start.localeCompare(a.start)); }
  function eventStageOpen(st) { return !st.unlockAfter || save.cleared[st.unlockAfter] > 0; }
  // ホームのイベントバナー → 最新の開催中イベントのメニューへ直接
  $('#home-event').addEventListener('click', () => {
    const actives = activeEvents();
    openQuest(actives.length ? [{ v: 'events' }, { v: 'event', ev: actives[0].id }] : []);
  });

  // ---------- ストーリー ----------
  const adv = new TD.Adv($('#adv'));
  function playStory(id, cb) {
    if (!TD.STORY[id]) { cb && cb(); return; }
    adv.play(id, save.playerName || '', () => {
      save.story[id] = true;
      persist();
      renderHome();
      // 4-5 のその後を見終えた時点でリンがいなければ、強制召喚イベント
      if (id === '4-5-post' && !owns(TD.ANCIENT.hero)) { checkForcedRin(cb); return; }
      if (TD.STORY[id].endroll) { endRoll(cb, TD.STORY[id].endroll); return; }
      if (id === 'Ⅱ2-5-post' && !save.route) { chooseRoute(cb); return; }
      const j = TD.STORY[id].join;
      if (j && !owns(j)) { joinDark(j, true, cb); return; }
      cb && cb();
    }, name => {
      // 名前を決めた時点でプロローグは「見た」ことにする（途中で閉じても再度聞かれない）
      save.playerName = name;
      if (id === 'prologue') save.story.prologue = true;
      persist();
      naviSay(naviLines()[0]);
    });
  }
  const storyFor = (st, kind) => { const id = `${st.id}-${kind}`; return TD.STORY[id] ? id : null; };

  function storyUnlockHint(id) {
    if (id === 'rin-join') return '古代の英雄を召喚すると解放';
    if (id.startsWith('rin-awaken-')) return `リンが本来の力を取り戻すと解放（顕現${id.slice(-1)}）`;
    if (id.startsWith('secret-')) return `召喚の儀で、時の欠片を${id.slice(7)}個集めると解放`;
    if (id.startsWith('event-')) return 'クエスト＞イベントから見られます（開催期間中）';
    const [a, b, kind] = id.split('-');
    if (kind && kind[0] === 'p' && kind !== 'pre' && kind !== 'post') return `ステージ${a}-${b}の戦いの途中で解放`;
    return kind === 'pre' ? `ステージ${a}-${b}に挑戦すると解放` : `ステージ${a}-${b}クリアで解放`;
  }
  function renderStoryList() {
    const list = $('#story-list');
    let html = '', ch = null;
    for (const id of TD.STORY_ORDER) {
      const ep = TD.STORY[id], read = !!save.story[id];
      if (ep.chapter !== ch) { ch = ep.chapter; html += `<div class="chapter-title">${TD.CHAPTERS[ch]}</div>`; }
      html += `<button class="story-item${read ? '' : ' locked'}" data-ep="${id}"><span class="si-title">${esc(ep.title)}</span>` +
        `<span class="si-sub">${read ? '▶ 再生' : '🔒 ' + storyUnlockHint(id)}</span></button>`;
    }
    html += `<div class="story-next">――「結界の守り手」第二部 完結――</div>`;
    list.innerHTML = html;
    list.querySelectorAll('[data-ep]').forEach(b => b.onclick = () => {
      const id = b.dataset.ep;
      if (save.story[id] || id === 'prologue' || TD.EVENTS.some(e => e.story === id && TD.Live.eventActive(e))) playStory(id, () => renderStoryList());
    });
  }

  // ---------- ステージ選択 ----------
  // ---------- 第二部の分岐（主ルート king ／ 外伝 lumina） ----------
  const finalCleared = r => save.cleared[TD.ROUTE_FINAL[r]] > 0;
  const otherRoute = r => r === 'king' ? 'lumina' : 'king';
  const routeOpen = r => save.route === r || finalCleared(otherRoute(r)) || finalCleared(r);
  function stageUnlocked(i) {
    const st = TD.STAGES[i];
    if (st.part === 3 && !(finalCleared('king') && finalCleared('lumina'))) return false;   // 第三部：第二部の二つの物語をクリアすると始まる
    if (st.route && !routeOpen(st.route)) return false;
    if (st.after) return save.cleared[st.after] > 0;
    return i === 0 || save.cleared[TD.STAGES[i - 1].id] > 0;
  }
  function lockHint(st) {
    if (st.part === 3 && !(finalCleared('king') && finalCleared('lumina'))) return '第二部の二つの物語（主ルート・外伝）をクリアすると解放';
    if (st.route && !routeOpen(st.route)) return save.route ? 'もう一方の物語をクリアすると解放' : 'Ⅱ2-5クリア後、物語の分かれ道で選ぶと解放';
    const i = TD.STAGES.indexOf(st);
    return `${st.after || TD.STAGES[i - 1].id}クリアで解放`;
  }
  // 次のステージ：同じルートの次。分かれ道（Ⅱ2-5）の次は、選んだルートの最初
  function nextStage(st) {
    const i = TD.STAGES.indexOf(st);
    if (i < 0) return null;
    if (st.id === 'Ⅱ2-5') return save.route ? TD.STAGES.find(s => s.route === save.route) : null;
    for (let j = i + 1; j < TD.STAGES.length; j++) if ((TD.STAGES[j].route || null) === (st.route || null)) return TD.STAGES[j];
    return null;
  }
  // 物語の分かれ道：選んだ後に2段階で確認する
  function chooseRoute(next) {
    const R = {
      king: { name: '王として進む', sub: '主ルート：主人公の物語', desc: '仮面を外した王として、千年前の約束――「永遠」を取り戻しに行く。' },
      lumina: { name: 'ルミナを追う', sub: '外伝：ルミナの物語', desc: '光の中へ消えた女神を追い、英雄たちとともに王を止める。' },
    };
    const pick = () => {
      const body = modal(`<div class="pause-title">物語の分かれ道</div><div class="route-lead">ここから先の第二部は、二つの物語に分かれます。<br>どちらの視点で進みますか？</div>` +
        Object.entries(R).map(([k, r]) => `<button class="route-card ${k}" data-r="${k}"><b>${r.name}</b><small>${r.sub}</small><span>${r.desc}</span></button>`).join('') +
        `<div class="route-note">もう一方の物語は、第二部をクリアすると遊べるようになります</div>`, 'locked');
      body.querySelectorAll('[data-r]').forEach(b => b.onclick = () => confirm1(b.dataset.r));
    };
    const confirm1 = r => {
      const body = modal(`<div class="pause-title">確認</div><p class="route-q">「${R[r].name}」（${R[r].sub}）を選びます。<br>この選択で良いですか？</p>` +
        `<div class="btn-row"><button class="btn ghost" data-act="back">選び直す</button><button class="btn primary" data-act="ok">はい</button></div>`, 'locked');
      body.querySelector('[data-act=back]').onclick = pick;
      body.querySelector('[data-act=ok]').onclick = () => confirm2(r);
    };
    const confirm2 = r => {
      const body = modal(`<div class="pause-title">最終確認</div><p class="route-q">もう一方の物語（${R[otherRoute(r)].sub}）は、<br>第二部をクリアするまで遊べません。<br><b>本当によろしいですか？</b></p>` +
        `<div class="btn-row"><button class="btn ghost" data-act="back">選び直す</button><button class="btn primary" data-act="ok">決定する</button></div>`, 'locked');
      body.querySelector('[data-act=back]').onclick = pick;
      body.querySelector('[data-act=ok]').onclick = () => { save.route = r; persist(); closeModal(); toast(`「${R[r].name}」を選びました`); renderHome(); next && next(); };
    };
    pick();
  }
  function stageItem(st, open, sub, lockText) {
    const el = document.createElement('button'), best = save.cleared[st.id] || 0;
    el.className = 'stage-item' + (open ? '' : ' locked') + (st.waves.some(w => TD.ENEMIES[w.e].boss) ? ' boss' : '') + (st.type ? ' ' + st.type : '');
    el.innerHTML = `<span class="st-id">${st.id}</span><span class="st-name">${esc(st.name)}<small>${sub}</small></span>` +
      `<span class="st-stars">${open ? TD.starsHTML(best, 3) : '🔒'}</span>`;
    if (!open && lockText) el.querySelector('small').textContent = lockText;
    if (open) el.addEventListener('click', () => openBrief(st));
    return el;
  }
  // ---------- クエスト選択（階層） ----------
  // qstack: 現在の階層。[] = トップ（ストーリー / デイリー / イベント）
  //   {v:'chapters'} → {v:'chapter', ch} / {v:'daily'} / {v:'events'} → {v:'event', ev} → {v:'evq'|'evshop', ev}
  let qstack = [];
  const chapters = () => [...new Set(TD.STAGES.map(st => st.chapter))];
  const evById = id => TD.EVENTS.find(e => e.id === id);
  function openQuest(stack) {
    qstack = stack.slice();
    // 階層ごとに履歴を積む（「戻る」ボタン・端末の戻る操作で1段ずつ戻れるように）
    history.replaceState({ q: 0 }, '');
    for (let i = 1; i <= qstack.length; i++) history.pushState({ q: i }, '');
    show('screen-stages');
  }
  function qpush(node) {
    qstack.push(node);
    history.pushState({ q: qstack.length }, '');
    renderStages();
    $('#stage-list').scrollTop = 0;
  }
  function qback() {
    if (!qstack.length) { show('screen-home'); return; }
    if (history.state && history.state.q === qstack.length) history.back();   // popstate で1段戻る
    else { qstack.pop(); renderStages(); }
  }
  window.addEventListener('popstate', () => {
    if (!$('#screen-stages').classList.contains('active') || $('#modal').classList.contains('show')) return;
    if (qstack.length) { qstack.pop(); renderStages(); }
  });
  $('#quest-back').addEventListener('click', qback);

  function chapterInfo(ch) {
    const sts = TD.STAGES.filter(st => st.chapter === ch);
    const first = TD.STAGES.indexOf(sts[0]);
    return { sts, open: stageUnlocked(first), cleared: sts.filter(st => save.cleared[st.id] > 0).length,
      stars: sts.reduce((a, st) => a + (save.cleared[st.id] || 0), 0) };
  }
  const PART_NAMES = ['', '第一部', '第二部', '第三部'];
  const PART_SUBS = ['', '結界の守り手', '王と神', '時の魔女'];
  // まだ見ていないストーリーがある章か（遊べるステージの前後のお話）
  const chapterUnread = i => i.open && i.sts.some(st => [storyFor(st, 'pre'), storyFor(st, 'post')].some(id => id && !save.story[id]) && (st === i.sts[0] || save.cleared[i.sts[i.sts.indexOf(st) - 1].id]));
  const storyNextText = () => finalCleared('king') && finalCleared('lumina') ? (save.cleared['Ⅲ5-5'] ? '――「結界の守り手」第三部 完結――' : '――「結界の守り手」第三部 最終章――') : '――「結界の守り手」第二部 完結――';
  function evShopReady(ev) {
    const es = TD.Live.eventState(save, ev);
    return ev.shop.some(it => (es.shop[it.id] || 0) < it.limit && es.pts >= it.cost);
  }
  function qcard(cls, title, sub, tag, onclick, locked) {
    const el = document.createElement('button');
    el.className = `q-card ${cls}${locked ? ' locked' : ''}`;
    el.innerHTML = `<span class="qc-title">${title}</span><span class="qc-sub">${sub}</span>${tag ? `<span class="qc-tag">${tag}</span>` : ''}<span class="qc-arrow">${locked ? '🔒' : '›'}</span>`;
    if (!locked) el.onclick = onclick;
    return el;
  }
  function eventHeadHTML(ev) {
    const es = TD.Live.eventState(save, ev), active = TD.Live.eventActive(ev);
    const [main, subt] = ev.name.split('　');
    return `<div class="event-head el-${ev.element}"><div class="eh-name">${esc(main)}</div>${subt ? `<div class="eh-sub">${esc(subt)}</div>` : ''}` +
      `<div class="eh-period">${ev.start.replace(/-/g, '/')} 〜 ${ev.end.replace(/-/g, '/')}${active ? `（あと${TD.Live.eventDaysLeft(ev)}日）` : '（終了しました）'}</div>` +
      `<p>${esc(ev.desc)}</p><div class="eh-pts"><i class="star"></i> ${esc(ev.currency)} <b>${es.pts}</b></div></div>`;
  }

  function renderStages() {
    updateCurrency();
    TD.Live.ensureDaily(save);
    // 期間が終わったイベントの階層にいたらトップへ戻す
    if (qstack.some(n => n.ev && !TD.Live.eventActive(evById(n.ev)))) qstack = [];
    const list = $('#stage-list'), node = qstack[qstack.length - 1] || { v: 'top' };
    list.innerHTML = '';
    const titles = { top: 'クエスト', proto: '試作', chapters: 'ストーリー', daily: 'デイリー', events: 'イベント', evshop: '交換所' };
    $('#quest-title').textContent = node.v === 'chapter' ? node.ch.split(/[\s　]/).slice(0, /^第[二三]部/.test(node.ch) ? (node.ch.includes('外伝') ? 3 : 2) : 1).join(' ')
      : node.v === 'part' ? PART_NAMES[node.p]
      : node.ev ? (node.v === 'evshop' ? '交換所' : evById(node.ev).short || evById(node.ev).name) : titles[node.v];
    $('#quest-back').textContent = qstack.length ? '‹ 戻る' : '‹ ホーム';
    const add = el => list.appendChild(el);

    if (node.v === 'top') {
      // ストーリー
      const prog = [...TD.STAGES].reverse().find(st => save.cleared[st.id] > 0);
      const allStars = TD.STAGES.reduce((a, st) => a + (save.cleared[st.id] || 0), 0);
      add(qcard('story', 'ストーリー', prog ? `${prog.id}まで進行・★${allStars}/${TD.STAGES.length * 3}` : 'ここから冒険が始まります', '', () => qpush({ v: 'chapters' })));
      // デイリー
      const d = TD.DAILY_STAGES[0], dOpen = save.cleared[d.unlockAfter] > 0, left = TD.Live.runsLeft(save, d);
      add(qcard('daily', 'デイリー', dOpen ? `${esc(d.name)}・本日あと${left}/${d.dailyLimit}回` : `${d.unlockAfter}クリアで解放`, dOpen && left ? '' : '', () => qpush({ v: 'daily' }), !dOpen));
      // イベント
      const actives = TD.EVENTS.filter(e => TD.Live.eventActive(e));
      add(qcard('event', 'イベント', actives.length ? `開催中 ${actives.length}` : '開催予定なし',
        actives.some(evShopReady) ? '交換可' : '', () => qpush({ v: 'events' }), !actives.length));
    } else if (node.v === 'proto') {
      list.insertAdjacentHTML('beforeend', `<div class="chapter-title event">試作：攻守反転<small>第二部 第4章の遊びの試作です</small></div>`);
      for (const st of TD.REVERSE_STAGES) {
        const el = document.createElement('button');
        el.className = 'stage-item event';
        el.innerHTML = `<span class="st-id">${st.id}</span><span class="st-name">${esc(st.name)}<small>魔物を召喚して攻め込む</small></span><span class="st-stars">⚔</span>`;
        el.onclick = () => openReverseBrief(st);
        add(el);
      }
    } else if (node.v === 'chapters') {
      // ストーリーの1段目：部を選ぶ（第一部・第二部・第三部）
      const chs = chapters(), parts = [...new Set(chs.map(ch => chapterInfo(ch).sts[0].part || 1))];
      const cur = chs.find(ch => { const i = chapterInfo(ch); return i.open && i.cleared < i.sts.length; });
      for (const p of parts) {
        const pc = chs.filter(ch => (chapterInfo(ch).sts[0].part || 1) === p), infos = pc.map(chapterInfo), sts = infos.flatMap(i => i.sts);
        const open = infos.some(i => i.open), cleared = sts.filter(st => save.cleared[st.id] > 0).length, stars = sts.reduce((a, st) => a + (save.cleared[st.id] || 0), 0);
        const unread = open && pc.some(ch => chapterUnread(chapterInfo(ch)));
        add(qcard('part', PART_NAMES[p], open ? `${PART_SUBS[p]}・クリア ${cleared}/${sts.length}・★${stars}/${sts.length * 3}` : lockHint(sts[0]),
          cur && pc.includes(cur) ? '進行中' : open && stars === sts.length * 3 ? 'COMPLETE' : '', () => qpush({ v: 'part', p }), !open));
        if (unread) list.lastChild.insertAdjacentHTML('beforeend', '<span class="st-story">STORY</span>');
      }
      if (chs.some(ch => (chapterInfo(ch).sts[0].part || 1) >= 2 && chapterInfo(ch).open)) list.insertAdjacentHTML('beforeend', `<div class="story-next">${storyNextText()}</div>`);
    } else if (node.v === 'part') {
      // ストーリーの2段目：その部の章を選ぶ
      const chs = chapters().filter(ch => (chapterInfo(ch).sts[0].part || 1) === node.p);
      const cur = chs.find(ch => { const i = chapterInfo(ch); return i.open && i.cleared < i.sts.length; });
      let fork = false, king = false, gaiden = false;
      for (const ch of chs) {
        const i = chapterInfo(ch);
        // 分かれ道：まだ選んでいなければ、ここで選べる
        if (i.sts[0].route && !fork) {
          fork = true;
          if (!save.route && save.cleared['Ⅱ2-5'] > 0) add(qcard('fork', '物語の分かれ道', '第3章から、二つの物語に分かれます', '選択', () => chooseRoute(() => renderStages())));
        }
        if (!i.open) continue;   // まだ遊べない章は表示しない
        if (i.sts[0].route === 'king' && !king) { king = true; list.insertAdjacentHTML('beforeend', `<div class="route-title">主ルート　王の物語${save.route === 'king' ? '（選択中）' : ''}</div>`); }
        if (i.sts[0].gaiden && !gaiden) { gaiden = true; list.insertAdjacentHTML('beforeend', `<div class="route-title gaiden">外伝　ルミナの物語${save.route === 'lumina' ? '（選択中）' : ''}</div>`); }
        add(qcard('chapter', esc(ch.replace(/^第[二三]部\s*/, '')), `クリア ${i.cleared}/${i.sts.length}・★${i.stars}/${i.sts.length * 3}`,
          ch === cur ? '進行中' : i.stars === i.sts.length * 3 ? 'COMPLETE' : '', () => qpush({ v: 'chapter', ch })));
        if (chapterUnread(i)) list.lastChild.insertAdjacentHTML('beforeend', '<span class="st-story">STORY</span>');
      }
      const lastPart = Math.max(...chapters().filter(ch => chapterInfo(ch).open).map(ch => chapterInfo(ch).sts[0].part || 1));
      if (node.p === lastPart) list.insertAdjacentHTML('beforeend', `<div class="story-next">${storyNextText()}</div>`);
    } else if (node.v === 'chapter') {
      list.insertAdjacentHTML('beforeend', `<div class="chapter-title">${esc(node.ch)}</div>`);
      TD.STAGES.forEach((st, i) => {
        if (st.chapter !== node.ch) return;
        const open = stageUnlocked(i), best = save.cleared[st.id] || 0;
        const el = document.createElement('button');
        el.className = 'stage-item' + (open ? '' : ' locked') + (st.waves.some(w => TD.ENEMIES[w.e].boss) ? ' boss' : '');
        el.innerHTML = `<span class="st-id">${st.id}</span><span class="st-name">${st.name}<small>${!open && st.route && !routeOpen(st.route) ? lockHint(st) : `${st.recLv ? `推奨Lv${st.recLv}・` : ''}経験の書 ×${TD.stageExp(st)}`}</small></span>` +
          `<span class="st-stars">${open ? TD.starsHTML(best, 3) : '🔒'}</span>`;
        const unreadStory = open && [storyFor(st, 'pre'), storyFor(st, 'post')].some(id => id && !save.story[id]);
        if (unreadStory) el.insertAdjacentHTML('beforeend', '<span class="st-story">STORY</span>');
        if (open) el.addEventListener('click', () => openBrief(st));
        add(el);
      });
    } else if (node.v === 'daily') {
      list.insertAdjacentHTML('beforeend', `<div class="chapter-title daily">デイリークエスト<small>毎日0時に回数が戻ります</small></div>`);
      for (const st of TD.DAILY_STAGES) {
        const unlocked = save.cleared[st.unlockAfter] > 0, left = TD.Live.runsLeft(save, st);
        add(stageItem(st, unlocked && left > 0, `経験の書 ×${TD.stageExp(st)}・本日あと${left}回`,
          !unlocked ? `${st.unlockAfter}クリアで解放` : '本日の挑戦回数は終了しました'));
      }
    } else if (node.v === 'events') {
      const actives = activeEvents();
      for (const ev of actives) {
        const es = TD.Live.eventState(save, ev);
        add(qcard('event', esc(ev.name), `あと${TD.Live.eventDaysLeft(ev)}日・${esc(ev.currency)} ${es.pts}`,
          evShopReady(ev) ? '交換可' : !save.story[ev.story] ? 'NEW' : '', () => qpush({ v: 'event', ev: ev.id })));
      }
      if (!actives.length) list.insertAdjacentHTML('beforeend', `<div class="story-next">開催中のイベントはありません</div>`);
    } else if (node.v === 'event') {
      const ev = evById(node.ev);
      list.insertAdjacentHTML('beforeend', eventHeadHTML(ev));
      const sb = document.createElement('button');
      sb.className = 'story-item';
      sb.innerHTML = `<span class="si-title">イベントストーリーを見る</span><span class="si-sub">${save.story[ev.story] ? '▶ 再生' : 'NEW'}</span>`;
      sb.onclick = () => playStory(ev.story, renderStages);
      add(sb);
      const cleared = ev.stages.filter(st => save.cleared[st.id] > 0).length;
      add(qcard('evq', 'クエストへ', `${ev.stages.length}ステージ・クリア ${cleared}/${ev.stages.length}`, '', () => qpush({ v: 'evq', ev: ev.id })));
      add(qcard('evshop', '交換所', `${esc(ev.currency)}で英雄の欠片などと交換`, evShopReady(ev) ? '交換可' : '', () => qpush({ v: 'evshop', ev: ev.id })));
    } else if (node.v === 'evq') {
      const ev = evById(node.ev), es = TD.Live.eventState(save, ev);
      list.insertAdjacentHTML('beforeend', `<div class="chapter-title event">${esc(ev.name)}<small><i class="star"></i> ${esc(ev.currency)} ${es.pts}</small></div>`);
      for (const st of ev.stages) add(stageItem(st, eventStageOpen(st), `${ev.currency} ×${st.eventPoints}${st.recLv ? `・推奨Lv${st.recLv}` : ''}`, st.lockText || `${st.unlockAfter}クリアで解放`));
    } else if (node.v === 'evshop') {
      const ev = evById(node.ev), es = TD.Live.eventState(save, ev);
      list.insertAdjacentHTML('beforeend', `<div class="shop-head">${esc(ev.name)}<div class="eh-pts"><i class="star"></i> ${esc(ev.currency)} <b>${es.pts}</b></div></div>`);
      const box = document.createElement('div');
      box.innerHTML = ev.shop.map(it => {
        const used = es.shop[it.id] || 0, left = it.limit - used, ok = left > 0 && es.pts >= it.cost;
        return `<div class="shop-item"><div class="si-icon">${it.char ? TD.portraitHTML(it.char) : it.reward.stones ? '<i class="gem big"></i>' : '<i class="expbook big"></i>'}</div>` +
          `<div class="si-body"><div class="si-title">${esc(it.name)}</div><div class="si-sub">交換上限 ${left}/${it.limit}</div></div>` +
          `<button class="btn ${ok ? 'primary' : 'ghost'}" data-shop="${it.id}" ${ok ? '' : 'disabled'}><i class="star"></i>${it.cost}</button></div>`;
      }).join('');
      box.querySelectorAll('[data-shop]').forEach(b => b.onclick = () => {
        const it = ev.shop.find(x => x.id === b.dataset.shop), r = TD.Live.exchange(save, it, ev);
        if (!r) return;
        persist(); renderStages();
        if (it.char) toast(r.isNew ? `${TD.CHARS[it.char].name}が仲間になった！` : r.limitBreak ? `${TD.CHARS[it.char].name}が本来の力を取り戻した！（顕現 ${r.limitBreak}）` : `魔晶石 ×${r.converted} に変換されました`);
        else toast(`${TD.Live.rewardText(it.reward)} を受け取りました`);
      });
      add(box);
    }
  }

  function openBrief(st) {
    if (st.type === 'reverse') { openReverseBrief(st); return; }
    // 仲間が加わる前のストーリー（外3-1のルミナ、Ⅱ3-5のオルドラなど）は、出撃画面より先に流す。加わってから編成できるように
    const joinPre = storyFor(st, 'pre');
    if (joinPre && TD.STORY[joinPre].join && !save.story[joinPre]) { playStory(joinPre, () => openBrief(st)); return; }
    const types = [...new Set(st.waves.map(w => w.e))];
    const enemies = types.map(t => {
      const e = TD.ENEMIES[t];
      return `<li>${TD.elemChip(e.element)}${esc(e.name)}${e.boss ? ' <b class="boss-tag">BOSS</b>' : ''}</li>`;
    }).join('');
    const P = effParty(st);
    const goneN = P.filter(id => lockedIn(st, id)).length;
    const party = P.map((id, i) => lockedIn(st, id) ? `<span class="bp gone">${TD.portraitHTML(id, false, true)}<small>離脱</small></span>`
      : `<span class="bp${i === 0 ? ' adj' : ''}">${TD.portraitHTML(id)}<small>${i === 0 ? '副官' : 'Lv' + save.chars[id].lv}</small></span>`).join('');
    const first = !save.cleared[st.id];
    const rewardText = st.type === 'daily' ? `経験の書 ×${TD.stageExp(st)}（本日あと${TD.Live.runsLeft(save, st)}回）`
      : st.type === 'event' ? `${TD.eventOf(st).currency} ×${st.eventPoints}・経験の書 ×${TD.stageExp(st)}${first ? `・魔晶石 ×${st.reward}（初回）` : ''}`
      : `経験の書 ×${TD.stageExp(st)}・魔晶石 ×${first ? st.reward + '（初回）' : `${TD.REPEAT_REWARD.base}（★3なら${TD.REPEAT_REWARD.star3}）`}`;
    const body = modal(
      `<div class="brief-head"><span class="st-id">${st.id}</span>${esc(st.name)}</div>` +
      `<div class="brief-navi">${miniNavi()}<p>${esc(st.brief)}</p></div>` +
      (st.map.join('').split('G').length - 1 >= 2 ? `<div class="brief-goals">⚠ 守る拠点が2つあります（どちらに届いてもライフが減ります）</div>` : '') +
      `<div class="brief-sec">出現する敵</div><ul class="enemy-list">${enemies}</ul>` +
      `<div class="brief-sec">出撃メンバー${st.lock >= 5 ? '' : `<small class="brief-stars${TD.partyValid(P) ? '' : ' over'}">副官以外の★ ${TD.partyStars(P)} / ${TD.ADJUTANT.starCap}</small>`}</div><div class="brief-party">${party}</div>` +
      (goneN ? `<div class="brief-goals">⚠ 編成に、このステージで出撃できないキャラがいます。「編成する」から外すまで出撃できません</div>`
        : st.unity ? `<div class="brief-goals">第3章用の編成で出撃します。英雄と六柱・リンを一緒に編成できます。英雄側と闇側が1組並ぶごとに、味方全員の攻撃力+${Math.round(st.unity.per * 100)}%（最大+${Math.round(st.unity.max * 100)}%）</div>`
        : st.part === 3 ? `<div class="brief-goals">第三部用の編成で出撃します（ほかの編成とは別です）</div>`
        : st.gaiden ? `<div class="brief-goals">外伝用の編成で出撃します（ほかの編成とは別です）</div>`
        : st.lock ? `<div class="brief-goals">第二部用の編成で出撃します（第一部・イベントの編成とは別です）</div>` : '') +
      (TD.partyEffectsText(P) ? `<div class="brief-fx">ユニークスキル：${TD.partyEffectsText(P)}</div>` : '') +
      (st.recLv && P.length ? (() => { const avg = Math.round(P.reduce((a, id) => a + save.chars[id].lv, 0) / P.length);
        return `<div class="brief-rec${avg < st.recLv ? ' low' : ''}">推奨Lv ${st.recLv}<small>（編成の平均 Lv${avg}${avg < st.recLv ? '・育成すると楽になります' : ''}）</small></div>`; })() : '') +
      `<div class="brief-sub">ライフ ${st.lives}・初期マナ ${st.mana}<br>報酬：${rewardText}</div>` +
      `<div class="btn-row"><button class="btn ghost" data-act="party">編成する</button><button class="btn primary" data-act="go">出撃！</button></div>`);
    body.querySelector('[data-act=party]').onclick = () => { closeModal(); openParty(st); };
    if (goneN) body.querySelector('[data-act=go]').classList.add('disabled');
    body.querySelector('[data-act=go]').onclick = () => {
      if (!partyOk(st)) return;
      closeModal();
      const pre = st.type === 'event' && !save.story[TD.eventOf(st).story] ? TD.eventOf(st).story : storyFor(st, 'pre');
      if (pre && !save.story[pre]) playStory(pre, () => startBattle(st));
      else startBattle(st);
    };
  }

  // 戦闘に出たキャラに直接経験値を入れる（レベル上限を超えた分は捨てる）。上がったレベルを返す
  function gainBattleExp(ids, amount) {
    const out = [];
    for (const id of [...new Set(ids || [])]) {
      const c = save.chars[id]; if (!c || amount <= 0) continue;
      const max = TD.maxLv(c.lb), from = c.lv;
      if (c.lv >= max) { out.push({ id, from, to: c.lv, max: true }); continue; }
      c.xp = (c.xp || 0) + amount;
      while (c.lv < max && c.xp >= TD.GROWTH.expCost(c.lv)) { c.xp -= TD.GROWTH.expCost(c.lv); c.lv++; }
      if (c.lv >= max) c.xp = 0;
      out.push({ id, from, to: c.lv, max: c.lv >= max });
    }
    return out;
  }
  const battleExpHTML = (list, amount) => list.length ? `<div class="res-bexp"><div class="rb-title">出撃したキャラ 経験値 +${amount}</div><div class="rb-list">${list.map(x =>
    `<span class="rb-item${x.to > x.from ? ' up' : ''}">${TD.portraitHTML(x.id)}<small>${x.to > x.from ? `Lv${x.from}→<b>${x.to}</b>` : x.max ? 'Lv上限' : 'Lv' + x.to}</small></span>`).join('')}</div></div>` : '';

  // ---------- バトル ----------
  const bEls = {
    canvas: $('#battle-canvas'), cards: $('#deploy-cards'), manaFill: $('#mana-fill'), manaText: $('#mana-text'),
    lives: $('#hud-lives'), enemies: $('#hud-enemies'), menu: $('#unit-menu'), cutin: $('#cutin'), toast: $('#battle-toast'),
  };

  // 第二部 第3章以降：主人公のもとを去った英雄は出撃できない（stage.lock 以下の★。keep に名前があれば残る）
  // 外伝：闇の配下とリンは敵なので使えない。英雄はステージごとに増える（maxR：出撃できる★の上限、ban：まだ来ていない英雄）
  // 外伝の神ルミナ：外伝の外では、外伝をクリアするまで使えない。主ルートの第二部では敵なので使えない
  function lockedIn(st, id) {
    const d = TD.CHARS[id];
    if (st && st.banDark && (d.dark || id === TD.ANCIENT.hero)) return true;   // 第三部 第1章：六柱とリンは別の世界の支配者側
    if (st && !st.gaiden && (st.ban || []).includes(id)) return true;   // ステージごとに使えないキャラ（第三部 第2章のルミナなど）
    if (st && st.gaiden) return !!(d.dark || id === TD.ANCIENT.hero || (d.rarity <= 5 && d.rarity > (st.maxR || 5)) || (st.ban || []).includes(id));
    if (d.gaiden && (!finalCleared('lumina') || (st && st.part === 2))) return true;
    return !!(st && st.lock && d.rarity <= st.lock && !d.dark && !(st.keep || []).includes(id));   // 闇の配下は去らない
  }
  // どの編成で出撃するか：外伝は外伝用（party3）、英雄が去る主ルートのステージは第二部用（party2）、それ以外は通常の編成
  // 第三部：英雄だけの章（party4）、六柱だけの章（party5）、全員が同じ側に立つ章（party6）で編成を分ける
  const partyKey = st => st && st.part === 3 ? (st.unity ? 'party6' : st.lock >= 5 ? 'party5' : 'party4') : st && st.gaiden ? 'party3' : st && st.lock ? 'party2' : 'party';
  function effParty(st) {
    const k = partyKey(st);
    if (k === 'party') return save.party;
    if (!save[k] || !save[k].length) {   // はじめて使う時は、使える仲間から自動で作る
      const p = [];
      const add = id => { if (p.length < 6 && owns(id) && !p.includes(id) && !lockedIn(st, id) && (st.lock >= 5 || TD.partyValid([...p, id]))) p.push(id); };
      if (k === 'party3') add('lumina_god');
      else if (k === 'party6') {   // 英雄側と闇側（六柱・リン）を交互に入れる（★の合計の上限はいつも通り）
        const hs = (save.party4 && save.party4.length ? save.party4 : save.party).filter(id => !TD.CHARS[id].dark && id !== TD.ANCIENT.hero);
        const ds = [TD.ANCIENT.hero, ...(save.party5 || []), ...save.owned.filter(id => TD.CHARS[id].dark)];
        for (let i = 0; i < 6; i++) { if (hs[i]) add(hs[i]); const n = p.length; ds.forEach(id => { if (p.length === n) add(id); }); }
      }
      else { save.owned.filter(id => TD.CHARS[id].dark).forEach(add); add(TD.ANCIENT.hero); }
      save.party.forEach(add);
      save.owned.slice().sort((a, b) => TD.CHARS[b].rarity - TD.CHARS[a].rarity).forEach(add);
      while (p.length > 1 && !(st.lock >= 5 || TD.partyValid(p))) p.pop();
      save[k] = p; persist();
    }
    return save[k];
  }
  function partyOk(st) {
    const P = effParty(st);
    if (!P.length) { alertBox('出撃できる仲間がいません。編成を見直してください'); return false; }
    const gone = P.filter(id => lockedIn(st, id));
    if (gone.length) { alertBox(`${gone.map(id => TD.CHARS[id].name).join('・')}は、このステージでは出撃できません。「編成する」から外してください`); return false; }
    if ((st && st.lock >= 5) || TD.partyValid(P)) return true;
    alertBox(`${TD.partyProblem(P)}。編成を見直してください`);
    return false;
  }
  // 闇の配下が仲間になる（ストーリーの流れで加入。力は千年前のまま）
  function joinDark(id, reveal, next) {
    if (owns(id)) { next && next(); return; }
    const rin = save.chars[TD.ANCIENT.hero];
    save.owned.push(id);
    save.chars[id] = { lv: Math.max(1, Math.min(TD.maxLv(4), rin ? rin.lv : 1)), lb: 4 };
    if (TD.CHARS[id].gaiden) {   // 外伝のルミナは、外伝用の編成の先頭（副官）に入る（編成がまだなければ、残りは使える英雄で埋める）
      effParty(TD.STAGES.find(s => s.gaiden));
      save.party3 = [id, ...save.party3.filter(x => x !== id)].slice(0, 6);
    }
    else if (TD.CHARS[id].storyChar) {   // 第三部で仲間になるキャラ（クレア）：最後まで顕現した姿で、第3章以降の編成に空きがあれば加わる
      save.chars[id] = { lv: Math.max(save.chars[id].lv, rin ? rin.lv : 1), lb: TD.GROWTH.maxLB };
      if (save.party6 && save.party6.length < 6 && TD.partyValid([...save.party6, id])) save.party6.push(id);
    }
    else if (save.party2 && save.party2.length && save.party2.length < 6) save.party2.push(id);   // 第二部用の編成に空きがあれば加える
    persist(); renderHome();
    if (!reveal) { next && next(); return; }
    const d = TD.CHARS[id];
    const body = modal(`<div class="ancient-reveal"><div class="ar-art">${TD.fullArtHTML(id)}</div><div class="ar-stars">${'★'.repeat(d.rarity)}</div>` +
      `<div class="ar-name"><small>${esc(d.title)}</small>${esc(d.name)}</div><p>「${esc(d.lines.deploy)}」</p>` +
      `<div class="ar-lb">${esc(d.name)}が仲間になりました。${d.gaiden ? '外伝の出撃メンバーに加わります（外伝をクリアすると、第一部やイベントでも使えます）' : d.storyChar ? 'これからは、どのステージでも出撃できます（第三部の編成に空きがあれば、自動で加わります）' : '第二部用の編成に空きがあれば、自動で加わります'}</div>` +
      `<div class="btn-row"><button class="btn primary">閉じる</button></div></div>`, 'locked');
    body.querySelector('button').onclick = () => { closeModal(); next && next(); };
  }
  function startBattle(st) {
    if (battle) battle.destroy();
    currentStage = st;
    show('screen-battle');
    $('#hud-stage').textContent = `${st.id} ${st.name}`;
    $('#btn-speed').textContent = '▶ x1';
    if (st.type === 'reverse') { startReverse(st); return; }
    const P = effParty(st);
    const party = P.map((id, i) => {
      const def = TD.charStats(id, save.chars[id]);
      if (i === 0) { // 副官補正
        const m = TD.ADJUTANT.statMult;
        Object.assign(def, { hp: Math.round(def.hp * m), atk: Math.round(def.atk * m), def: Math.round(def.def * m), cost: Math.max(1, def.cost - TD.ADJUTANT.costDown), adjutant: true });
      }
      return { id, def };
    });
    // 編成効果（出撃メンバーにいるだけで有効・重ねがけ可）
    const fx = TD.partyEffects(P);
    for (const p of party) {
      const f = TD.partyEffects(P, p.def); // 属性・職業でしぼった効果も含めて計算
      p.def.hp = Math.round(p.def.hp * (1 + f.hp));
      p.def.atk = Math.round(p.def.atk * (1 + f.atk));
      p.def.def = Math.round(p.def.def * (1 + f.def));
    }
    battle = new TD.Battle(st, party, bEls, onBattleEnd);
    // 段階の合間のストーリー（初めての時だけ。戦いは止めて、見終えたら再開）
    battle.onPhase = (i) => {
      const id = `${st.id}-p${i + 1}`, b = battle;
      if (!TD.STORY[id] || save.story[id]) return;
      b.paused = true;
      setTimeout(() => playStory(id, () => { if (battle === b) b.paused = false; }), 900);
    };
    if (fx.mana) battle.mana = Math.min(99, battle.mana + fx.mana);
    TD.currentBattle = battle;
    const banner = $('#battle-banner');
    banner.innerHTML = `<div class="bn-sub">${esc(st.chapter)}</div><div class="bn-main">${st.id} ${esc(st.name)}</div><div class="bn-start">BATTLE START</div>`;
    banner.classList.remove('show'); void banner.offsetWidth; banner.classList.add('show');
  }

  $('#btn-speed').addEventListener('click', () => {
    if (!battle) return;
    battle.speed = battle.speed >= 3 ? 1 : battle.speed + 1;   // x1 → x2 → x3 → x1
    $('#btn-speed').textContent = `▶ x${battle.speed}`;
  });
  $('#btn-pause').addEventListener('click', () => {
    if (!battle || battle.over) return;
    battle.paused = true;
    const body = modal(
      `<div class="pause-title">一時停止中</div>` +
      `<div class="btn-col"><button class="btn primary" data-act="resume">再開する</button>` +
      (battle.catalog ? `<button class="btn ghost" data-act="catalog">魔物と将の一覧</button>` : '') +
      `<button class="btn ghost" data-act="retry">最初からやり直す</button>` +
      `<button class="btn danger" data-act="quit">撤退してステージ選択へ</button></div>`, 'locked');
    body.querySelector('[data-act=resume]').onclick = () => { closeModal(); battle.paused = false; battle.last = performance.now(); };
    const cat = body.querySelector('[data-act=catalog]');
    if (cat) cat.onclick = () => {
      const b2 = modal(`<div class="pause-title">魔物と将の一覧</div><div class="rev-catalog">${battle.catalog().map(d =>
        `<div class="rc-item"><div class="ri-head">${d.face ? TD.portraitHTML(d.face) : `<span class="ri-ico">${d.icon || ''}</span>`}<div><b>${esc(d.name)}</b><small>${esc(d.sub)}</small></div></div><p>${esc(d.text).split('\n').join('<br>')}</p></div>`).join('')}</div>` +
        `<div class="btn-col"><button class="btn primary" data-act="back">戻る</button></div>`, 'locked');
      b2.querySelector('[data-act=back]').onclick = () => { closeModal(); battle.paused = false; $('#btn-pause').click(); };
    };
    body.querySelector('[data-act=retry]').onclick = () => { closeModal(); startBattle(currentStage); };
    body.querySelector('[data-act=quit]').onclick = () => { closeModal(); battle.destroy(); battle = null; show('screen-stages'); };
  });

  function onBattleEnd(r) {
    const st = currentStage;
    let stones = 0, notes = [];
    let exp = r.win ? TD.stageExp(st) : Math.round(TD.stageExp(st) * 0.2);
    // 常時スキル「宝探し」：出撃メンバーにいれば経験の書が増える（重複しない・最大のもの）
    const expBonus = 1 + TD.partyEffects(effParty(st)).exp;
    exp = Math.round(exp * expBonus);
    let evPts = 0, ancientGot = null;
    TD.Live.track(save, 'kills', r.killed);
    TD.Live.track(save, 'skills', r.skills || 0);
    if (r.win) {
      TD.Live.track(save, 'wins');
      const prev = save.cleared[st.id] || 0;
      if (!prev && st.reward) { stones += st.reward; notes.push(`初回クリア ×${st.reward}`); }
      else if (!st.type) {
        const rr = r.stars === 3 ? TD.REPEAT_REWARD.star3 : TD.REPEAT_REWARD.base;
        stones += rr; notes.push(`クリア報酬 ×${rr}${r.stars === 3 ? '（★3）' : ''}`);
      }
      if (st.type === 'daily') { save.daily.runs[st.id] = (save.daily.runs[st.id] || 0) + 1; TD.Live.track(save, 'caves'); }
      if (st.type === 'event') { evPts = st.eventPoints; TD.Live.eventState(save, TD.eventOf(st)).pts += evPts; }
      if (r.stars === 3 && prev < 3) { stones += 20; notes.push('★3達成 ×20'); }
      save.cleared[st.id] = Math.max(prev, r.stars);
      ancientGot = gainAncient(TD.ancientDrop(st, r.stars));
    }
    // ユニークスキル：クリア時の魔晶石が増える（重ねがけ可）
    const stoneFx = TD.partyEffects(effParty(st)).stones;
    if (stones && stoneFx) { const add = Math.round(stones * stoneFx); stones += add; notes.push(`ユニークスキル +${add}`); }
    save.stones += stones;
    save.crystals += exp;
    const bAmount = Math.round(TD.stageExp(st) * TD.BATTLE_EXP_RATIO * (r.win ? 1 : 0.2));
    const bGain = gainBattleExp(r.deployed, bAmount);
    persist();
    const next = nextStage(st);
    const body = modal(
      `<div class="result ${r.win ? 'win' : 'lose'}">` +
      `<div class="res-title">${r.win ? 'VICTORY' : 'DEFEAT'}</div>` +
      (r.win ? `<div class="res-stars">${[1, 2, 3].map(i => `<span class="${i <= r.stars ? 'on' : ''}" style="animation-delay:${0.2 + i * 0.25}s">★</span>`).join('')}</div>` : `<div class="res-msg">結界が破られてしまった……<br><small>キャラを育成して再挑戦しましょう</small></div>`) +
      `<div class="res-stats">撃破 ${r.killed}/${r.total}・残りライフ ${r.lives}/${r.maxLives}</div>` +
      (r.win ? `<div class="res-cond"><div class="${r.stars >= 1 ? 'ok' : ''}">★ ステージクリア</div><div class="${r.stars >= 2 ? 'ok' : ''}">★ ライフを半分以上残す</div><div class="${r.stars >= 3 ? 'ok' : ''}">★ ライフを減らさずクリア</div></div>` : '') +
      `<div class="res-reward">` +
      `<div><i class="expbook"></i> 経験の書 +${exp}${expBonus > 1 ? `<small class="bonus">（ユニークスキル +${Math.round((expBonus - 1) * 100)}%）</small>` : ''}</div>` +
      (evPts ? `<div><i class="star"></i> ${esc(TD.eventOf(st).currency)} +${evPts}</div>` : '') +
      (ancientGot && ancientGot.n ? `<div class="res-ancient"><i class="ancient-frag"></i> 古代の英雄の欠片 +${ancientGot.n}<small>（${Math.min(save.ancient.frags, TD.ANCIENT.need[4])}/${TD.ANCIENT.need[4]}）</small>${ancientGot.note ? `<b>${ancientGot.note}</b>` : ''}</div>` : '') +
      (stones ? `<div><i class="gem"></i> 魔晶石 +${stones}</div><small>${notes.join(' / ')}</small>` : '') +
      `</div>` + battleExpHTML(bGain, bAmount) + `</div>` +
      `<div class="btn-col">` +
      (r.win && next ? `<button class="btn primary" data-act="next">次のステージへ</button>` : '') +
      (!r.win ? `<button class="btn primary" data-act="party">育成する</button>` : '') +
      `<button class="btn ${r.win && next ? 'ghost' : r.win ? 'primary' : 'ghost'}" data-act="retry">もう一度</button>` +
      `<button class="btn ghost" data-act="stages">${st.type === 'event' ? 'イベントへ' : st.type === 'daily' ? 'デイリーへ' : 'ステージ選択へ'}</button></div>`, 'locked');
    const post = r.win ? storyFor(st, 'post') : null;
    const pendingPost = post && !save.story[post];
    if (pendingPost) body.insertAdjacentHTML('afterbegin', '<div class="res-story">クリア後のストーリーが始まります</div>');
    const leave = () => { closeModal(); if (battle) { battle.destroy(); battle = null; } };
    const on = (act, fn) => {
      const b = body.querySelector(`[data-act=${act}]`);
      if (b) b.onclick = () => (pendingPost ? () => { leave(); show('screen-stages'); playStory(post, fn); } : fn)();
    };
    on('next', () => { leave(); if (next.chapter !== st.chapter) qstack = [{ v: 'chapters' }, { v: 'chapter', ch: next.chapter }]; show('screen-stages'); openBrief(next); });
    on('party', () => { leave(); openParty(st); });
    on('retry', () => {
      leave();
      if (st.type === 'daily' && TD.Live.runsLeft(save, st) <= 0) { show('screen-stages'); alertBox('本日の挑戦回数は終了しました'); }
      else if (partyOk(st)) startBattle(st);
    });
    on('stages', () => { leave(); show('screen-stages'); });
  }

  // ---------- 編成・育成 ----------
  // 第二部（英雄が去った後）のステージの出撃画面から開いた時は、第二部用の編成（save.party2）を編集する（partyCtx は先頭で宣言）
  const PT = () => save[partyKey(partyCtx)];
  const setPT = v => { save[partyKey(partyCtx)] = v; };
  const validCtx = next => (partyCtx && partyCtx.lock >= 5 && next.length > 0) || TD.partyValid(next);
  function openParty(st) { partyCtx = st && (st.lock || st.gaiden || st.part === 3) ? st : null; if (partyCtx) effParty(st); show('screen-party'); }
  let partySel = null, listIds = [];
  const filter = { rarity: 'all', element: 'all', role: 'all' };
  const sheetOpen = () => $('#char-sheet').classList.contains('show');
  function openSheet(id) {
    partySel = id;
    renderDetail();
    const sh = $('#char-sheet');
    if (!sh.classList.contains('show')) { sh.classList.add('show'); sh.querySelector('.scroll').scrollTop = 0; }
    renderParty();
  }
  function closeSheet() { $('#char-sheet').classList.remove('show'); renderParty(); }
  document.querySelectorAll('[data-sheet]').forEach(b => b.addEventListener('click', () => {
    const a = b.dataset.sheet;
    if (a === 'close') return closeSheet();
    const i = listIds.indexOf(partySel);
    if (i < 0 || !listIds.length) return;
    const ni = (i + (a === 'next' ? 1 : -1) + listIds.length) % listIds.length;
    partySel = listIds[ni];
    renderDetail();
    $('#char-sheet .scroll').scrollTop = 0;
  }));

  function renderFilter() {
    const chips = [['rarity', 'all', 'すべて'], ['rarity', 6, '★6'], ['rarity', 5, '★5'], ['rarity', 4, '★4'], ['rarity', 3, '★3']];
    const els = [['element', 'all', '全属性'], ...Object.keys(TD.ELEMENTS).map(k => ['element', k, TD.ELEMENTS[k].name])];
    const roles = [['role', 'all', '全職業'], ...Object.keys(TD.ROLES).map(k => ['role', k, TD.ROLES[k].name])];
    const html = arr => arr.map(([k, v, label]) => `<button class="fchip${String(filter[k]) === String(v) ? ' on' : ''}${k === 'element' && v !== 'all' ? ' el-' + v : ''}" data-fk="${k}" data-fv="${v}">${label}</button>`).join('');
    $('#roster-filter').innerHTML = `<div class="frow">${html(chips)}</div><div class="frow">${html(els)}</div><div class="frow">${html(roles)}</div>`;
    $('#roster-filter').querySelectorAll('[data-fk]').forEach(b => b.onclick = () => {
      filter[b.dataset.fk] = b.dataset.fv === 'all' ? 'all' : (b.dataset.fk === 'rarity' ? +b.dataset.fv : b.dataset.fv);
      renderParty();
    });
  }

  function renderParty() {
    updateCurrency();
    const slots = $('#party-slots');
    slots.innerHTML = '';
    for (let i = 0; i < 6; i++) {
      const id = PT()[i], el = document.createElement('button');
      el.className = 'slot' + (id ? '' : ' empty') + (i === 0 ? ' adj' : '') + (id && id === partySel && sheetOpen() ? ' sel' : '');
      el.innerHTML = (i === 0 ? '<em class="slot-tag">副官</em>' : '') + (id ? `${TD.portraitHTML(id)}<span>${i === 0 ? '👑 ' : ''}Lv${save.chars[id].lv}</span>` : '<span>空き</span>');
      if (id) el.addEventListener('click', () => openSheet(id));
      slots.appendChild(el);
    }
    const stars = TD.partyStars(PT()), cap = partyCtx && partyCtx.lock >= 5 ? Infinity : TD.ADJUTANT.starCap;
    $('#screen-party .sub-title').textContent = partyCtx ? `${partyCtx.part === 3 ? '第三部' : partyCtx.gaiden ? '外伝' : '第二部'}の編成（${partyCtx.id}）` : '編成・育成';
    const fxText = TD.partyEffectsText(PT());
    $('#party-stars').innerHTML = (partyCtx ? `<span class="ps-p2">${partyCtx.part === 3 ? '第三部用の編成です。このステージで出撃できないキャラは表示されません' : partyCtx.gaiden ? '外伝用の編成です。このステージで出撃できないキャラは表示されません' : '第二部用の編成です。主人公のもとを去った英雄は表示されません'}</span>` : '') + (cap === Infinity ? '' : `副官以外の★ <b>${stars}</b> / ${cap}`) + (fxText ? `<span class="ps-fx">ユニークスキル：${fxText}</span>` : '') +
      (cap !== Infinity && TD.partyProblem(PT()) ? `<em>${TD.partyProblem(PT())}。誰かを外すまで出撃できません</em>` : '');
    $('#party-stars').classList.toggle('over', cap !== Infinity && !!TD.partyProblem(PT()));
    renderFilter();
    const roster = $('#roster'), scroller = $('.roster-scroll'), keepTop = scroller.scrollTop;
    roster.style.minHeight = roster.offsetHeight + 'px'; // 作り直しの間に高さが縮んでスクロール位置が飛ばないようにする
    roster.innerHTML = '';
    // 一覧には所持している英雄だけを並べる
    listIds = Object.keys(TD.CHARS)
      .filter(id => owns(id) && !lockedIn(partyCtx, id) && (filter.rarity === 'all' || TD.CHARS[id].rarity === filter.rarity) && (filter.element === 'all' || TD.CHARS[id].element === filter.element)
        && (filter.role === 'all' || TD.CHARS[id].role === filter.role))
      .sort((a, b) => (TD.CHARS[b].rarity - TD.CHARS[a].rarity));
    $('#roster-count').textContent = `表示中 ${listIds.length}人（所持 ${save.owned.length}人）`;
    if (!listIds.length) roster.innerHTML = '<div class="roster-empty">条件に合う英雄はいません</div>';
    for (const id of listIds) {
      const d = TD.CHARS[id], el = document.createElement('button'), have = owns(id);
      el.className = `char-card r${d.rarity}` + (d.dark ? ' pillar' : '') + (have ? '' : ' unowned') + (PT().includes(id) ? ' in-party' : '') + (partySel === id && sheetOpen() ? ' sel' : '');
      el.innerHTML = `${TD.portraitHTML(id, false, !have)}<span class="cc-name">${have ? d.name : '？？？'}</span>${TD.starsHTML(d.rarity, 0)}` +
        (have ? `<span class="cc-lv">Lv${save.chars[id].lv}</span>${TD.lbHTML(save.chars[id].lb)}` : '<span class="cc-lv">未所持</span>') +
        (d.passive && !d.skill ? '<span class="cc-pas">常時</span>' : '') +
        (TD.uniquesOf(d).length ? '<span class="cc-fx">ユニーク</span>' : '');
      el.addEventListener('click', () => openSheet(id));
      roster.appendChild(el);
    }
    roster.style.minHeight = '';
    scroller.scrollTop = keepTop;
    if (sheetOpen()) renderDetail();
  }

  function lvUpCost(from, to) {
    let c = 0;
    for (let l = from; l < to; l++) c += TD.GROWTH.expCost(l);
    return c;
  }

  function renderDetail() {
    const box = $('#char-detail');
    if (!partySel) { box.innerHTML = ''; return; }
    const pos = listIds.indexOf(partySel);
    $('#sheet-pos').textContent = pos >= 0 ? `${pos + 1} / ${listIds.length}` : '';
    const id = partySel, base = TD.CHARS[id], r = TD.ROLES[base.role], have = owns(id);
    if (!have) {
      $('#sheet-foot').innerHTML = '';
      box.innerHTML =
        `<div class="cd-head">${TD.portraitHTML(id, true, true)}<div><div class="cd-title">${base.title}</div>` +
        `<div class="cd-name">？？？</div>${TD.starsHTML(base.rarity, 0)} ${TD.elemChip(base.element)}<span class="chip role">${r.name}</span></div></div>` +
        (base.eventOnly
          ? `<p class="hint">イベント「${esc((TD.eventCharSource(id) || {}).name || '')}」の交換所で仲間にできる英雄です（召喚には出ません）。</p><button class="btn primary" data-go-summon>交換所へ</button>`
          : `<p class="hint">まだ出会っていない英雄です。「召喚」で仲間にしましょう。</p><button class="btn primary" data-go-summon>召喚へ</button>`);
      box.querySelector('[data-go-summon]').onclick = () => { $('#char-sheet').classList.remove('show'); if (base.eventOnly) { const ev = TD.eventCharSource(id); openQuest(ev && TD.Live.eventActive(ev) ? [{ v: 'events' }, { v: 'event', ev: ev.id }, { v: 'evshop', ev: ev.id }] : [{ v: 'events' }]); } else show('screen-summon'); };
      return;
    }
    const prog = save.chars[id], d = TD.charStats(id, prog), maxLv = TD.maxLv(prog.lb), inParty = PT().includes(id);
    const pv = base.passive;
    const next = prog.lv < maxLv ? TD.charStats(id, { lv: prog.lv + 1, lb: prog.lb }) : null;
    const up = (k) => next ? `<em>→${next[k]}</em>` : '';
    // 出撃時の数値（副官の補正とユニークスキルを反映）
    const sortieHTML = () => {
      if (!inParty) return '';
      const f = TD.partyEffects(PT(), d), am = PT()[0] === id ? TD.ADJUTANT.statMult : 1;
      const v = { hp: Math.round(d.hp * am * (1 + f.hp)), atk: Math.round(d.atk * am * (1 + f.atk)), def: Math.round(d.def * am * (1 + f.def)) };
      if (v.hp === d.hp && v.atk === d.atk && v.def === d.def) return '';
      const pct = (a, b) => b === a ? '' : `<small>+${Math.round((b / a - 1) * 100)}%</small>`;
      const src = [am > 1 ? '副官' : '', f.hp || f.atk || f.def ? 'ユニークスキル' : ''].filter(Boolean).join('・');
      return `<div class="cd-sortie"><div class="cs-title">出撃時のステータス<small>（${src}の効果込み）</small></div>` +
        `<div class="cs-row"><span>HP<b>${v.hp}</b>${pct(d.hp, v.hp)}</span><span>${base.role === 'priest' ? '回復' : '攻撃'}<b>${dps(v.atk)}</b>${pct(d.atk, v.atk)}</span><span>防御<b>${v.def}</b>${pct(d.def, v.def)}</span></div></div>`;
    };
    // 攻撃・回復は1秒あたりの量（攻撃力 ÷ 攻撃間隔）で表示する
    const dps = v => Math.round(v / d.interval);
    // 所持している経験の書で上げられる最大レベル
    let affordable = prog.lv;
    while (affordable < maxLv && lvUpCost(prog.lv, affordable + 1) <= save.crystals) affordable++;
    const lvBtn = (label, to) => {
      const t = Math.min(to, maxLv), cost = lvUpCost(prog.lv, t), ok = t > prog.lv && cost <= save.crystals;
      return `<button class="btn lvbtn" data-lv="${t}" ${ok ? '' : 'disabled'}>${label}<small>${t > prog.lv ? '書 ' + cost : '-'}</small></button>`;
    };
    box.innerHTML =
      `<div class="cd-head"><div class="cd-full">${TD.fullArtHTML(id)}</div><div><div class="cd-title">${base.title}</div>` +
      `<div class="cd-name">${base.name}</div>${TD.starsHTML(base.rarity, 0)} ${TD.elemChip(base.element)}<span class="chip role">${r.name}</span></div></div>` +
      `<div class="cd-grow"><div class="cd-lv">Lv <b>${prog.lv}</b><small>/${maxLv}</small></div>` +
      `<div class="cd-lb">顕現 ${TD.lbHTML(prog.lb)}<small>${prog.lb < TD.GROWTH.maxLB ? (base.ancient ? `古代の英雄の欠片${TD.ANCIENT.need[prog.lb + 1]}個で、召喚の儀から力を取り戻せる` : '同じ英雄の欠片を召喚すると、本来の力を取り戻す') : '本来の力をすべて取り戻しました'}</small></div></div>` +
      (base.profile ? `<div class="cd-profile">${base.profile}</div>` : '') +
      `<div class="cd-role">${r.desc}</div>` +
      `<div class="cd-stats"><span>HP<b>${d.hp}${up('hp')}</b></span><span>${base.role === 'priest' ? '回復' : '攻撃'}<b>${dps(d.atk)}${next ? `<em>→${dps(next.atk)}</em>` : ''}</b></span><span>防御<b>${d.def}${up('def')}</b></span>` +
      `<span>コスト<b>${PT()[0] === id ? `${Math.max(1, d.cost - TD.ADJUTANT.costDown)}<small>(${d.cost}-${TD.ADJUTANT.costDown})</small>` : d.cost}</b></span><span>射程<b>${d.unique && (d.unique.type === 'godThunder' || d.unique.fullRange) ? '全体' : pv && pv.type === 'range' ? `${+(d.range * pv.mult).toFixed(1)}<small>(${d.range}×${pv.mult})</small>` : d.range}</b></span>` +
      (d.splash ? (() => { const m = (pv && pv.type === 'splash' ? pv.mult : 1) * ((d.unique && d.unique.splashMult) || 1);
        return `<span>範囲<b>${m !== 1 ? `${+(d.splash * m).toFixed(2)}マス<small>(${d.splash}×${+m.toFixed(2)})</small>` : d.splash + 'マス'}</b></span>`; })() : '') +
      (r.melee ? `<span>ブロック<b>${d.unique && d.unique.type === 'chainBlock' ? '∞' : (b => b ? `${d.block + b}<small>(${d.block}+${b})</small>` : d.block)(TD.blockBonus(d, PT()))}</b></span>` : '') +
      `<span class="${r.melee || d.splash ? 'wide' : 'wide2'}">再配置<b>${Math.round(TD.redeployTime(d))}秒<small>（撤退時 ${TD.RETREAT.minCooldown}〜${Math.round(TD.redeployTime(d))}秒）</small></b></span></div>` +
      sortieHTML() +
      `<div class="cd-levelup"><div class="cd-own"><i class="expbook"></i> 経験の書 <b>${save.crystals}</b></div>` +
      (prog.lv < maxLv
        ? `<div class="lv-row">${lvBtn('+1', prog.lv + 1)}${lvBtn('+5', prog.lv + 5)}${lvBtn('最大', Math.max(affordable, prog.lv + 1))}</div>`
        : `<div class="lv-max">${prog.lb < TD.GROWTH.maxLB ? 'レベル上限です。本来の力を取り戻すと上限が上がります' : 'これ以上は上げられません'}</div>`) +
      `</div>` +
      (base.skill ? `<div class="cd-skill"><div class="cd-skill-name">発動スキル「${base.skill.name}」<small>SP ${base.skill.sp}・タップで発動</small></div><div>${base.skill.desc}</div></div>` : '') +
      (base.passive ? `<div class="cd-skill passive"><div class="cd-skill-name">常時スキル「${base.passive.name}」<small>配置中ずっと有効</small></div><div>${base.passive.desc}</div></div>` : '') +
      TD.uniquesOf(base).map(u => `<div class="cd-skill partyfx"><div class="cd-skill-name">ユニークスキル「${u.icon ? u.icon + ' ' : ''}${u.name}」${u.note ? `<small>${u.note}</small>` : ''}</div><div>${u.desc}</div></div>`).join('') +
      '';
    // 副官・編成ボタンは画面下に固定（キャラを切り替えても位置が変わらない）
    $('#sheet-foot').innerHTML = `<div class="btn-row party-btns">` +
      (PT()[0] === id ? `<div class="adj-now">👑 副官に任命中<small>HP・攻撃・防御 +${Math.round((TD.ADJUTANT.statMult - 1) * 100)}%・コスト-${TD.ADJUTANT.costDown}</small></div>` : `<button class="btn ghost" id="btn-adjutant">👑 副官に任命</button>`) +
      `<button class="btn ${inParty ? 'ghost' : 'primary'}" id="btn-toggle-party">${inParty ? '編成から外す' : '編成に加える'}</button></div>`;
    box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => {
      const to = +b.dataset.lv, cost = lvUpCost(prog.lv, to);
      if (cost > save.crystals || to <= prog.lv) return;
      save.crystals -= cost;
      prog.lv = to;
      TD.Live.track(save, 'levelups');
      persist();
      renderParty();
      const lvEl = $('#char-detail .cd-lv');
      if (lvEl) { lvEl.classList.add('flash'); }
    });
    $('#btn-toggle-party').onclick = () => {
      if (inParty) {
        if (PT().length <= 1) { alertBox('最低1人は編成してください'); return; }
        setPT(PT().filter(x => x !== id));
      } else {
        if (PT().length >= 6) { alertBox('編成は最大6人（副官＋5人）までです。誰かを外してください'); return; }
        const next = [...PT(), id];
        if (!validCtx(next)) { alertBox(`${TD.partyProblem(next)}。編成できません`); return; }
        setPT(next);
      }
      persist();
      renderParty();
    };
    const adjBtn = $('#btn-adjutant');
    if (adjBtn) adjBtn.onclick = () => {
      let next;
      if (inParty) next = [id, ...PT().filter(x => x !== id)];
      else {
        if (PT().length >= 6) { alertBox('編成は最大6人（副官＋5人）までです。誰かを外してください'); return; }
        next = [id, ...PT()];
      }
      if (!validCtx(next)) { alertBox(`${TD.partyProblem(next)}。先に誰かを外してください`); return; }
      setPT(next);
      persist();
      renderParty();
      renderHome();
    };
  }

  // ---------- エンドロール（第二部 完） ----------
  function endRoll(next, kind) {
    const gaidenEnd = kind === 'lumina', p3 = kind === 'part3';
    const group = (title, ids) => `<div class="er-sec">${title}</div><div class="er-faces">${ids.map(id => `<span class="er-face">${TD.portraitHTML(id)}<small>${esc(TD.CHARS[id].name)}</small></span>`).join('')}</div>`;
    const ids = r => Object.keys(TD.CHARS).filter(id => TD.CHARS[id].rarity === r);
    const el = document.createElement('div');
    el.id = 'endroll';
    el.innerHTML = `<div class="er-scroll">` +
      `<div class="er-title">結界の守り手<small>${p3 ? '第三部 時の魔女' : gaidenEnd ? '第二部 外伝 ルミナの物語' : '第二部'}</small></div>` +
      (p3 ? group('時の魔女', ['kurena']) : '') +
      (gaidenEnd || p3 ? group('神', ['lumina_god']) : '') +
      group('王と六柱', ['rin', ...Object.keys(TD.CHARS).filter(id => TD.CHARS[id].dark)]) +
      group('六つの星', ids(5).filter(id => !TD.CHARS[id].dark)) + group('英雄たち', ids(4)) + group('王都の仲間たち', ids(3)) +
      `<div class="er-sec">そして</div><div class="er-god"><img src="${TD.CUSTOM_ART.lumina_god.src}" alt=""><small>生命の循環の神 ルミナ</small></div>` +
      `<div class="er-sec">召喚士</div><div class="er-me">${esc(save.playerName || '召喚士')}</div>` +
      `<div class="er-thanks">Thank you for playing</div></div>` +
      `<div class="er-last"><div class="er-rin">${TD.fullArtHTML(p3 ? 'kurena' : 'rin')}</div><p>${p3 ? '「おはよう、召喚士さん。……今日は、一回目の朝よ」' : gaidenEnd ? '「……千年でも、また待ちます。我が主」' : '「お帰りなさいませ、我が主」'}</p><div class="er-end">―― 完 ――</div></div>` +
      `<button class="er-skip">スキップ ›</button>`;
    document.body.appendChild(el);
    let done = false;
    const last = () => { if (el.classList.contains('last')) return; el.classList.add('last'); setTimeout(() => { done = true; }, 1500); };
    const close = () => { el.remove(); next && next(); };
    el.querySelector('.er-scroll').addEventListener('animationend', last);
    el.querySelector('.er-skip').onclick = e => { e.stopPropagation(); if (el.classList.contains('last')) close(); else last(); };
    el.addEventListener('click', () => { if (done) close(); });
  }

  // ---------- 攻守反転（試作） ----------
  // 将：仲間になった闇の配下とリン。出陣させるのは3人まで（出撃画面で選ぶ）
  const GENERAL_MAX = 3;
  const ownedGenerals = st => st.part === 2 ? Object.keys(TD.GENERALS).filter(owns) : [];
  function chosenGenerals(st) {
    const own = ownedGenerals(st);
    const g = (save.revGenerals || []).filter(id => own.includes(id));
    return (g.length ? g : own).slice(0, GENERAL_MAX);   // まだ選んだことがなければ、仲間になった順に3人
  }
  function startReverse(st) {
    const heroes = st.reverse.heroes.map(h => ({ id: h.id, def: TD.charStats(h.id, { lv: h.lv, lb: h.lb }), at: h.at, t: h.t }));
    const run = Object.assign({}, st, { reverse: Object.assign({}, st.reverse, { generals: chosenGenerals(st) }) });
    battle = new TD.ReverseBattle(run, heroes, bEls, onReverseEnd);
    TD.currentBattle = battle;
    const banner = $('#battle-banner');
    banner.innerHTML = `<div class="bn-sub">${esc(st.chapter)}</div><div class="bn-main">${st.id} ${esc(st.name)}</div><div class="bn-start">INVASION START</div>`;
    banner.classList.remove('show'); void banner.offsetWidth; banner.classList.add('show');
  }
  function onReverseEnd(r) {
    const st = currentStage, inStory = TD.STAGES.includes(st);
    let stones = 0, exp = 0; const notes = [];
    if (inStory) {
      exp = r.win ? TD.stageExp(st) : Math.round(TD.stageExp(st) * 0.2);
      if (r.win) {
        const prev = save.cleared[st.id] || 0;
        if (!prev && st.reward) { stones += st.reward; notes.push(`初回クリア ×${st.reward}`); }
        else { const rr = r.stars === 3 ? TD.REPEAT_REWARD.star3 : TD.REPEAT_REWARD.base; stones += rr; notes.push(`クリア報酬 ×${rr}${r.stars === 3 ? '（★3）' : ''}`); }
        if (r.stars === 3 && prev < 3) { stones += 20; notes.push('★3達成 ×20'); }
        save.cleared[st.id] = Math.max(prev, r.stars);
        TD.Live.track(save, 'wins');
      }
      save.stones += stones; save.crystals += exp;
      persist();
    }
    const bAmount = inStory ? Math.round(TD.stageExp(st) * TD.BATTLE_EXP_RATIO * (r.win ? 1 : 0.2)) : 0;
    const bGain = inStory ? gainBattleExp(r.deployed, bAmount) : [];
    if (bGain.length) persist();
    const next = r.win ? nextStage(st) : null;
    const body = modal(
      `<div class="result ${r.win ? 'win' : 'lose'}">` +
      `<div class="res-title">${r.win ? '制圧' : '撤退'}</div>` +
      (r.win && inStory ? `<div class="res-stars">${[1, 2, 3].map(i => `<span class="${i <= r.stars ? 'on' : ''}" style="animation-delay:${0.2 + i * 0.25}s">★</span>`).join('')}</div>` : '') +
      `<div class="res-msg">${r.win ? '英雄たちの拠点を打ち破った。' : '時間切れ……英雄たちに阻まれた。'}</div>` +
      `<div class="res-stats">拠点への突破 ${r.broke}/${r.goal}・召喚 ${r.summoned}体（討たれた ${r.slain}体）${r.win ? `・残り${Math.ceil(r.timeLeft)}秒` : ''}</div>` +
      (r.win && inStory ? `<div class="res-cond"><div class="ok">★ 拠点を制圧</div><div class="${r.stars >= 2 ? 'ok' : ''}">★ 制限時間を15%以上残す</div><div class="${r.stars >= 3 ? 'ok' : ''}">★ 制限時間を40%以上残す</div></div>` : '') +
      (inStory ? `<div class="res-reward"><div><i class="expbook"></i> 経験の書 +${exp}</div>${stones ? `<div><i class="gem"></i> 魔晶石 +${stones}</div><small>${notes.join(' / ')}</small>` : ''}</div>` : '') +
      battleExpHTML(bGain, bAmount) +
      `</div><div class="btn-col">` +
      (next ? `<button class="btn primary" data-act="next">次のステージへ</button>` : '') +
      `<button class="btn ${next ? 'ghost' : 'primary'}" data-act="retry">もう一度</button><button class="btn ghost" data-act="stages">${inStory ? 'ステージ選択へ' : 'クエストへ'}</button></div>`, 'locked');
    const post = r.win && inStory ? storyFor(st, 'post') : null;
    const pendingPost = post && !save.story[post];
    if (pendingPost) body.insertAdjacentHTML('afterbegin', '<div class="res-story">クリア後のストーリーが始まります</div>');
    const leave = () => { closeModal(); if (battle) { battle.destroy(); battle = null; } };
    const on = (act, fn) => {
      const b = body.querySelector(`[data-act=${act}]`);
      if (b) b.onclick = () => (pendingPost ? () => { leave(); show('screen-stages'); playStory(post, fn); } : () => { leave(); fn(); })();
    };
    on('next', () => { if (next.chapter !== st.chapter) qstack = [{ v: 'chapters' }, { v: 'chapter', ch: next.chapter }]; show('screen-stages'); openBrief(next); });
    on('retry', () => startBattle(st));
    on('stages', () => show('screen-stages'));
  }
  function openReverseBrief(st) {
    const R = st.reverse;
    const body = modal(
      `<div class="brief-head"><span class="st-id">${st.id}</span>${esc(st.name)}</div>` +
      `<div class="brief-navi">${miniNavi()}<p>${esc(st.brief)}</p></div>` +
      `<div class="brief-sec">守る英雄たち（AI）</div><div class="brief-party">${R.heroes.map(h => `<span class="bp">${TD.portraitHTML(h.id)}<small>${h.t ? `${h.t}秒後` : 'Lv' + h.lv}</small></span>`).join('')}</div>` +
      `<div class="brief-sec">召喚できる魔物</div><ul class="enemy-list">${R.hand.map(h => `<li>${TD.elemChip(TD.ENEMIES[h.e].element)}${esc(TD.ENEMIES[h.e].name)}<small>　魔力${h.cost}${h.limit ? `・${h.limit}回まで` : ''}</small></li>`).join('')}</ul>` +
      (ownedGenerals(st).length ? `<div class="brief-sec">出陣する将<small class="brief-stars">${GENERAL_MAX}人まで・タップで選ぶ</small></div><div class="gen-pick"></div>` : '') +
      `<div class="brief-sec">権能</div><ul class="enemy-list">${R.powers.map(p => `<li><span class="pw-ico">${p.icon}</span><span>${esc(p.name)}<small>　魔力${p.cost}${p.desc ? '・' + esc(p.desc) : ''}</small></span></li>`).join('')}</ul>` +
      `<div class="brief-tip">カードを長押しすると、魔物や将の説明が見られます</div>` +
      `<div class="brief-sub">拠点の耐久 ${R.goal}・制限時間 ${R.time}秒・魔力 毎秒+${R.manaRate}</div>` +
      `<div class="btn-row"><button class="btn ghost" data-act="close">やめる</button><button class="btn primary" data-act="go">侵攻開始</button></div>`);
    const pick = body.querySelector('.gen-pick');
    const drawPick = () => {
      if (!pick) return;
      const sel = chosenGenerals(st);
      pick.innerHTML = ownedGenerals(st).map(id => { const G = TD.GENERALS[id], d = TD.CHARS[id], p = d.revPower;
        return `<button class="gp${sel.includes(id) ? ' on' : ''}" data-g="${id}">${TD.portraitHTML(id)}<span><b>${esc(d.name)}</b><small>出陣 魔力${G.cost}・常時：${esc(G.auraDesc)}<br>スキル「${esc(p.name)}」${esc(p.desc)}</small></span></button>`; }).join('');
      pick.querySelectorAll('[data-g]').forEach(b => b.onclick = () => {
        const id = b.dataset.g; let cur = chosenGenerals(st);
        if (cur.includes(id)) { if (cur.length <= 1) return; cur = cur.filter(x => x !== id); }
        else { if (cur.length >= GENERAL_MAX) { toast(`出陣できる将は${GENERAL_MAX}人までです。先に誰かを外してください`); return; } cur = [...cur, id]; }
        save.revGenerals = cur; persist(); drawPick();
      });
    };
    drawPick();
    body.querySelector('[data-act=close]').onclick = closeModal;
    body.querySelector('[data-act=go]').onclick = () => {
      closeModal();
      const pre = TD.STAGES.includes(st) ? storyFor(st, 'pre') : null;
      if (pre && !save.story[pre]) playStory(pre, () => startBattle(st)); else startBattle(st);
    };
  }

  // ---------- 古代の英雄（英雄王リン） ----------
  // 欠片を加える（本来の力を取り戻すのは召喚の儀で選んだ時）。100個集め終えたら、それ以上は手に入らない
  function gainAncient(n, already = 0) {   // already：召喚の儀ですでに加えた数（知らせを出すためだけに使う）
    const A = TD.ANCIENT, a = save.ancient, before = a.frags - already, max = A.need[A.need.length - 1];
    // 集め終わったら、それ以上は手に入らない
    n = Math.max(0, Math.min(n, max - before));
    a.frags += n;
    let note = '';
    if (owns(A.hero)) {
      const c = save.chars[A.hero];
      if (c.lb < TD.ancientLb(a.frags) && TD.ancientLb(before) <= c.lb) note = `${TD.CHARS[A.hero].name}が本来の力を取り戻せます（召喚画面へ）`;
    } else if (before < A.need[0] && a.frags >= A.need[0]) note = '古代の英雄を召喚できます（召喚画面へ）';
    return { n, note };
  }
  function renderAncient() {
    const A = TD.ANCIENT, id = A.hero, d = TD.CHARS[id], f = save.ancient.frags, max = A.need[A.need.length - 1], have = owns(id);
    const next = A.need.find(x => x > f);
    $('#ancient-panel').innerHTML =
      `<div class="an-face">${TD.portraitHTML(id, false, !have)}</div>` +
      `<div class="an-body"><div class="an-title">${have ? `${esc(d.title)}${esc(d.name)}` : '古代の英雄'}<small>${have ? `顕現 ${save.chars[id].lb}/${TD.GROWTH.maxLB}` : '???'}</small></div>` +
      `<div class="an-bar"><i style="width:${Math.min(100, f / max * 100)}%"></i>${A.need.map(x => `<em style="left:${x / max * 100}%"></em>`).join('')}</div>` +
      `<div class="an-sub">古代の英雄の欠片 <b>${Math.min(f, max)}</b> / ${max}${next ? `・次は${next}個で${next === A.need[0] ? '召喚' : '力を取り戻せる'}` : '・すべて集まりました'}</div></div>` +
      (!have && f >= A.need[0] ? `<button class="btn primary an-btn" data-ancient>古代の召喚</button>` : '') +
      (have && save.chars[id].lb < TD.ancientLb(f) ? `<button class="btn primary an-btn" data-awaken>力を取り戻す</button>` : '');
    const b = $('#ancient-panel [data-ancient]');
    if (b) b.onclick = summonAncient;
    const w = $('#ancient-panel [data-awaken]');
    if (w) w.onclick = awakenAncient;
  }
  // 隠された英雄：時の欠片の進み具合（リンの欠片を集め終えてから表示。正体は手に入れるまで影絵）
  function renderSecret() {
    const id = TD.SECRET_HERO, box = $('#secret-panel');
    if (!box) return;
    const f = Math.min(save.secretFrags || 0, TD.SECRET_NEED), have = id && owns(id);
    if (!id || !TD.CHARS[id] || (!have && TD.Gacha.phase(save) !== 'secret')) { box.hidden = true; return; }
    const d = TD.CHARS[id];
    box.hidden = false;
    box.classList.toggle('unknown', !have);   // 手に入れるまでは職業も伏せる
    box.innerHTML = `<div class="an-face">${TD.portraitHTML(id, false, !have)}</div>` +
      `<div class="an-body"><div class="an-title">${have ? `${esc(d.title)} ${esc(d.name)}` : '？？？'}<small>${have ? '本来の力をすべて取り戻している' : '召喚陣の奥で眠る者'}</small></div>` +
      `<div class="an-bar time"><i style="width:${f / TD.SECRET_NEED * 100}%"></i>${TD.SECRET_VOICES.map(x => `<em style="left:${x / TD.SECRET_NEED * 100}%"></em>`).join('')}</div>` +
      `<div class="an-sub">時の欠片 <b>${f}</b> / ${TD.SECRET_NEED}${have ? '・すべて集まりました' : ''}</div></div>`;
  }

  // 第一部 第4章を終えてもリンがいなければ、物語の流れで強制的に召喚される（欠片の数に関係なく）
  function checkForcedRin(next) {
    const id = TD.ANCIENT.hero;
    if (owns(id) || !(save.cleared['4-5'] > 0)) { next && next(); return; }
    playStory('rin-join', () => {
      save.owned.push(id);
      save.chars[id] = { lv: 1, lb: 0 };
      persist(); renderHome();
      const d = TD.CHARS[id];
      const body = modal(`<div class="ancient-reveal"><div class="ar-art">${TD.fullArtHTML(id)}</div><div class="ar-stars">${'★'.repeat(d.rarity)}</div>` +
        `<div class="ar-name"><small>${esc(d.title)}</small>${esc(d.name)}</div><p>「${esc(d.lines.deploy)}」</p>` +
        `<div class="ar-lb">古代の英雄の欠片を集めると、召喚の儀から本来の力を取り戻せます</div>` +
        `<div class="btn-row"><button class="btn primary">閉じる</button></div></div>`, 'locked');
      body.querySelector('button').onclick = () => { closeModal(); next && next(); };
    });
  }
  function summonAncient() {
    const A = TD.ANCIENT, id = A.hero;
    if (owns(id) || save.ancient.frags < A.need[0]) return;
    playStory('rin-join', () => {
      save.owned.push(id);
      save.chars[id] = { lv: 1, lb: 0 };   // 力を取り戻すのは、召喚の儀で選んだ時だけ
      persist(); renderSummon();
      const d = TD.CHARS[id];
      const body = modal(`<div class="ancient-reveal"><div class="ar-art">${TD.fullArtHTML(id)}</div><div class="ar-stars">${'★'.repeat(d.rarity)}</div>` +
        `<div class="ar-name"><small>${esc(d.title)}</small>${esc(d.name)}</div><p>「${esc(d.lines.deploy)}」</p>` +
        (TD.ancientLb(save.ancient.frags) ? `<div class="ar-lb">集めた欠片で、本来の力を取り戻せます。召喚の儀から「力を取り戻す」を選んでください</div>` : '') +
        `<div class="btn-row"><button class="btn primary">閉じる</button></div></div>`, 'locked');
      body.querySelector('button').onclick = closeModal;
    });
  }

  // リンが本来の力を取り戻す（1段階ずつ。毎回ショートストーリーが流れる）
  function awakenAncient() {
    const A = TD.ANCIENT, id = A.hero, c = save.chars[id];
    if (!c || c.lb >= TD.ancientLb(save.ancient.frags)) return;
    const lb = c.lb + 1;
    playStory(`rin-awaken-${lb}`, () => {
      c.lb = lb;
      persist(); renderSummon();
      const d = TD.CHARS[id], st = TD.charStats(id, c);
      const body = modal(`<div class="ancient-reveal"><div class="ar-art">${TD.fullArtHTML(id)}</div><div class="ar-stars">${'★'.repeat(d.rarity)}</div>` +
        `<div class="ar-name"><small>${esc(d.title)}</small>${esc(d.name)}</div>` +
        `<div class="ar-lb">本来の力を取り戻した！　顕現 ${TD.lbHTML(lb)}</div>` +
        `<p class="small">レベル上限 ${TD.maxLv(lb)}・発動スキルの威力 ${Math.round(d.skill.multByLb[lb] * 100)}%</p>` +
        `<div class="btn-row"><button class="btn primary">閉じる</button></div></div>`, 'locked');
      body.querySelector('button').onclick = closeModal;
    });
  }

  // ---------- 召喚 ----------
  let bannerIdx = 0, summonFeat = null;
  function renderSummon() {
    updateCurrency();
    const banners = TD.GACHA.banners, bn = banners[bannerIdx];
    if (bannerIdx >= banners.length) bannerIdx = 0;
    $('#banner-tabs').innerHTML = banners.length > 1 ? banners.map((b, i) => `<button class="${i === bannerIdx ? 'on' : ''}" data-bi="${i}">${esc(b.name)}</button>`).join('') : '';
    $('#banner-tabs').querySelectorAll('[data-bi]').forEach(b => b.onclick = () => { bannerIdx = +b.dataset.bi; renderSummon(); });
    // 召喚陣には★5の英雄をランダムに1人だけ大きく映す（召喚画面を開くたびに選び直す）
    const cand = bn.pickup.length ? bn.pickup : TD.Gacha.pool(5);
    if (!cand.includes(summonFeat)) summonFeat = cand[Math.floor(Math.random() * cand.length)];
    const feat = [summonFeat];
    $('#banner').className = `banner el-${bn.element}`;
    $('#banner').innerHTML =
      `<div class="bn-circle"></div>` +
      `<div class="bn-feat${feat.length > 1 ? ' multi' : ''}">${feat.map(id => TD.fullArtHTML(id)).join('')}</div>` +
      `<div class="bn-name">${esc(bn.name)}</div>` +
      `<div class="bn-desc">${esc(bn.desc)}</div>` +
      (bn.pickup.length ? `<div class="bn-pick">${bn.pickup.map(id => `PICK UP ★5 ${TD.CHARS[id].title} ${TD.CHARS[id].name}`).join('')}</div>` : '');
    const left = TD.Gacha.fragmentsLeft(save), total = TD.Gacha.fragmentsLeft({ owned: [], chars: {} }), phase = TD.Gacha.phase(save);
    const one = $('#btn-pull1'), ten = $('#btn-pull10');
    if (phase === 'ancient') {
      $('#summon-info').innerHTML = `<b>英雄の欠片はすべて集まりました</b><span>召喚陣から、古代の英雄の欠片が1つずつ呼び寄せられます（あと${TD.Gacha.ancientLeft(save)}個）</span>`;
    } else if (phase === 'secret') {
      $('#summon-info').innerHTML = `<b>すべての欠片が集まりました</b><span>……召喚陣の奥で、時がほどけていく。1回の召喚につき、時の欠片が1つ呼び寄せられます（あと${TD.Gacha.secretLeft(save)}個）</span>`;
    } else if (phase === 'done') {
      $('#summon-info').innerHTML = `<b>すべての英雄の欠片が集まりました</b><span>召喚陣は静かに眠っています。新たな英雄の訪れを待ちましょう</span>`;
    } else {
      $('#summon-info').innerHTML = `まだ眠る英雄の欠片 <b>${left}</b><small> / ${total}</small><span>10回召喚では、★4以上の英雄の欠片が必ず1つ呼び寄せられます</span>`;
    }
    renderAncient();
    renderSecret();
    one.innerHTML = `1回召喚<small><i class="gem"></i>${TD.GACHA.single}</small>`;
    const rest = TD.Gacha.remaining(save);
    ten.innerHTML = rest > 0 && rest < 10 ? `10回召喚<small>欠片が足りません</small>` : `10回召喚<small><i class="gem"></i>${TD.GACHA.ten}</small>`;
    one.disabled = !TD.Gacha.canPull(save, 1).ok;
    ten.disabled = !TD.Gacha.canPull(save, 10).ok;
  }
  // ---------- テスト用の隠しコマンド（召喚陣を3秒以内に7回タップ） ----------
  let secretTaps = [];
  $('#banner').addEventListener('click', () => {
    if (!TD.DEBUG_COMMANDS) return;
    const now = Date.now();
    secretTaps = secretTaps.filter(t => now - t < 3000);
    secretTaps.push(now);
    if (secretTaps.length >= 7) { secretTaps = []; openSecretMenu(); }
  });
  function openSecretMenu() {
    const body = modal(
      `<div class="pause-title">テスト用メニュー</div>` +
      `<p class="small" style="text-align:center">テストプレイ用です</p>` +
      `<div class="btn-col">` +
      `<button class="btn primary" data-dbg="stones">魔晶石 +3000</button>` +
      `<button class="btn ghost" data-dbg="stones30k">魔晶石 +30000</button>` +
      `<button class="btn ghost" data-dbg="books">経験の書 +10000</button>` +
      `<button class="btn primary" data-dbg="allChars">全キャラを入手（イベント限定も含む）</button>` +
      `<button class="btn ghost" data-dbg="ancient">古代の英雄の欠片 +30</button>` +
      `<div class="brief-sec">所持キャラのレベルをまとめて変更</div>` +
      `<div class="btn-row"><button class="btn ghost" data-dbg-lv="1">Lv1</button><button class="btn ghost" data-dbg-lv="30">Lv30</button><button class="btn ghost" data-dbg-lv="60">Lv60</button></div>` +
      `<p class="small" style="text-align:center">レベル上限に足りない分は顕現も進みます（Lv30＝顕現1、Lv60＝顕現4）</p>` +
      `<button class="btn danger" data-dbg="resetFrag">英雄の欠片をリセット（初期の5人だけに戻す）</button>` +
      `<button class="btn ghost" data-dbg="close">閉じる</button></div>`);
    const done = text => { persist(); updateCurrency(); renderSummon(); toast(text); };
    body.querySelector('[data-dbg=stones]').onclick = () => { save.stones += 3000; done('魔晶石 +3000'); };
    body.querySelector('[data-dbg=stones30k]').onclick = () => { save.stones += 30000; done('魔晶石 +30000'); };
    body.querySelector('[data-dbg=books]').onclick = () => { save.crystals += 10000; done('経験の書 +10000'); };
    body.querySelector('[data-dbg=ancient]').onclick = () => { const g = gainAncient(30); done(`古代の英雄の欠片 +30（${save.ancient.frags}個）${g.note ? '・' + g.note : ''}`); };
    body.querySelector('[data-dbg=allChars]').onclick = () => {
      let n = 0;
      for (const id of Object.keys(TD.CHARS)) if (!save.owned.includes(id)) { save.owned.push(id); save.chars[id] = { lv: 1, lb: 0 }; n++; }
      done(n ? `${n}人の英雄が仲間になりました（全${save.owned.length}人）` : 'すでに全員そろっています');
      renderParty();
    };
    body.querySelectorAll('[data-dbg-lv]').forEach(b => b.onclick = () => {
      const lv = +b.dataset.dbgLv;
      for (const id of save.owned) {
        const c = save.chars[id] || (save.chars[id] = { lv: 1, lb: 0 });
        c.lb = Math.max(c.lb, Math.min(TD.GROWTH.maxLB, Math.ceil((lv - TD.GROWTH.baseMaxLv) / TD.GROWTH.lvPerLB)));
        c.lv = Math.min(lv, TD.maxLv(c.lb));
      }
      done(`所持キャラ${save.owned.length}人をLv${lv}にしました`);
      renderParty(); renderHome();
    });
    body.querySelector('[data-dbg=resetFrag]').onclick = () => {
      if (!confirm('仲間と顕現をリセットして、初期の5人だけに戻します。よろしいですか？')) return;
      const d = TD.Save.defaults();
      save.owned = [...d.owned];
      save.chars = JSON.parse(JSON.stringify(d.chars));
      save.party = [...d.party];
      done('英雄の欠片をリセットしました');
    };
    body.querySelector('[data-dbg=close]').onclick = closeModal;
  }

  $('#btn-pull1').addEventListener('click', () => doPull(1));
  $('#btn-pull10').addEventListener('click', () => doPull(10));
  $('#btn-rates').addEventListener('click', () => {
    const bn = TD.GACHA.banners[bannerIdx], rows = TD.Gacha.rateTable(bn, save);
    const maxedNames = Object.keys(TD.CHARS).filter(id => TD.Gacha.maxed(save, id)).map(id => TD.CHARS[id].name);
    const rr = TD.Gacha.rarityRates(save);
    const sum = r => rr[r] ? (rr[r] * 100).toFixed(1).replace(/\.0$/, '') + '%' : 'なし';
    modal(
      `<div class="pause-title">召喚の理</div><div class="small" style="text-align:center">英雄の欠片の呼び寄せやすさ</div>` +
      `<div class="rate-sum"><span>★5 ${sum(5)}</span><span>★4 ${sum(4)}</span><span>★3 ${sum(3)}</span></div>` +
      (rows.length ? `<table class="rate-table">${rows.map(r => `<tr><td>${TD.starsHTML(r.rarity, 0)}</td><td>${TD.CHARS[r.id].name}<small class="frag">残り欠片 ${TD.Gacha.fragmentsLeftOf(save, r.id)}</small></td><td>${(r.rate * 100).toFixed(2)}%</td></tr>`).join('')}</table>` : `<p class="small" style="text-align:center">すべての英雄の欠片が集まりました。</p>`) +
      `<p class="small">・召喚陣は、大陸に散った<b>英雄の魂の欠片</b>を呼び寄せます。<br>・はじめての欠片はその英雄の姿となって仲間になり、2つ目からは英雄が本来の力を取り戻していきます（顕現・最大${TD.GROWTH.maxLB}段階）。<br>・欠片がすべて集まった英雄は、もう召喚陣に現れません。同じ★の他の英雄が現れやすくなります。${maxedNames.length ? `<br>　欠片が集まりきった英雄：${maxedNames.map(esc).join('、')}` : ''}<br>・ある★の英雄の欠片がすべて集まると、その★はもう現れず、残りの★で呼び寄せやすさを分け合います。<br>・10回召喚では、★4以上の欠片が残っていれば、必ず1つ含まれます。<br>・すべての欠片が集まると、召喚はできなくなります。<br>・魔晶石はゲーム内で入手できるアイテムです。現実のお金は使いません。</p>` +
      `<div class="btn-row"><button class="btn primary" onclick="document.getElementById('modal').classList.remove('show')">閉じる</button></div>`);
  });

  function doPull(n) {
    const bn = TD.GACHA.banners[bannerIdx];
    const chk = TD.Gacha.canPull(save, n);
    if (!chk.ok) {
      alertBox(chk.reason === 'complete' ? 'すべての英雄の欠片が集まっています。もう召喚はできません'
        : chk.reason === 'few' ? `まだ眠る欠片が${TD.Gacha.remaining(save)}つしかないため、10回召喚はできません`
        : '魔晶石が足りません。ステージやミッションで集めましょう');
      return;
    }
    const results = TD.Gacha.pull(save, bn, n);
    // 古代の英雄の欠片が既定の数に届いたら知らせる（召喚の儀からリンを呼べる・力を取り戻せる）
    const an = results.filter(r => r.ancient).length;
    if (an) { const g = gainAncient(0, an); if (g.note) setTimeout(() => toast(g.note), 2600); }
    // 時の欠片：30・60・90個に届いたら声だけのストーリー、100個（クレア加入）ならその場面を、結果を閉じた後に流す
    const tf = results.filter(r => r.timeFrag || r.secret).length, now = save.secretFrags || 0, before = now - tf;
    summonAfter = tf ? [...TD.SECRET_VOICES, TD.SECRET_NEED].filter(x => before < x && now >= x).map(x => 'secret-' + x).filter(sid => !save.story[sid]) : [];
    TD.Live.track(save, 'pulls', n);
    persist();
    playSummon(results);
  }

  let summonAfter = [];   // 召喚の結果を閉じた後に流すストーリー
  function playSummon(results) {
    const fx = $('#summon-fx'), top = Math.max(...results.map(r => r.rarity));
    let phase = 0, timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    fx.className = `summon-fx show r${top}`;
    fx.innerHTML =
      `<div class="sf-circle"><i></i><i></i><i></i></div><div class="sf-flash"></div>` +
      `<div class="sf-results ${results.length === 1 ? 'single' : ''}"></div>` +
      `<div class="sf-skip">タップでスキップ</div>`;
    const showResults = () => {
      if (phase >= 1) return;
      phase = 1;
      timers.forEach(clearTimeout);
      fx.classList.add('reveal');
      const box = fx.querySelector('.sf-results');
      box.innerHTML = results.map((r, i) => {
        if (r.timeFrag) return `<div class="sf-card r5 ancient time" style="animation-delay:${results.length === 1 ? 0 : i * 0.12}s"><i class="time-frag big"></i><em class="lbup">欠片+1</em><div class="sf-name">時の欠片</div><small>${r.total}/${TD.SECRET_NEED}</small></div>`;
        if (r.ancient) return `<div class="sf-card r5 ancient" style="animation-delay:${results.length === 1 ? 0 : i * 0.12}s"><i class="ancient-frag big"></i><em class="lbup">欠片+1</em><div class="sf-name">古代の欠片</div><small>${r.total}/${TD.ANCIENT.need[TD.ANCIENT.need.length - 1]}</small></div>`;
        if (!r.id) return `<div class="sf-card r${r.rarity}" style="animation-delay:${results.length === 1 ? 0 : i * 0.12}s"><i class="gem big"></i><em class="conv">魔晶石+${r.converted}</em><div class="sf-name">魔晶石</div>${TD.starsHTML(r.rarity, 0)}</div>`;
        const d = TD.CHARS[r.id];
        const tag = r.secret ? '<em class="new">隠された英雄</em>' : r.isNew ? '<em class="new">新たな英雄</em>' : r.limitBreak ? `<em class="lbup">顕現${r.limitBreak}</em>` : `<em class="conv">魔晶石+${r.converted}</em>`;
        return `<div class="sf-card r${r.rarity}" style="animation-delay:${results.length === 1 ? 0 : i * 0.12}s">` +
          `${results.length === 1 ? TD.fullArtHTML(r.id) : TD.portraitHTML(r.id, true)}${tag}<div class="sf-name">${d.name}</div>${TD.starsHTML(r.rarity, 0)}` +
          (results.length === 1 ? `<div class="sf-title">${d.title}</div><div class="sf-line">「${d.lines.deploy}」</div>` : '') + `</div>`;
      }).join('');
      fx.querySelector('.sf-skip').textContent = '';
      later(() => {
        const btns = document.createElement('div');
        btns.className = 'sf-btns';
        btns.innerHTML = `<button class="btn ghost" data-act="close">OK</button>`;
        fx.appendChild(btns);
        btns.querySelector('[data-act=close]').onclick = ev => {
          ev.stopPropagation(); fx.className = 'summon-fx'; fx.innerHTML = ''; renderSummon();
          const list = summonAfter; summonAfter = [];
          const next = () => { const sid = list.shift(); if (sid) playStory(sid, next); else renderSummon(); };
          next();
        };
        phase = 2;
      }, results.length === 1 ? 500 : 1500);
    };
    fx.onclick = () => { if (phase === 0) showResults(); };
    later(showResults, 2200);
  }

  // ---------- 設定 ----------
  function openSettings() {
    const body = modal(
      `<div class="pause-title">設定</div>` +
      `<div class="brief-sec">プレイヤー名</div>` +
      `<div class="name-row"><input id="set-name" type="text" maxlength="10" value="${esc(save.playerName)}" placeholder="召喚士"><button class="btn ghost" data-act="name">変更</button></div>` +
      `<div class="brief-sec">アプリとしてインストール</div>` +
      `<p class="small">${installHelpText()}</p>` +
      (installPrompt ? `<button class="btn primary" data-act="install" style="width:100%">ホーム画面に追加する</button>` : '') +
      `<div class="brief-sec">バトル</div>` +
      `<label class="set-toggle"><span>スキルのカットインを表示<small>オフにすると発動時の演出を省略します</small></span><input type="checkbox" id="set-cutin" ${save.opts.cutin !== false ? 'checked' : ''}></label>` +
      `<div class="brief-sec">ストーリー</div>` +
      `<button class="btn ghost" data-act="story" style="width:100%">ストーリーを見返す</button>` +
      `<div class="brief-sec">データのバックアップ</div>` +
      `<p class="small">セーブデータはこのブラウザに保存されています。別の端末へ移すときは引き継ぎコードを使ってください。</p>` +
      `<textarea id="backup-code" rows="3" placeholder="ここに引き継ぎコードが表示されます／貼り付けてください"></textarea>` +
      `<div class="btn-row"><button class="btn ghost" data-act="export">コードを発行</button><button class="btn ghost" data-act="import">コードで復元</button></div>` +
      `<div class="brief-sec">その他</div>` +
      `<div class="btn-col"><button class="btn danger" data-act="reset">データを初期化</button><button class="btn primary" data-act="close">閉じる</button></div>`);
    body.querySelector('#set-cutin').onchange = e => { save.opts.cutin = e.target.checked; TD.prefs = save.opts; persist(); };
    const ta = body.querySelector('#backup-code');
    body.querySelector('[data-act=export]').onclick = () => {
      ta.value = TD.Save.exportCode(save); ta.select();
      try { navigator.clipboard.writeText(ta.value); } catch (e) { /* 手動コピーで可 */ }
    };
    body.querySelector('[data-act=import]').onclick = () => {
      try { save = TD.Save.importCode(ta.value); persist(); closeModal(); renderHome(); alertBox('データを復元しました'); }
      catch (e) { alertBox('コードが正しくありません'); }
    };
    body.querySelector('[data-act=reset]').onclick = () => {
      if (!confirm('本当にデータを初期化しますか？')) return;
      save = TD.Save.defaults(); persist(); closeModal(); renderHome(); checkGift();
    };
    body.querySelector('[data-act=close]').onclick = closeModal;
    body.querySelector('[data-act=name]').onclick = () => {
      const v = body.querySelector('#set-name').value.trim().replace(/[<>{}]/g, '').slice(0, 10);
      save.playerName = v; persist(); renderHome(); alertBox(`プレイヤー名を「${v || '召喚士'}」にしました`);
    };
    body.querySelector('[data-act=story]').onclick = () => { closeModal(); show('screen-story'); };
    const ib = body.querySelector('[data-act=install]');
    if (ib) ib.onclick = () => { closeModal(); promptInstall(); };
  }

  // ---------- PWA（アプリとしてインストール） ----------
  let installPrompt = null;
  const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function installHelpText() {
    if (isStandalone()) return 'アプリとしてインストール済みです。';
    if (installPrompt) return 'ボタンを押すと、ホーム画面にアプリとして追加できます。オフラインでも遊べます。';
    if (isIOS()) return 'Safari 下部の共有ボタン（□↑）→「ホーム画面に追加」でアプリとして追加できます。';
    return 'ブラウザのメニューから「アプリをインストール」または「ホーム画面に追加」を選んでください。';
  }
  async function promptInstall() {
    if (!installPrompt) { alertBox(installHelpText()); return; }
    installPrompt.prompt();
    try { await installPrompt.userChoice; } catch (e) { /* 無視 */ }
    installPrompt = null;
    renderHome();
  }
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; renderHome(); });
  window.addEventListener('appinstalled', () => { installPrompt = null; renderHome(); });
  $('#btn-install').addEventListener('click', promptInstall);
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { /* オフライン対応なしで続行 */ }));
  }

  // ---------- 起動 ----------
  $('#title-screen').addEventListener('click', () => {
    $('#title-screen').classList.add('hide');
    naviSay(naviLines()[0]);
    // 起動時の流れ：プロローグ → 初回プレゼント（ログイン報酬はデイリーミッションで受け取る）
    const after = () => {
      for (const sid in TD.STORY) if (TD.STORY[sid].join && save.story[sid] && !owns(TD.STORY[sid].join)) joinDark(TD.STORY[sid].join, false);
      TD.Live.ensureDaily(save); persist(); renderHome(); checkForcedRin(checkGift);
    };
    if (!save.story.prologue) setTimeout(() => playStory('prologue', after), 500);
    else setTimeout(after, 400);
  });
  show('screen-home');
  TD.app = { show, openQuest, startBattle, playStory, get save() { return save; }, lockedIn, partyKey };   // lockedIn・partyKey は調整用のボットが使う
})();
