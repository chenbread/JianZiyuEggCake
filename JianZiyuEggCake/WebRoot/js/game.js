// ============================================================================
// 《簡梓育雞蛋糕：夜市食神傳奇》 Main Game Engine & UI Controller
// ============================================================================
(function () {
  'use strict';

  const D = window.GameData;

  function createDefaultSave() {
    return {
      version: 1,
      day: 1,
      coins: 150,
      tokens: 4,
      currentChapter: 1,
      chapterStars: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 },
      defeatedBosses: [],
      stallTier: 1,
      selectedBatter: 'classic',
      selectedFilling: 'custard',
      selectedTopping: 'plain',
      selectedMold: 'oval',
      unlockedBatters: ['classic'],
      unlockedFillings: ['none', 'custard'],
      unlockedToppings: ['plain'],
      unlockedMolds: ['oval'],
      discoveredRecipes: [],
      metCustomers: ['kid_girl', 'grandma'],
      claimedAchievements: [],
      seenStories: [],
      upgrades: {
        grill_slots: 0,
        burner_speed: 0,
        nonstick_coat: 0,
        mist_fan: 0,
        neon_sign: 0,
        tray_warmer: 0
      },
      staffLevels: {
        apprentice_yu: 0,
        packer_qing: 0,
        store_cat: 0,
        delivery_fleet: 0
      },
      dailyWhiskBuff: 0, // % bonus from morning whisking mini-game
      lastTimestamp: Date.now(),
      settings: {
        bgm: true,
        sfx: true,
        haptics: true,
        autoServe: false
      },
      stats: {
        totalBaked: 0,
        totalServed: 0,
        perfectFlips: 0,
        bestCombo: 0,
        feversTriggered: 0,
        totalCoinsEarned: 150,
        catsServed: 0,
        minigamesPlayed: 0,
        gachaPulls: 0
      }
    };
  }

  // Merge loaded save cleanly with default schema
  function hydrateSave(raw) {
    const base = createDefaultSave();
    if (!raw || typeof raw !== 'object') return base;
    return {
      ...base,
      ...raw,
      chapterStars: { ...base.chapterStars, ...(raw.chapterStars || {}) },
      upgrades: { ...base.upgrades, ...(raw.upgrades || {}) },
      staffLevels: { ...base.staffLevels, ...(raw.staffLevels || {}) },
      settings: { ...base.settings, ...(raw.settings || {}) },
      stats: { ...base.stats, ...(raw.stats || {}) }
    };
  }

  const State = hydrateSave(
    (() => {
      try {
        const s = localStorage.getItem('jianziyu_eggcake_save_v1');
        return s ? JSON.parse(s) : null;
      } catch (_) {
        return null;
      }
    })()
  );

  // Runtime transient session state (not serialized directly)
  State.session = {
    mode: 'idle', // 'idle' | 'day' | 'boss' | 'zen'
    timeLeft: 0,
    dayCoins: 0,
    dayServed: 0,
    dayPerfects: 0,
    bossEnemyScore: 0,
    bossTarget: 0,
    combo: 0,
    feverGauge: 0, // 0..100
    feverTime: 0, // seconds remaining
    slots: [],
    tray: [],
    customers: [],
    custSpawnTimer: 1.5,
    passiveAcc: 0,
    qingHealAcc: 0,
    yuPourAcc: 0,
    activeTab: 'stall',
    workshopSubtab: 'upgrades',
    codexSubtab: 'recipes'
  };

  window.GameState = State;

  // Native iOS Save Vault callback when native app loads Application Support/savegame.json
  window.__onNativeSaveLoaded = function (nativeJsonStr) {
    try {
      const parsed = typeof nativeJsonStr === 'string' ? JSON.parse(nativeJsonStr) : nativeJsonStr;
      if (parsed && parsed.stats && (parsed.stats.totalCoinsEarned || 0) >= State.stats.totalCoinsEarned) {
        const merged = hydrateSave(parsed);
        const sess = State.session;
        Object.assign(State, merged);
        State.session = sess;
        syncAudioSettings();
        rebuildGrillSlots();
        refreshAllUI();
      }
    } catch (e) {
      console.warn('Native save parse warning:', e);
    }
  };

  function persistSave() {
    State.lastTimestamp = Date.now();
    const clean = { ...State };
    delete clean.session;
    window.NativeBridge.saveGame(clean);
  }

  // ==========================================================================
  // Derived Stats & Multipliers
  // ==========================================================================
  function getTotalStars() {
    return Object.values(State.chapterStars).reduce((a, b) => a + (b || 0), 0);
  }

  function getSlotCount() {
    return [4, 6, 8, 9][State.upgrades.grill_slots || 0] || 4;
  }

  function getTrayCapacity() {
    return 3 + (State.upgrades.tray_warmer || 0);
  }

  function getBakeSpeedMult() {
    let mult = 1 + (State.upgrades.burner_speed || 0) * 0.14;
    if (State.dailyWhiskBuff > 0) mult *= 1 + State.dailyWhiskBuff * 0.004;
    if (State.session.feverTime > 0) mult *= 2.05;
    return mult;
  }

  function getGoldenZoneRange() {
    const bonus = (State.upgrades.nonstick_coat || 0) * 0.025 +
      (State.discoveredRecipes.includes('r07') ? 0.02 : 0);
    return [Math.max(0.54, 0.66 - bonus), Math.min(0.98, 0.92 + bonus * 0.5)];
  }

  function getAntiBurnSeconds() {
    const base = 9.5;
    const coat = 1 + (State.upgrades.nonstick_coat || 0) * 0.18;
    const rec = State.discoveredRecipes.includes('r17') ? 1.05 : 1;
    return base * coat * rec;
  }

  function getDeliveryIncomePerSec() {
    const lv = State.staffLevels.delivery_fleet || 0;
    if (lv <= 0) return 0;
    const stallMult = (D.STALL_TIERS.find((t) => t.tier === State.stallTier) || D.STALL_TIERS[0]).reputationMult;
    return Math.round((lv * 3.2 * stallMult) * 10) / 10;
  }

  function computeCakePrice(cake, customer = null) {
    const batter = D.BATTERS.find((b) => b.id === cake.batterId) || D.BATTERS[0];
    const filling = D.FILLINGS.find((f) => f.id === cake.fillingId) || D.FILLINGS[0];
    const topping = D.TOPPINGS.find((t) => t.id === cake.toppingId) || D.TOPPINGS[0];
    const mold = D.MOLDS.find((m) => m.id === cake.moldId) || D.MOLDS[0];
    const stall = D.STALL_TIERS.find((t) => t.tier === State.stallTier) || D.STALL_TIERS[0];
    const chapter = D.CHAPTERS.find((c) => c.id === State.currentChapter) || D.CHAPTERS[0];

    let raw = batter.basePrice + filling.addPrice + topping.addPrice;
    // Recipe passive flat bonus
    raw += State.discoveredRecipes.length * 1.2;

    let mult = mold.mult * stall.reputationMult;
    mult *= 1 + (State.upgrades.neon_sign || 0) * 0.10;
    if (State.dailyWhiskBuff > 0) mult *= 1 + State.dailyWhiskBuff / 100;
    if (cake.perfect) mult *= 1.25;
    if (State.session.feverTime > 0) mult *= 1.55;
    if (chapter.teaBonus && (batter.id === 'matcha' || batter.id === 'earlgrey')) {
      mult *= chapter.teaBonus;
    }
    if (chapter.tipMult) mult *= chapter.tipMult;
    if ((State.staffLevels.packer_qing || 0) >= 3) mult *= 1.20;

    if (customer) {
      mult *= customer.tipRate || 1.0;
      if (customer.favMold === cake.moldId) {
        mult *= 1.28 + (mold.tipBonus || 0);
      }
      if (customer.toppingId && customer.toppingId === cake.toppingId && cake.toppingId !== 'plain') {
        mult *= 1.15;
      }
    }

    // Combo bonus up to +40%
    mult *= 1 + Math.min(0.4, State.session.combo * 0.02);

    return Math.max(25, Math.round(raw * mult));
  }

  // ==========================================================================
  // Toast & Modal Helpers
  // ==========================================================================
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast-banner');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
  }

  function openModal(innerHTML) {
    const backdrop = document.getElementById('modal-backdrop');
    const box = document.getElementById('modal-box');
    if (!backdrop || !box) return;
    box.innerHTML = innerHTML;
    backdrop.classList.remove('hidden');
  }

  function closeModal() {
    window.MiniGames.stop();
    const backdrop = document.getElementById('modal-backdrop');
    if (backdrop) backdrop.classList.add('hidden');
  }

  // ==========================================================================
  // Grill Slots & Warming Tray Setup
  // ==========================================================================
  function makeEmptySlot(index) {
    return {
      index,
      state: 'empty', // 'empty' | 'side1' | 'side2' | 'ready' | 'burnt'
      batterId: 'classic',
      fillingId: 'none',
      toppingId: 'plain',
      moldId: 'oval',
      progress: 0, // 0..1.35
      burnTimer: 0,
      perfect: false,
      flipAnim: 0
    };
  }

  function rebuildGrillSlots() {
    const count = getSlotCount();
    const old = State.session.slots || [];
    const next = [];
    for (let i = 0; i < count; i++) {
      next.push(old[i] || makeEmptySlot(i));
    }
    State.session.slots = next;

    const grid = document.getElementById('grill-grid');
    if (!grid) return;
    grid.className = `grill-iron-plate slots-${count}`;
    grid.innerHTML = '';

    next.forEach((slot, idx) => {
      const cell = document.createElement('div');
      cell.className = 'grill-slot';
      cell.id = `grill-slot-${idx}`;
      cell.innerHTML = `
        <div class="slot-status-pill">
          <span id="slot-tag-${idx}" class="slot-action-tag">點擊倒漿</span>
          <span id="slot-icons-${idx}"></span>
        </div>
        <canvas id="slot-canvas-${idx}" class="slot-canvas"></canvas>
        <div class="slot-heat-bar">
          <div class="slot-golden-marker" id="slot-gzone-${idx}"></div>
          <div class="slot-heat-fill" id="slot-fill-${idx}"></div>
        </div>
      `;
      cell.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        window.AudioEngine.unlock();
        onTapGrillSlot(idx);
      });
      grid.appendChild(cell);
    });
  }

  function onTapGrillSlot(idx) {
    const slot = State.session.slots[idx];
    if (!slot) return;

    // 1. Empty -> Pour selected Batter & selected Filling!
    if (slot.state === 'empty') {
      slot.state = 'side1';
      slot.batterId = State.selectedBatter;
      slot.fillingId = State.selectedFilling;
      slot.toppingId = State.selectedTopping;
      slot.moldId = State.selectedMold;
      slot.progress = 0;
      slot.burnTimer = 0;
      slot.perfect = false;
      window.AudioEngine.sfx('pour');
      window.NativeBridge.haptic('pour');
      updateGrillSlotDOM(idx);
      return;
    }

    // 2. Side 1 -> Update filling if early (<0.52), OR Flip Cast-Iron Mold if >= 0.52!
    if (slot.state === 'side1') {
      if (slot.progress < 0.50 && State.session.feverTime <= 0) {
        if (slot.fillingId !== State.selectedFilling) {
          slot.fillingId = State.selectedFilling;
          window.AudioEngine.sfx('filling');
          window.NativeBridge.haptic('filling');
          showToast('✨ 已更換爆漿內餡！等待進入黃金區翻面');
        } else {
          showToast('⏳ 麵糊冒泡熟成中…進入金色區間再翻面最酥脆！');
        }
        return;
      }

      // Flip the mold!
      const [gMin, gMax] = getGoldenZoneRange();
      const isPerfect =
        State.session.feverTime > 0 || (slot.progress >= gMin && slot.progress <= gMax);

      slot.state = 'side2';
      slot.progress = 0;
      slot.perfect = isPerfect;
      slot.flipAnim = performance.now();

      if (isPerfect) {
        State.stats.perfectFlips++;
        State.session.dayPerfects++;
        window.AudioEngine.sfx('flipPerfect');
        window.NativeBridge.haptic('flipPerfect');
        stageRenderer && stageRenderer.spawnFloatingText('✨ 黃金翻面 PERFECT!', '#FFE066', 0.35, 0.45);
      } else {
        window.AudioEngine.sfx('flipGood');
        window.NativeBridge.haptic('flipGood');
      }
      updateGrillSlotDOM(idx);
      return;
    }

    // 3. Side 2 -> If nearly done (>= 0.88), allow early crisp harvest, else remind
    if (slot.state === 'side2') {
      if (slot.progress >= 0.88) {
        slot.state = 'ready';
        slot.toppingId = State.selectedTopping;
        harvestSlotToTray(idx);
      } else {
        showToast('🔥 第二面烘烤鎖住肉汁中，馬上出爐！');
      }
      return;
    }

    // 4. Ready -> Harvest piping-hot egg cake into Kraft Paper Bag Warming Tray!
    if (slot.state === 'ready') {
      slot.toppingId = State.selectedTopping;
      harvestSlotToTray(idx);
      return;
    }

    // 5. Burnt -> Clean burnt charcoal from iron cavity
    if (slot.state === 'burnt') {
      Object.assign(slot, makeEmptySlot(idx));
      window.AudioEngine.sfx('trash');
      window.NativeBridge.haptic('light');
      updateGrillSlotDOM(idx);
    }
  }

  function harvestSlotToTray(idx) {
    const slot = State.session.slots[idx];
    if (!slot || slot.state !== 'ready') return;

    const cap = getTrayCapacity();
    if (State.session.tray.length >= cap) {
      // Try auto-serving a matching customer directly if tray is full!
      const directCustIdx = findMatchingCustomerForCake(slot);
      if (directCustIdx !== -1) {
        const cakeObj = extractCakeFromSlot(slot, idx);
        serveCakeToCustomer(cakeObj, directCustIdx);
        return;
      }
      showToast('🛍️ 保溫紙袋架滿了！請先點擊客人遞餐或清理紙袋');
      window.NativeBridge.haptic('error');
      return;
    }

    const cake = extractCakeFromSlot(slot, idx);
    State.session.tray.push(cake);
    window.AudioEngine.sfx('harvest');
    window.NativeBridge.haptic('harvest');

    renderTrayDOM();
    renderCustomerQueueDOM();

    // If Packer Xiao Qing Lv1+ or Auto-Serve setting is active, automatically deliver!
    if ((State.staffLevels.packer_qing || 0) >= 1 || State.settings.autoServe) {
      tryAutoServeFromTray();
    }
  }

  function extractCakeFromSlot(slot, idx) {
    const cake = {
      id: 'cake_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      batterId: slot.batterId,
      fillingId: slot.fillingId,
      toppingId: slot.toppingId,
      moldId: slot.moldId,
      perfect: slot.perfect
    };
    Object.assign(slot, makeEmptySlot(idx));
    updateGrillSlotDOM(idx);

    State.stats.totalBaked++;
    checkSignatureRecipeDiscovery(cake);
    checkAchievements();
    return cake;
  }

  function checkSignatureRecipeDiscovery(cake) {
    const match = D.SIGNATURE_RECIPES.find(
      (r) =>
        r.batter === cake.batterId &&
        r.filling === cake.fillingId &&
        r.mold === cake.moldId
    );
    if (match && !State.discoveredRecipes.includes(match.id)) {
      State.discoveredRecipes.push(match.id);
      State.tokens += 1;
      window.AudioEngine.sfx('gachaWin');
      window.NativeBridge.haptic('fever');
      showToast(`📜 研發新百味烤譜：《${match.name}》！獲贈 🌟+1`);
      persistSave();
      refreshTopHUD();
    }
  }

  // ==========================================================================
  // Customer Spawning, Matching & Serving
  // ==========================================================================
  function spawnCustomer() {
    const chapter = D.CHAPTERS.find((c) => c.id === State.currentChapter) || D.CHAPTERS[0];
    if (State.session.customers.length >= chapter.maxQueue) return;

    const eligible = D.CUSTOMERS.filter((c) => !c.minChapter || State.currentChapter >= c.minChapter);
    const tpl = eligible[Math.floor(Math.random() * eligible.length)];

    if (!State.metCustomers.includes(tpl.id)) {
      State.metCustomers.push(tpl.id);
    }

    const bId = State.unlockedBatters[Math.floor(Math.random() * State.unlockedBatters.length)];
    const fId = State.unlockedFillings[Math.floor(Math.random() * State.unlockedFillings.length)];
    let tId = 'plain';
    if (State.unlockedToppings.length > 1 && (State.currentChapter >= 2 || Math.random() < 0.45)) {
      tId = State.unlockedToppings[Math.floor(Math.random() * State.unlockedToppings.length)];
    }

    const patienceMult =
      (1 + (State.upgrades.mist_fan || 0) * 0.15) *
      (1 + (State.staffLevels.store_cat || 0) * 0.12) *
      (State.discoveredRecipes.includes('r14') ? 1.05 : 1);

    const maxPat = Math.round(tpl.patience * patienceMult);

    const cust = {
      uid: 'c_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      tplId: tpl.id,
      name: tpl.name.split('・')[1] || tpl.name,
      fullName: tpl.name,
      emoji: tpl.emoji,
      batterId: bId,
      fillingId: fId,
      toppingId: tId,
      favMold: tpl.favMold,
      tipRate: tpl.tipRate,
      isCatVisitor: Boolean(tpl.isCatVisitor),
      happyQuote: tpl.happyQuote,
      patience: maxPat,
      maxPatience: maxPat
    };

    if (cust.isCatVisitor) {
      window.AudioEngine.sfx('cat');
    }

    State.session.customers.push(cust);
    renderCustomerQueueDOM();
  }

  function doesCakeMatchCustomer(cake, cust) {
    // Stray cat visitor happily accepts ANY golden egg cake!
    if (cust.isCatVisitor) return true;
    return cake.batterId === cust.batterId && cake.fillingId === cust.fillingId;
  }

  function findMatchingCakeInTray(cust) {
    // Prefer exact topping & favorite mold match first!
    let bestIdx = -1;
    let bestScore = -1;
    State.session.tray.forEach((cake, idx) => {
      if (!doesCakeMatchCustomer(cake, cust)) return;
      let sc = 10;
      if (cake.perfect) sc += 5;
      if (cake.moldId === cust.favMold) sc += 8;
      if (cake.toppingId === cust.toppingId) sc += 4;
      if (sc > bestScore) {
        bestScore = sc;
        bestIdx = idx;
      }
    });
    return bestIdx;
  }

  function findMatchingCustomerForCake(cake) {
    let bestIdx = -1;
    let lowestPatience = Infinity;
    State.session.customers.forEach((cust, idx) => {
      if (doesCakeMatchCustomer(cake, cust)) {
        if (cust.patience < lowestPatience) {
          lowestPatience = cust.patience;
          bestIdx = idx;
        }
      }
    });
    return bestIdx;
  }

  function tryAutoServeFromTray() {
    for (let cIdx = 0; cIdx < State.session.customers.length; cIdx++) {
      const cust = State.session.customers[cIdx];
      const trayIdx = findMatchingCakeInTray(cust);
      if (trayIdx !== -1) {
        const [cake] = State.session.tray.splice(trayIdx, 1);
        serveCakeToCustomer(cake, cIdx);
        renderTrayDOM();
        return true;
      }
    }
    return false;
  }

  function onTapCustomerCard(custUid) {
    const cIdx = State.session.customers.findIndex((c) => c.uid === custUid);
    if (cIdx === -1) return;
    const cust = State.session.customers[cIdx];

    const trayIdx = findMatchingCakeInTray(cust);
    if (trayIdx !== -1) {
      const [cake] = State.session.tray.splice(trayIdx, 1);
      serveCakeToCustomer(cake, cIdx);
      renderTrayDOM();
      return;
    }

    // Helpful shortcut: tapping an unserved customer auto-selects their ordered Batter + Filling + Topping!
    State.selectedBatter = cust.batterId;
    State.selectedFilling = cust.fillingId;
    if (State.unlockedToppings.includes(cust.toppingId)) {
      State.selectedTopping = cust.toppingId;
    }
    if (State.unlockedMolds.includes(cust.favMold)) {
      State.selectedMold = cust.favMold;
    }
    window.AudioEngine.sfx('click');
    window.NativeBridge.haptic('light');
    renderIngredientDock();
    updateActiveMoldButton();
    const bName = (D.BATTERS.find((b) => b.id === cust.batterId) || {}).short;
    const fName = (D.FILLINGS.find((f) => f.id === cust.fillingId) || {}).short;
    showToast(`👌 已自動切換配方：【${bName}＋${fName}】點擊空烤模即可倒漿！`);
  }

  function serveCakeToCustomer(cake, custIdx) {
    const cust = State.session.customers[custIdx];
    if (!cust) return;

    const payout = computeCakePrice(cake, cust);
    State.coins += payout;
    State.stats.totalCoinsEarned += payout;
    State.stats.totalServed++;
    State.session.dayCoins += payout;
    State.session.dayServed++;

    // Combo & Fever Charge
    State.session.combo++;
    if (State.session.combo > State.stats.bestCombo) {
      State.stats.bestCombo = State.session.combo;
    }

    if (State.session.feverTime <= 0) {
      const gain = (cake.perfect ? 22 : 15) * (State.discoveredRecipes.includes('r11') ? 1.1 : 1);
      State.session.feverGauge = Math.min(100, State.session.feverGauge + gain);
      if (State.session.feverGauge >= 100) {
        triggerFeverMode();
      }
    }

    // Lucky Golden Egg Token drop from Cat Visitor or Store Cat "阿圓"!
    let tokenBonus = 0;
    if (cust.isCatVisitor) {
      State.stats.catsServed++;
      if (Math.random() < 0.65) tokenBonus = 1;
    } else if ((State.staffLevels.store_cat || 0) >= 1) {
      const chance = 0.05 * State.staffLevels.store_cat;
      if (Math.random() < chance) tokenBonus = 1;
    }
    if (tokenBonus > 0) {
      State.tokens += tokenBonus;
    }

    window.AudioEngine.sfx('serve');
    window.NativeBridge.haptic('serve');

    if (stageRenderer) {
      const xPos = Math.min(0.9, 0.42 + custIdx * 0.16);
      stageRenderer.spawnFloatingText(
        `+$${payout}${tokenBonus ? ' 🌟+1' : ''}`,
        '#FFD966',
        xPos,
        0.52
      );
      stageRenderer.spawnBurst(xPos, 0.58, cake.perfect ? '#FFE066' : '#F4A836', 10);
    }

    State.session.customers.splice(custIdx, 1);
    renderCustomerQueueDOM();
    refreshTopHUD();
    updateFeverStripDOM();
    checkAchievements();
    persistSave();
  }

  function triggerFeverMode() {
    State.session.feverGauge = 0;
    State.session.feverTime = 10.5 + (State.discoveredRecipes.includes('r20') ? 1.0 : 0);
    State.stats.feversTriggered++;
    window.AudioEngine.sfx('fever');
    window.AudioEngine.startBGM('fever');
    window.NativeBridge.haptic('fever');
    showToast('🔥 梓育狂熱時刻 FEVER！烤速翻倍・全完美不燒焦・收益飆升！');
    if (stageRenderer) {
      stageRenderer.spawnBurst(0.5, 0.35, '#FFD644', 24);
    }
  }

  // ==========================================================================
  // Business Day, Culinary Boss PK & Zen Free-Bake Modes
  // ==========================================================================
  function startBusinessDay() {
    window.AudioEngine.unlock();
    const chapter = D.CHAPTERS.find((c) => c.id === State.currentChapter) || D.CHAPTERS[0];
    State.session.mode = 'day';
    State.session.timeLeft = chapter.dayDuration;
    State.session.dayCoins = 0;
    State.session.dayServed = 0;
    State.session.dayPerfects = 0;
    State.session.combo = 0;
    State.session.customers = [];
    State.session.custSpawnTimer = 0.6;

    window.AudioEngine.startBGM(chapter.bgm);
    document.getElementById('day-control-overlay').classList.add('hidden');
    document.getElementById('boss-score-banner').style.display = 'none';

    spawnCustomer();
    refreshTopHUD();
    showToast(`🏮 第 ${State.day} 天開張營業！【${chapter.name}】`);
  }

  function startBossBattle(chapterId) {
    window.AudioEngine.unlock();
    State.currentChapter = chapterId;
    const chapter = D.CHAPTERS.find((c) => c.id === chapterId) || D.CHAPTERS[0];
    const boss = chapter.boss;

    openModal(`
      <div style="text-align:center;">
        <div style="font-size:52px; line-height:1.1;">${boss.avatar}</div>
        <h3 class="modal-title" style="margin-top:8px;">⚔️ 食神踢館對決：${boss.name}</h3>
        <p style="margin:4px 0 10px; font-size:12.5px; color:var(--gold-honey); font-weight:700;">${boss.title} ｜ 限時 50 秒營業額對決</p>
        <div style="background:rgba(0,0,0,0.35); border:1px solid var(--border-wood); border-radius:12px; padding:12px; font-size:13px; line-height:1.5; color:var(--text-cream); margin-bottom:12px;">
          ${boss.taunt}
        </div>
        <p style="font-size:12px; color:var(--text-warm); margin:0 0 14px;">
          🎯 勝利目標：50 秒內營業得分超越 <b>$${boss.targetScore}</b><br/>
          🎁 首勝獎勵：<b>💰 $${boss.rewardCoins}</b> ＋ <b>🌟 ${boss.rewardTokens} 金蛋幣</b> ＋ 傳說烤模
        </p>
        <div style="display:flex; gap:8px;">
          <button id="modal-cancel-boss" class="btn-secondary-wood" style="flex:1;">稍後再戰</button>
          <button id="modal-go-boss" class="btn-primary-gold" style="flex:2;">🔥 點火迎戰！</button>
        </div>
      </div>
    `);

    document.getElementById('modal-cancel-boss').onclick = closeModal;
    document.getElementById('modal-go-boss').onclick = () => {
      closeModal();
      switchMainTab('stall');
      State.session.mode = 'boss';
      State.session.timeLeft = 50;
      State.session.dayCoins = 0;
      State.session.dayServed = 0;
      State.session.dayPerfects = 0;
      State.session.bossEnemyScore = 0;
      State.session.bossTarget = boss.targetScore;
      State.session.combo = 0;
      State.session.customers = [];
      State.session.custSpawnTimer = 0.4;

      window.AudioEngine.startBGM('fever');
      document.getElementById('day-control-overlay').classList.add('hidden');
      const banner = document.getElementById('boss-score-banner');
      banner.style.display = 'inline-block';
      banner.textContent = `⚔️ 梓育 $0 : $0 ${boss.name.split('・')[0]}`;
      spawnCustomer();
      spawnCustomer();
      refreshAllUI();
    };
  }

  function toggleZenMode() {
    window.AudioEngine.unlock();
    if (State.session.mode === 'zen') {
      State.session.mode = 'idle';
      State.session.customers = [];
      document.getElementById('day-control-overlay').classList.remove('hidden');
      renderCustomerQueueDOM();
      refreshTopHUD();
      showToast('🍵 已結束自由烘烤，隨時可正式開張營業！');
      return;
    }
    const chapter = D.CHAPTERS.find((c) => c.id === State.currentChapter) || D.CHAPTERS[0];
    State.session.mode = 'zen';
    State.session.customers = [];
    State.session.custSpawnTimer = 1.0;
    window.AudioEngine.startBGM(chapter.bgm);
    document.getElementById('day-control-overlay').classList.add('hidden');
    document.getElementById('boss-score-banner').style.display = 'none';
    spawnCustomer();
    refreshTopHUD();
    showToast('♾️ 進入禪意自由烤模式（無時間壓力・不會燒焦・自由研發百味烤譜！點擊右上計時器可退出）');
  }

  function finishDayOrBoss() {
    const chapter = D.CHAPTERS.find((c) => c.id === State.currentChapter) || D.CHAPTERS[0];
    const wasBoss = State.session.mode === 'boss';
    State.session.mode = 'idle';
    State.session.feverTime = 0;
    State.session.customers = [];
    document.getElementById('day-control-overlay').classList.remove('hidden');
    document.getElementById('boss-score-banner').style.display = 'none';
    renderCustomerQueueDOM();
    window.AudioEngine.startBGM(chapter.bgm);

    if (wasBoss) {
      const boss = chapter.boss;
      const myScore = State.session.dayCoins;
      const enemyFinal = Math.round(State.session.bossEnemyScore);
      const won = myScore >= Math.max(enemyFinal, Math.round(boss.targetScore * 0.88));

      let rewardHtml = '';
      if (won) {
        const firstTime = !State.defeatedBosses.includes(chapter.id);
        const coinPrize = firstTime ? boss.rewardCoins : Math.round(boss.rewardCoins * 0.35);
        const tokenPrize = firstTime ? boss.rewardTokens : 1;
        State.coins += coinPrize;
        State.stats.totalCoinsEarned += coinPrize;
        State.tokens += tokenPrize;

        let moldNote = '';
        if (firstTime) {
          State.defeatedBosses.push(chapter.id);
          if (boss.rewardMold && !State.unlockedMolds.includes(boss.rewardMold)) {
            State.unlockedMolds.push(boss.rewardMold);
            const mObj = D.MOLDS.find((m) => m.id === boss.rewardMold);
            moldNote = `<div style="margin-top:6px; color:#FFE066; font-weight:800;">🎁 奪得傳說模具：【${mObj ? mObj.icon + ' ' + mObj.name : boss.rewardMold}】！</div>`;
          }
        }
        window.AudioEngine.sfx('gachaWin');
        window.NativeBridge.haptic('fever');
        rewardHtml = `
          <div style="background:rgba(94,194,105,0.16); border:1px solid #6FE07B; border-radius:12px; padding:10px; font-size:13px;">
            <div>🏆 <b>食神對決大獲全勝！</b></div>
            <div style="margin-top:4px; font-size:12px; color:var(--text-warm);">${boss.winQuote}</div>
            <div style="margin-top:6px; color:var(--gold-bright);">獲得獎金 💰 +$${coinPrize} ｜ 金蛋幣 🌟 +${tokenPrize}</div>
            ${moldNote}
          </div>
        `;
        if (chapter.id === 6 && !State.seenStories.includes('ch6_win')) {
          State.seenStories.push('ch6_win');
        }
      } else {
        window.AudioEngine.sfx('burn');
        rewardHtml = `
          <div style="background:rgba(224,67,45,0.16); border:1px solid #E05A47; border-radius:12px; padding:10px; font-size:12.5px;">
            惜敗一場！去【梓育工坊】升級爐火速度、擴充烤爐格數或先玩【打蛋備料】拿加成後再挑戰吧！
          </div>
        `;
      }

      checkAchievements();
      persistSave();
      refreshAllUI();

      openModal(`
        <h3 class="modal-title">${won ? '🏆 食神踢館勝利！' : '⚔️ 食神對決結算'}</h3>
        <div style="display:flex; justify-content:space-around; text-align:center; padding:8px 0;">
          <div>
            <div style="font-size:12px; color:var(--text-warm);">🧑‍🍳 簡梓育雞蛋糕</div>
            <div style="font-size:22px; font-weight:900; color:var(--gold-bright);">$${myScore}</div>
          </div>
          <div style="font-size:20px; align-self:center;">VS</div>
          <div>
            <div style="font-size:12px; color:var(--text-warm);">${boss.avatar} ${boss.name.split('・')[0]}</div>
            <div style="font-size:22px; font-weight:900; color:#FF9F7A;">$${enemyFinal}</div>
          </div>
        </div>
        ${rewardHtml}
        <button id="btn-close-boss-res" class="btn-primary-gold">繼續經營攤位</button>
      `);
      document.getElementById('btn-close-boss-res').onclick = closeModal;
      return;
    }

    // Standard Business Day Summary
    const earned = State.session.dayCoins;
    let starsWon = 0;
    chapter.starTargets.forEach((t) => {
      if (earned >= t) starsWon++;
    });

    const prevStars = State.chapterStars[chapter.id] || 0;
    let newStarTokens = 0;
    if (starsWon > prevStars) {
      newStarTokens = (starsWon - prevStars) * 2;
      State.chapterStars[chapter.id] = starsWon;
      State.tokens += newStarTokens;
    }

    State.day++;
    State.dailyWhiskBuff = 0; // Reset daily morning whisk buff
    window.AudioEngine.sfx('gachaWin');
    checkAchievements();
    persistSave();
    refreshAllUI();

    const starDisplay = '★'.repeat(starsWon) + '☆'.repeat(3 - starsWon);
    openModal(`
      <h3 class="modal-title">🏮 第 ${State.day - 1} 天收攤結算</h3>
      <div style="text-align:center; font-size:28px; color:var(--gold-bright); letter-spacing:4px;">${starDisplay}</div>
      <div style="background:rgba(0,0,0,0.32); border:1px solid var(--border-wood); border-radius:14px; padding:12px; display:grid; grid-template-columns:1fr 1fr; gap:10px; font-size:13px;">
        <div>💰 今日營業額：<b style="color:var(--gold-bright);">$${earned}</b></div>
        <div>🛍️ 招待顧客：<b style="color:var(--gold-bright);">${State.session.dayServed} 位</b></div>
        <div>✨ 黃金翻面：<b style="color:var(--gold-bright);">${State.session.dayPerfects} 次</b></div>
        <div>🔥 最高連擊：<b style="color:var(--gold-bright);">${State.session.combo} 連擊</b></div>
      </div>
      ${
        newStarTokens > 0
          ? `<div style="text-align:center; font-size:13px; color:#77E885; font-weight:800;">🎉 突破章節星級紀錄！獲贈 🌟 +${newStarTokens} 金蛋扭蛋幣！</div>`
          : `<div style="text-align:center; font-size:12px; color:var(--text-warm);">下一星級目標：單日營業額達 $${chapter.starTargets[Math.min(2, starsWon)]}</div>`
      }
      <button id="btn-next-day-ok" class="btn-primary-gold">邁向第 ${State.day} 天！</button>
    `);
    document.getElementById('btn-next-day-ok').onclick = closeModal;
  }

  // ==========================================================================
  // Main 60/120fps Simulation Loop
  // ==========================================================================
  let stageRenderer = null;
  let lastFrameTs = performance.now();

  function mainLoop(nowMs) {
    const dt = Math.min(0.08, (nowMs - lastFrameTs) / 1000);
    lastFrameTs = nowMs;

    // 1. Passive Delivery Fleet Earnings (梓育快送車隊)
    const passiveRate = getDeliveryIncomePerSec();
    if (passiveRate > 0) {
      State.session.passiveAcc += passiveRate * dt;
      if (State.session.passiveAcc >= 1) {
        const whole = Math.floor(State.session.passiveAcc);
        State.session.passiveAcc -= whole;
        State.coins += whole;
        State.stats.totalCoinsEarned += whole;
        refreshTopHUD();
      }
    }

    // 2. Fever Timer Countdown
    if (State.session.feverTime > 0) {
      State.session.feverTime = Math.max(0, State.session.feverTime - dt);
      if (State.session.feverTime === 0 && State.session.mode !== 'boss') {
        const chapter = D.CHAPTERS.find((c) => c.id === State.currentChapter) || D.CHAPTERS[0];
        window.AudioEngine.startBGM(chapter.bgm);
      }
      updateFeverStripDOM();
    }

    // 3. Cast-Iron Grill Baking Physics
    const bakeSpeed = getBakeSpeedMult();
    const antiBurnMax = getAntiBurnSeconds();
    const yuLv = State.staffLevels.apprentice_yu || 0;

    State.session.slots.forEach((slot, idx) => {
      if (slot.state === 'side1') {
        // Side 1 takes ~4.4s base to reach 100%
        slot.progress += (dt / 4.4) * bakeSpeed;

        // Apprentice Xiao Yu Lv2 auto-flips in Golden Zone!
        const [gMin] = getGoldenZoneRange();
        if (yuLv >= 2 && slot.progress >= gMin + 0.08) {
          onTapGrillSlot(idx);
          return;
        }

        if (slot.progress >= 1.38 && State.session.feverTime <= 0 && State.session.mode !== 'zen') {
          slot.state = 'burnt';
          window.AudioEngine.sfx('burn');
          window.NativeBridge.haptic('burn');
        }
        updateGrillSlotDOM(idx);
      } else if (slot.state === 'side2') {
        // Side 2 takes ~3.6s base to finish baking
        slot.progress += (dt / 3.6) * bakeSpeed;
        if (slot.progress >= 1.0) {
          slot.state = 'ready';
          slot.progress = 1.0;
          slot.burnTimer = 0;
          slot.toppingId = State.selectedTopping;
        }
        updateGrillSlotDOM(idx);
      } else if (slot.state === 'ready') {
        if (State.session.feverTime <= 0 && State.session.mode !== 'zen') {
          slot.burnTimer += dt;
          // Apprentice Xiao Yu Lv1 rescues cakes right before burning!
          if (yuLv >= 1 && slot.burnTimer >= antiBurnMax * 0.82) {
            if (State.session.tray.length < getTrayCapacity()) {
              harvestSlotToTray(idx);
              return;
            }
          }
          if (slot.burnTimer >= antiBurnMax) {
            slot.state = 'burnt';
            window.AudioEngine.sfx('burn');
            window.NativeBridge.haptic('burn');
          }
        }
        updateGrillSlotDOM(idx);
      }

      // Draw live vector egg cake canvas
      const c = document.getElementById(`slot-canvas-${idx}`);
      if (c && State.session.activeTab === 'stall') {
        window.GameRenderer.drawEggCakeSlot(c, slot, State.selectedMold, nowMs);
      }
    });

    // Apprentice Xiao Yu Lv3 auto-pours batter for waiting customers!
    if (yuLv >= 3 && State.session.customers.length > 0) {
      State.session.yuPourAcc += dt;
      if (State.session.yuPourAcc >= 1.6) {
        State.session.yuPourAcc = 0;
        const emptyIdx = State.session.slots.findIndex((s) => s.state === 'empty');
        if (emptyIdx !== -1) {
          const targetCust = State.session.customers[0];
          const s = State.session.slots[emptyIdx];
          s.state = 'side1';
          s.batterId = targetCust.batterId;
          s.fillingId = targetCust.fillingId;
          s.toppingId = targetCust.toppingId || State.selectedTopping;
          s.moldId = State.unlockedMolds.includes(targetCust.favMold)
            ? targetCust.favMold
            : State.selectedMold;
          s.progress = 0;
          s.burnTimer = 0;
          s.perfect = false;
          updateGrillSlotDOM(emptyIdx);
        }
      }
    }

    // 4. Active Session Customer Queue & Timer Update
    if (State.session.mode !== 'idle') {
      const chapter = D.CHAPTERS.find((c) => c.id === State.currentChapter) || D.CHAPTERS[0];

      // Customer spawn
      State.session.custSpawnTimer -= dt;
      if (State.session.custSpawnTimer <= 0) {
        spawnCustomer();
        const [minI, maxI] = chapter.customerInterval;
        const factor = State.session.mode === 'boss' ? 0.72 : 1.0;
        State.session.custSpawnTimer = (minI + Math.random() * (maxI - minI)) * factor;
      }

      // Packer Xiao Qing Lv2 periodically restores customer patience!
      if ((State.staffLevels.packer_qing || 0) >= 2) {
        State.session.qingHealAcc += dt;
        if (State.session.qingHealAcc >= 4.0) {
          State.session.qingHealAcc = 0;
          State.session.customers.forEach((c) => {
            c.patience = Math.min(c.maxPatience, c.patience + 2.5);
          });
        }
      }

      // Customer patience decay (no anger walk-off in Zen Mode!)
      if (State.session.mode !== 'zen') {
        let queueChanged = false;
        for (let i = State.session.customers.length - 1; i >= 0; i--) {
          const c = State.session.customers[i];
          c.patience -= dt * (State.session.feverTime > 0 ? 0.35 : 1.0);
          if (c.patience <= 0) {
            State.session.customers.splice(i, 1);
            State.session.combo = 0;
            queueChanged = true;
            showToast(`💦 ${c.name} 等太久先離開了…連擊中斷`);
          } else {
            const bar = document.getElementById(`pat-bar-${c.uid}`);
            if (bar) {
              const pct = Math.max(0, Math.min(100, (c.patience / c.maxPatience) * 100));
              bar.style.width = `${pct}%`;
              bar.style.background = pct > 50 ? '#5EC269' : pct > 25 ? '#F5A623' : '#E54835';
            }
          }
        }
        if (queueChanged) {
          renderCustomerQueueDOM();
          updateFeverStripDOM();
        }
      }

      // Boss Score Simulation & Countdown Timer
      if (State.session.mode === 'day' || State.session.mode === 'boss') {
        State.session.timeLeft = Math.max(0, State.session.timeLeft - dt);
        if (State.session.mode === 'boss') {
          const rate = State.session.bossTarget / 50;
          State.session.bossEnemyScore += rate * dt * (0.85 + Math.random() * 0.3);
          const banner = document.getElementById('boss-score-banner');
          if (banner) {
            const bShort = chapter.boss.name.split('・')[0];
            banner.textContent = `⚔️ 梓育 $${State.session.dayCoins} : $${Math.round(State.session.bossEnemyScore)} ${bShort}`;
          }
        }
        refreshTopHUD();
        if (State.session.timeLeft <= 0) {
          finishDayOrBoss();
        }
      }
    }

    // 5. Render Animated Night-Market Street Stage
    if (stageRenderer && State.session.activeTab === 'stall') {
      stageRenderer.render(State, dt, nowMs);
    }

    requestAnimationFrame(mainLoop);
  }

  // ==========================================================================
  // DOM Rendering & Sync Functions
  // ==========================================================================
  function refreshTopHUD() {
    document.getElementById('hud-coins').textContent = State.coins.toLocaleString();
    document.getElementById('hud-tokens').textContent = State.tokens.toLocaleString();
    document.getElementById('hud-stars').textContent = getTotalStars();

    const timerEl = document.getElementById('hud-timer');
    if (State.session.mode === 'day') {
      timerEl.textContent = `⏱️ 營業 ${Math.ceil(State.session.timeLeft)}s`;
    } else if (State.session.mode === 'boss') {
      timerEl.textContent = `⚔️ 決戰 ${Math.ceil(State.session.timeLeft)}s`;
    } else if (State.session.mode === 'zen') {
      timerEl.textContent = '♾️ 自由烤 (點此結束)';
    } else {
      const buffTxt = State.dailyWhiskBuff > 0 ? ` (+${State.dailyWhiskBuff}%)` : '';
      timerEl.textContent = `第 ${State.day} 天${buffTxt}`;
    }

    // Notification dots
    const hasUnclaimedAch = D.ACHIEVEMENTS.some(
      (a) => !State.claimedAchievements.includes(a.id) && a.check(State)
    );
    document.getElementById('nav-dot-codex').classList.toggle('visible', hasUnclaimedAch);
    document.getElementById('nav-dot-arcade').classList.toggle('visible', State.tokens >= 2);
  }

  function updateFeverStripDOM() {
    const fill = document.getElementById('fever-fill');
    const label = document.getElementById('fever-label');
    const combo = document.getElementById('combo-badge');

    if (State.session.feverTime > 0) {
      const pct = Math.min(100, (State.session.feverTime / 10.5) * 100);
      fill.style.width = `${pct}%`;
      fill.classList.add('active');
      label.textContent = `🔥 FEVER ${State.session.feverTime.toFixed(1)}s`;
    } else {
      fill.style.width = `${State.session.feverGauge}%`;
      fill.classList.remove('active');
      label.textContent = State.dailyWhiskBuff > 0 ? `🔥 狂熱 (+${State.dailyWhiskBuff}%)` : '🔥 狂熱';
    }
    combo.textContent = `${State.session.combo} 連擊`;
  }

  function updateActiveMoldButton() {
    const mold = D.MOLDS.find((m) => m.id === State.selectedMold) || D.MOLDS[0];
    document.getElementById('active-mold-text').textContent = `${mold.icon} ${mold.name.replace('模', '')}`;
  }

  function updateGrillSlotDOM(idx) {
    const slot = State.session.slots[idx];
    const cell = document.getElementById(`grill-slot-${idx}`);
    const tag = document.getElementById(`slot-tag-${idx}`);
    const icons = document.getElementById(`slot-icons-${idx}`);
    const fill = document.getElementById(`slot-fill-${idx}`);
    const gzone = document.getElementById(`slot-gzone-${idx}`);
    if (!slot || !cell) return;

    cell.classList.remove('golden-zone', 'ready-harvest', 'danger-burn');

    const [gMin, gMax] = getGoldenZoneRange();
    gzone.style.left = `${gMin * 100}%`;
    gzone.style.width = `${(gMax - gMin) * 100}%`;

    if (slot.state === 'empty') {
      tag.textContent = '點擊倒漿';
      icons.textContent = '';
      fill.style.width = '0%';
      gzone.style.display = 'none';
      return;
    }

    const fObj = D.FILLINGS.find((f) => f.id === slot.fillingId);
    const mObj = D.MOLDS.find((m) => m.id === slot.moldId);
    icons.textContent = `${mObj ? mObj.icon : ''}${fObj && fObj.id !== 'none' ? fObj.icon : ''}`;

    if (slot.state === 'side1') {
      gzone.style.display = 'block';
      const pct = Math.min(100, slot.progress * 100);
      fill.style.width = `${pct}%`;
      if (slot.progress >= gMin && slot.progress <= gMax) {
        cell.classList.add('golden-zone');
        tag.textContent = '✨ 黃金翻面!';
        fill.style.background = '#FFE066';
      } else if (slot.progress > gMax) {
        cell.classList.add('danger-burn');
        tag.textContent = '⚠️ 快翻面!';
        fill.style.background = '#FF5D47';
      } else if (slot.progress >= 0.50) {
        tag.textContent = '可翻面';
        fill.style.background = '#F2AE38';
      } else {
        tag.textContent = '冒泡熟成…';
        fill.style.background = '#E8C574';
      }
    } else if (slot.state === 'side2') {
      gzone.style.display = 'none';
      fill.style.width = `${Math.min(100, slot.progress * 100)}%`;
      fill.style.background = '#66D472';
      tag.textContent = slot.perfect ? '✨ 黃金烘烤' : '第二面…';
    } else if (slot.state === 'ready') {
      gzone.style.display = 'none';
      const antiMax = getAntiBurnSeconds();
      const dangerRatio = slot.burnTimer / antiMax;
      fill.style.width = `${Math.max(0, (1 - dangerRatio) * 100)}%`;
      if (dangerRatio > 0.72) {
        cell.classList.add('danger-burn');
        tag.textContent = '⚠️ 快起鍋!';
        fill.style.background = '#FF543E';
      } else {
        cell.classList.add('ready-harvest');
        tag.textContent = slot.perfect ? '✨ 完美出爐!' : '🔥 點擊裝袋';
        fill.style.background = '#5CE068';
      }
    } else if (slot.state === 'burnt') {
      gzone.style.display = 'none';
      fill.style.width = '100%';
      fill.style.background = '#4A3F3D';
      tag.textContent = '💨 點擊清焦';
    }
  }

  function renderTrayDOM() {
    const cap = getTrayCapacity();
    document.getElementById('tray-count-text').textContent = `${State.session.tray.length}/${cap}`;
    const row = document.getElementById('tray-slots-row');
    row.innerHTML = '';

    for (let i = 0; i < cap; i++) {
      const cake = State.session.tray[i];
      const div = document.createElement('div');
      if (!cake) {
        div.className = 'paper-bag-slot';
        div.textContent = '空牛皮袋';
      } else {
        const b = D.BATTERS.find((x) => x.id === cake.batterId) || D.BATTERS[0];
        const f = D.FILLINGS.find((x) => x.id === cake.fillingId) || D.FILLINGS[0];
        const m = D.MOLDS.find((x) => x.id === cake.moldId) || D.MOLDS[0];
        div.className = 'paper-bag-slot filled';
        div.innerHTML = `
          <span>${m.icon}${b.short}${f.id !== 'none' ? '·' + f.icon : ''}${cake.perfect ? '✨' : ''}</span>
          <button class="bag-discard-x" title="丟棄或餵貓" aria-label="移除紙袋">×</button>
        `;
        div.addEventListener('click', (e) => {
          if (e.target.closest('.bag-discard-x')) {
            e.stopPropagation();
            State.session.tray.splice(i, 1);
            // If Store Cat is hired, feeding leftover bag gives $12 snack rebate!
            if ((State.staffLevels.store_cat || 0) >= 1) {
              State.coins += 12;
              window.AudioEngine.sfx('cat');
              showToast('🐈 店貓阿圓開心吃掉多餘雞蛋糕，回贈幸運零錢 +$12！');
              refreshTopHUD();
            } else {
              window.AudioEngine.sfx('trash');
            }
            renderTrayDOM();
            renderCustomerQueueDOM();
            return;
          }
          // Tapping bag delivers directly to matching customer!
          const custIdx = findMatchingCustomerForCake(cake);
          if (custIdx !== -1) {
            State.session.tray.splice(i, 1);
            serveCakeToCustomer(cake, custIdx);
            renderTrayDOM();
          } else {
            showToast('👀 目前排隊客人點的是其他口味喔！（點右上 × 可清掉空出紙袋）');
          }
        });
      }
      row.appendChild(div);
    }
  }

  function renderCustomerQueueDOM() {
    const wrap = document.getElementById('customer-queue');
    if (!wrap) return;
    wrap.innerHTML = '';

    State.session.customers.forEach((cust) => {
      const hasMatch = findMatchingCakeInTray(cust) !== -1;
      const b = D.BATTERS.find((x) => x.id === cust.batterId) || D.BATTERS[0];
      const f = D.FILLINGS.find((x) => x.id === cust.fillingId) || D.FILLINGS[0];
      const t = D.TOPPINGS.find((x) => x.id === cust.toppingId);
      const favM = D.MOLDS.find((x) => x.id === cust.favMold);

      const card = document.createElement('div');
      card.className = `customer-card${hasMatch ? ' ready-match' : ''}`;
      const pct = Math.max(0, Math.min(100, (cust.patience / cust.maxPatience) * 100));

      card.innerHTML = `
        <div class="cust-header">
          <span class="cust-avatar">${cust.emoji}</span>
          <span class="cust-name">${cust.name}</span>
        </div>
        <div class="cust-order-tags">
          <span class="order-chip">${cust.isCatVisitor ? '🐾 任意雞蛋糕' : `${b.icon}${b.short}`}</span>
          ${!cust.isCatVisitor ? `<span class="order-chip">${f.icon}${f.short}</span>` : ''}
          ${t && t.id !== 'plain' && !cust.isCatVisitor ? `<span class="order-chip">${t.icon}${t.short}</span>` : ''}
          ${favM ? `<span class="order-chip fav-mold" title="偏愛造型加小費">${favM.icon}加分</span>` : ''}
        </div>
        <div class="cust-serve-cta">✨ 點擊遞餐收錢！</div>
        <div class="patience-track">
          <div id="pat-bar-${cust.uid}" class="patience-fill" style="width:${pct}%;"></div>
        </div>
      `;
      card.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        onTapCustomerCard(cust.uid);
      });
      wrap.appendChild(card);
    });
  }

  function renderIngredientDock() {
    // 1. Batters
    const bRow = document.getElementById('batter-row');
    bRow.innerHTML = '';
    D.BATTERS.forEach((b) => {
      const unlocked = State.unlockedBatters.includes(b.id);
      const btn = document.createElement('button');
      btn.className = `ing-chip${State.selectedBatter === b.id ? ' selected' : ''}${unlocked ? '' : ' locked'}`;
      btn.innerHTML = unlocked
        ? `<span class="ing-swatch" style="background:${b.color};"></span><span>${b.short}</span>`
        : `<span>🔒 ${b.short} ($${b.cost})</span>`;
      btn.onclick = () => {
        window.AudioEngine.unlock();
        if (unlocked) {
          State.selectedBatter = b.id;
          window.AudioEngine.sfx('click');
          renderIngredientDock();
        } else {
          promptQuickUnlock('batter', b);
        }
      };
      bRow.appendChild(btn);
    });

    // 2. Fillings
    const fRow = document.getElementById('filling-row');
    fRow.innerHTML = '';
    D.FILLINGS.forEach((f) => {
      const unlocked = State.unlockedFillings.includes(f.id);
      const btn = document.createElement('button');
      btn.className = `ing-chip${State.selectedFilling === f.id ? ' selected' : ''}${unlocked ? '' : ' locked'}`;
      btn.innerHTML = unlocked
        ? `<span>${f.icon}</span><span>${f.short}</span>`
        : `<span>🔒 ${f.short} ($${f.cost})</span>`;
      btn.onclick = () => {
        window.AudioEngine.unlock();
        if (unlocked) {
          State.selectedFilling = f.id;
          window.AudioEngine.sfx('click');
          renderIngredientDock();
        } else {
          promptQuickUnlock('filling', f);
        }
      };
      fRow.appendChild(btn);
    });

    // 3. Toppings
    const tRow = document.getElementById('topping-row');
    tRow.innerHTML = '';
    D.TOPPINGS.forEach((t) => {
      const unlocked = State.unlockedToppings.includes(t.id);
      const btn = document.createElement('button');
      btn.className = `ing-chip${State.selectedTopping === t.id ? ' selected' : ''}${unlocked ? '' : ' locked'}`;
      btn.innerHTML = unlocked
        ? `<span>${t.icon}</span><span>${t.short}</span>`
        : `<span>🔒 ${t.short} ($${t.cost})</span>`;
      btn.onclick = () => {
        window.AudioEngine.unlock();
        if (unlocked) {
          State.selectedTopping = t.id;
          window.AudioEngine.sfx('click');
          renderIngredientDock();
        } else {
          promptQuickUnlock('topping', t);
        }
      };
      tRow.appendChild(btn);
    });
  }

  function promptQuickUnlock(category, item) {
    if (State.coins < item.cost) {
      showToast(`💰 金幣不足！研發【${item.name}】需要 $${item.cost}`);
      window.NativeBridge.haptic('error');
      return;
    }
    State.coins -= item.cost;
    if (category === 'batter') {
      State.unlockedBatters.push(item.id);
      State.selectedBatter = item.id;
    } else if (category === 'filling') {
      State.unlockedFillings.push(item.id);
      State.selectedFilling = item.id;
    } else if (category === 'topping') {
      State.unlockedToppings.push(item.id);
      State.selectedTopping = item.id;
    }
    window.AudioEngine.sfx('gachaWin');
    window.NativeBridge.haptic('serve');
    showToast(`🎉 成功研發新配方：【${item.name}】！`);
    persistSave();
    refreshAllUI();
  }

  // ==========================================================================
  // Mold Quick Picker Modal
  // ==========================================================================
  function openMoldPickerModal() {
    const itemsHtml = D.MOLDS.map((m) => {
      const unlocked = State.unlockedMolds.includes(m.id);
      const active = State.selectedMold === m.id;
      return `
        <div class="game-card ${active ? 'highlight' : ''}" style="padding:10px;">
          <div class="card-top">
            <div class="card-icon-box">${m.icon}</div>
            <div class="card-info">
              <div style="display:flex; align-items:center; gap:6px;">
                <span class="rarity-tag rarity-${m.rarity}">${m.rarity}</span>
                <h4 class="card-title" style="font-size:13.5px;">${m.name}</h4>
              </div>
              <p class="card-sub">售價倍率 ×${m.mult.toFixed(2)} ｜ 偏愛小費 +${Math.round(m.tipBonus * 100)}%</p>
            </div>
          </div>
          ${
            unlocked
              ? `<button class="btn-card-buy" data-equip-mold="${m.id}">${active ? '✓ 目前使用中' : '切換此烤模'}</button>`
              : `<button class="btn-card-buy" data-buy-mold="${m.id}" ${State.coins < m.cost ? 'disabled' : ''}>💰 $${m.cost} 購買解鎖</button>`
          }
        </div>
      `;
    }).join('');

    openModal(`
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <h3 class="modal-title">👑 切換造型鑄鐵烤模</h3>
        <button id="close-mold-modal" class="hud-icon-btn">✕</button>
      </div>
      <div style="display:flex; flex-direction:column; gap:8px;">${itemsHtml}</div>
    `);

    document.getElementById('close-mold-modal').onclick = closeModal;
    document.querySelectorAll('[data-equip-mold]').forEach((btn) => {
      btn.onclick = () => {
        State.selectedMold = btn.getAttribute('data-equip-mold');
        window.AudioEngine.sfx('flipGood');
        updateActiveMoldButton();
        persistSave();
        closeModal();
      };
    });
    document.querySelectorAll('[data-buy-mold]').forEach((btn) => {
      btn.onclick = () => {
        const mId = btn.getAttribute('data-buy-mold');
        const m = D.MOLDS.find((x) => x.id === mId);
        if (!m || State.coins < m.cost) return;
        State.coins -= m.cost;
        State.unlockedMolds.push(m.id);
        State.selectedMold = m.id;
        window.AudioEngine.sfx('gachaWin');
        checkAchievements();
        persistSave();
        refreshAllUI();
        openMoldPickerModal();
      };
    });
  }

  // ==========================================================================
  // Tab 2: Taiwan 6 Chapters & Culinary Boss PK Page
  // ==========================================================================
  function renderChaptersTab() {
    const list = document.getElementById('chapters-list');
    if (!list) return;
    const totalStars = getTotalStars();

    list.innerHTML = D.CHAPTERS.map((ch) => {
      const unlocked = totalStars >= ch.unlockStars;
      const stars = State.chapterStars[ch.id] || 0;
      const starStr = '★'.repeat(stars) + '☆'.repeat(3 - stars);
      const isCurrent = State.currentChapter === ch.id;
      const bossBeaten = State.defeatedBosses.includes(ch.id);

      return `
        <div class="game-card ${isCurrent ? 'highlight' : ''}">
          <div class="card-top">
            <div class="card-icon-box">${ch.icon}</div>
            <div class="card-info">
              <h3 class="card-title">${ch.name} <span style="color:var(--gold-honey);">${starStr}</span></h3>
              <p class="card-sub">${ch.subtitle} ｜ 🌤️ ${ch.weather}</p>
            </div>
          </div>
          <p class="card-desc">${ch.desc}</p>
          <div style="font-size:11.5px; color:var(--text-warm); background:rgba(0,0,0,0.28); padding:7px 9px; border-radius:9px;">
            ⚔️ 鎮守食神：<b>${ch.boss.avatar} ${ch.boss.name}</b> ${bossBeaten ? '<span style="color:#6FE07B;">(已擊敗 🏆)</span>' : ''}
          </div>
          ${
            unlocked
              ? `<div style="display:flex; gap:6px;">
                  <button class="btn-card-buy" style="flex:1;" data-select-ch="${ch.id}">
                    ${isCurrent ? '✓ 目前擺攤據點' : '🚚 移攤至此據點'}
                  </button>
                  <button class="btn-stage-action boss-pk" data-boss-ch="${ch.id}">
                    ⚔️ 食神PK
                  </button>
                </div>`
              : `<button class="btn-card-buy" disabled>🔒 累積 ${ch.unlockStars} 顆星解鎖（目前 ${totalStars} 星）</button>`
          }
        </div>
      `;
    }).join('');

    list.querySelectorAll('[data-select-ch]').forEach((btn) => {
      btn.onclick = () => {
        const id = Number(btn.getAttribute('data-select-ch'));
        if (State.session.mode === 'day' || State.session.mode === 'boss') {
          showToast('⏳ 請先完成當日營業再移動攤車據點喔！');
          return;
        }
        State.currentChapter = id;
        const ch = D.CHAPTERS.find((c) => c.id === id);
        window.AudioEngine.sfx('click');
        if (ch) window.AudioEngine.startBGM(ch.bgm);
        persistSave();
        refreshAllUI();
        switchMainTab('stall');
        showToast(`🚚 已將「簡梓育雞蛋糕」攤車移至【${ch.name}】！`);
      };
    });

    list.querySelectorAll('[data-boss-ch]').forEach((btn) => {
      btn.onclick = () => {
        if (State.session.mode === 'day' || State.session.mode === 'boss') {
          showToast('⏳ 請先完成目前營業回合！');
          return;
        }
        const id = Number(btn.getAttribute('data-boss-ch'));
        startBossBattle(id);
      };
    });
  }

  // ==========================================================================
  // Tab 3: Jian Ziyu Workshop (Upgrades, Staff, Stall Tiers, Ingredients)
  // ==========================================================================
  function renderWorkshopTab() {
    const rate = getDeliveryIncomePerSec();
    const infoEl = document.getElementById('workshop-passive-info');
    if (infoEl) {
      infoEl.textContent =
        rate > 0
          ? `🛵 梓育快送車隊營運中：每秒自動進帳 +$${rate} 金幣（含離線收益）！`
          : '升級烤爐設備、改裝旗艦餐車、聘請小宇＆小晴＆招財店貓阿圓！';
    }

    const list = document.getElementById('workshop-list');
    if (!list) return;
    const sub = State.session.workshopSubtab;

    if (sub === 'upgrades') {
      list.innerHTML = D.UPGRADES.map((u) => {
        const lv = State.upgrades[u.id] || 0;
        const maxed = lv >= u.maxLevel;
        const cost = maxed ? 0 : u.costs[lv];
        return `
          <div class="game-card">
            <div class="card-top">
              <div class="card-icon-box">${u.icon}</div>
              <div class="card-info">
                <h3 class="card-title">${u.name} <span style="font-size:12px; color:var(--text-warm);">Lv.${lv}/${u.maxLevel}</span></h3>
                <p class="card-sub">${u.effectText(lv)}</p>
              </div>
            </div>
            <p class="card-desc">${u.desc}</p>
            <button class="btn-card-buy" data-buy-upg="${u.id}" ${maxed || State.coins < cost ? 'disabled' : ''}>
              ${maxed ? '✨ 已達最高等級' : `💰 $${cost} 升級設備`}
            </button>
          </div>
        `;
      }).join('');

      list.querySelectorAll('[data-buy-upg]').forEach((btn) => {
        btn.onclick = () => {
          const id = btn.getAttribute('data-buy-upg');
          const u = D.UPGRADES.find((x) => x.id === id);
          const lv = State.upgrades[id] || 0;
          if (!u || lv >= u.maxLevel || State.coins < u.costs[lv]) return;
          State.coins -= u.costs[lv];
          State.upgrades[id] = lv + 1;
          window.AudioEngine.sfx('gachaWin');
          window.NativeBridge.haptic('serve');
          if (id === 'grill_slots') rebuildGrillSlots();
          persistSave();
          refreshAllUI();
        };
      });
    } else if (sub === 'staff') {
      list.innerHTML = D.STAFF.map((st) => {
        const lv = State.staffLevels[st.id] || 0;
        const maxed = lv >= st.maxLevel;
        const cost = maxed ? 0 : st.upgradeCosts[lv];
        return `
          <div class="game-card ${lv > 0 ? 'highlight' : ''}">
            <div class="card-top">
              <div class="card-icon-box">${st.icon}</div>
              <div class="card-info">
                <h3 class="card-title">${st.name} <span style="font-size:12px;">${lv > 0 ? `Lv.${lv}/${st.maxLevel}` : '未聘請'}</span></h3>
                <p class="card-sub">${st.role}</p>
              </div>
            </div>
            <p class="card-desc">${st.desc}</p>
            <button class="btn-card-buy" data-buy-staff="${st.id}" ${maxed || State.coins < cost ? 'disabled' : ''}>
              ${maxed ? '✨ 默契滿級夥伴' : lv === 0 ? `💰 $${cost} 聘請入隊` : `💰 $${cost} 進修升星`}
            </button>
          </div>
        `;
      }).join('');

      list.querySelectorAll('[data-buy-staff]').forEach((btn) => {
        btn.onclick = () => {
          const id = btn.getAttribute('data-buy-staff');
          const st = D.STAFF.find((x) => x.id === id);
          const lv = State.staffLevels[id] || 0;
          if (!st || lv >= st.maxLevel || State.coins < st.upgradeCosts[lv]) return;
          State.coins -= st.upgradeCosts[lv];
          State.staffLevels[id] = lv + 1;
          window.AudioEngine.sfx(id === 'store_cat' ? 'cat' : 'gachaWin');
          window.NativeBridge.haptic('serve');
          checkAchievements();
          persistSave();
          refreshAllUI();
        };
      });
    } else if (sub === 'stalls') {
      list.innerHTML = D.STALL_TIERS.map((t) => {
        const owned = State.stallTier >= t.tier;
        const isNext = t.tier === State.stallTier + 1;
        return `
          <div class="game-card ${State.stallTier === t.tier ? 'highlight' : ''}">
            <div class="card-top">
              <div class="card-icon-box">🏮</div>
              <div class="card-info">
                <h3 class="card-title">Tier ${t.tier}・${t.name}</h3>
                <p class="card-sub">品牌聲望售價倍率：×${t.reputationMult.toFixed(2)}</p>
              </div>
            </div>
            <p class="card-desc">${t.desc}</p>
            <button class="btn-card-buy" data-buy-stall="${t.tier}" ${owned || !isNext || State.coins < t.cost ? 'disabled' : ''}>
              ${owned ? (State.stallTier === t.tier ? '✓ 目前服役餐車' : '✓ 已完成改裝') : isNext ? `💰 $${t.cost} 改裝進化` : '請先完成前一階改裝'}
            </button>
          </div>
        `;
      }).join('');

      list.querySelectorAll('[data-buy-stall]').forEach((btn) => {
        btn.onclick = () => {
          const tier = Number(btn.getAttribute('data-buy-stall'));
          const t = D.STALL_TIERS.find((x) => x.tier === tier);
          if (!t || tier !== State.stallTier + 1 || State.coins < t.cost) return;
          State.coins -= t.cost;
          State.stallTier = tier;
          window.AudioEngine.sfx('fever');
          window.NativeBridge.haptic('fever');
          showToast(`🚚 攤車華麗進化：【${t.name}】！全品項售價倍率提升！`);
          persistSave();
          refreshAllUI();
        };
      });
    } else {
      // Unlocks: All Batters, Fillings, Toppings & Molds
      const cards = [];
      D.BATTERS.forEach((b) => {
        const u = State.unlockedBatters.includes(b.id);
        cards.push(`
          <div class="game-card">
            <div class="card-top">
              <div class="card-icon-box">${b.icon}</div>
              <div class="card-info">
                <h3 class="card-title">【麵糊】${b.name}</h3>
                <p class="card-sub">基礎售價 $${b.basePrice}</p>
              </div>
            </div>
            <p class="card-desc">${b.desc}</p>
            <button class="btn-card-buy" data-unlock-cat="batter" data-unlock-id="${b.id}" ${u || State.coins < b.cost ? 'disabled' : ''}>
              ${u ? '✓ 已研發解鎖' : `💰 $${b.cost} 研發配方`}
            </button>
          </div>
        `);
      });
      D.FILLINGS.forEach((f) => {
        if (f.id === 'none') return;
        const u = State.unlockedFillings.includes(f.id);
        cards.push(`
          <div class="game-card">
            <div class="card-top">
              <div class="card-icon-box">${f.icon}</div>
              <div class="card-info">
                <h3 class="card-title">【爆漿餡】${f.name}</h3>
                <p class="card-sub">加價 +$${f.addPrice}</p>
              </div>
            </div>
            <p class="card-desc">${f.desc}</p>
            <button class="btn-card-buy" data-unlock-cat="filling" data-unlock-id="${f.id}" ${u || State.coins < f.cost ? 'disabled' : ''}>
              ${u ? '✓ 已研發解鎖' : `💰 $${f.cost} 研發內餡`}
            </button>
          </div>
        `);
      });
      D.TOPPINGS.forEach((t) => {
        if (t.id === 'plain') return;
        const u = State.unlockedToppings.includes(t.id);
        cards.push(`
          <div class="game-card">
            <div class="card-top">
              <div class="card-icon-box">${t.icon}</div>
              <div class="card-info">
                <h3 class="card-title">【靈魂撒料】${t.name}</h3>
                <p class="card-sub">加價 +$${t.addPrice}</p>
              </div>
            </div>
            <button class="btn-card-buy" data-unlock-cat="topping" data-unlock-id="${t.id}" ${u || State.coins < t.cost ? 'disabled' : ''}>
              ${u ? '✓ 已解鎖' : `💰 $${t.cost} 添購撒料`}
            </button>
          </div>
        `);
      });
      list.innerHTML = cards.join('');

      list.querySelectorAll('[data-unlock-cat]').forEach((btn) => {
        btn.onclick = () => {
          const cat = btn.getAttribute('data-unlock-cat');
          const id = btn.getAttribute('data-unlock-id');
          const pool = cat === 'batter' ? D.BATTERS : cat === 'filling' ? D.FILLINGS : D.TOPPINGS;
          const item = pool.find((x) => x.id === id);
          if (item) promptQuickUnlock(cat, item);
        };
      });
    }
  }

  // ==========================================================================
  // Tab 4: Golden Egg Gacha Capsule Machine & Two Interactive Mini-Games
  // ==========================================================================
  function renderArcadeTab() {
    const box = document.getElementById('arcade-content');
    if (!box) return;

    box.innerHTML = `
      <!-- Retro Golden Egg Capsule Gacha -->
      <div class="game-card highlight">
        <div class="card-top">
          <div class="card-icon-box" style="font-size:28px;">🎰</div>
          <div class="card-info">
            <h3 class="card-title">復古夜市金蛋扭蛋機</h3>
            <p class="card-sub">持有金蛋代幣：🌟 <b>${State.tokens}</b> 枚（優先抽出未擁有稀有烤模與秘傳烤譜！）</p>
          </div>
        </div>
        <p class="card-desc">投入金蛋代幣轉動黃銅手把，有機會直接抽中【簡梓育至尊皇冠金模 (UR)】、【九份天燈模 (SSR)】、【台灣歐兜邁模 (SSR)】或創業金幣大禮包！</p>
        <div style="display:flex; gap:8px;">
          <button id="btn-gacha-1" class="btn-card-buy" style="flex:1;" ${State.tokens < 2 ? 'disabled' : ''}>
            🌟 2 枚・單抽一顆
          </button>
          <button id="btn-gacha-5" class="btn-primary-gold" style="flex:1.2; padding:8px 12px; font-size:12.5px;" ${State.tokens < 9 ? 'disabled' : ''}>
            🌟 9 枚・五連抽特惠
          </button>
        </div>
      </div>

      <!-- Mini-Game 1: Morning Copper-Bowl Batter Whisking -->
      <div class="game-card">
        <div class="card-top">
          <div class="card-icon-box" style="font-size:26px;">🥣</div>
          <div class="card-info">
            <h3 class="card-title">小遊戲①：《秘傳黃金打蛋術》</h3>
            <p class="card-sub">目前當日空氣感加成：<b style="color:var(--gold-bright);">+${State.dailyWhiskBuff}% 售價與烤速</b></p>
          </div>
        </div>
        <p class="card-desc">在紅銅攪拌盆中高速畫圈打發土雞蛋與鮮奶！打出極致絲滑空氣感麵糊，讓下一場營業全品項售價與烘烤速度最高飆升 +35%！</p>
        <button id="btn-play-whisk" class="btn-card-buy">🥣 開始打蛋備料挑戰（免費無限玩）</button>
      </div>

      <!-- Mini-Game 2: Taiwanese Scooter Ingredient Catch Rush -->
      <div class="game-card">
        <div class="card-top">
          <div class="card-icon-box" style="font-size:26px;">🛵</div>
          <div class="card-info">
            <h3 class="card-title">小遊戲②：《梓育小綿羊產地直送》</h3>
            <p class="card-sub">免費賺取大量創業金幣 💰 與金蛋扭蛋代幣 🌟！</p>
          </div>
        </div>
        <p class="card-desc">騎著台灣經典小綿羊機車穿梭夜市接住牧場土雞蛋、萬丹紅豆、大甲芋頭與金蛋星幣，小心別接到臭雞蛋炸彈！</p>
        <button id="btn-play-scooter" class="btn-card-buy">🛵 發動小綿羊出發採買！</button>
      </div>
    `;

    const g1 = document.getElementById('btn-gacha-1');
    const g5 = document.getElementById('btn-gacha-5');
    if (g1) g1.onclick = () => runGachaPull(1, 2);
    if (g5) g5.onclick = () => runGachaPull(5, 9);

    document.getElementById('btn-play-whisk').onclick = () => launchMiniGameModal('whisk');
    document.getElementById('btn-play-scooter').onclick = () => launchMiniGameModal('scooter');
  }

  function runGachaPull(count, tokenCost) {
    if (State.tokens < tokenCost) return;
    State.tokens -= tokenCost;
    State.stats.gachaPulls += count;
    window.AudioEngine.sfx('gachaCrank');
    window.NativeBridge.haptic('gacha');

    const prizes = [];
    for (let i = 0; i < count; i++) {
      const lockedMolds = D.MOLDS.filter((m) => !State.unlockedMolds.includes(m.id));
      const lockedRecipes = D.SIGNATURE_RECIPES.filter((r) => !State.discoveredRecipes.includes(r.id));
      const roll = Math.random();

      if (lockedMolds.length > 0 && roll < 0.48) {
        const pick = lockedMolds[Math.floor(Math.random() * lockedMolds.length)];
        State.unlockedMolds.push(pick.id);
        prizes.push({
          icon: pick.icon,
          rarity: pick.rarity,
          title: `新造型烤模：${pick.name}`,
          sub: `售價倍率 ×${pick.mult.toFixed(2)}`
        });
      } else if (lockedRecipes.length > 0 && roll < 0.78) {
        const rec = lockedRecipes[Math.floor(Math.random() * lockedRecipes.length)];
        State.discoveredRecipes.push(rec.id);
        prizes.push({
          icon: '📜',
          rarity: 'SR',
          title: `秘傳烤譜：${rec.name}`,
          sub: rec.bonusText
        });
      } else {
        const jackpot = 220 + State.currentChapter * 95;
        State.coins += jackpot;
        State.stats.totalCoinsEarned += jackpot;
        prizes.push({
          icon: '💰',
          rarity: 'R',
          title: `夜市創業金紅包 +$${jackpot}`,
          sub: '已直接存入攤位金庫'
        });
      }
    }

    setTimeout(() => {
      window.AudioEngine.sfx('gachaWin');
    }, 220);

    checkAchievements();
    persistSave();
    refreshAllUI();

    openModal(`
      <h3 class="modal-title">🎊 金蛋扭蛋開獎結果！</h3>
      <div style="display:flex; flex-direction:column; gap:8px;">
        ${prizes
          .map(
            (p) => `
          <div style="display:flex; align-items:center; gap:10px; background:rgba(0,0,0,0.34); border:1px solid var(--border-gold); border-radius:12px; padding:9px 12px;">
            <span style="font-size:26px;">${p.icon}</span>
            <div style="flex:1;">
              <div style="font-size:13.5px; font-weight:800; color:var(--gold-bright);">
                <span class="rarity-tag rarity-${p.rarity}">${p.rarity}</span> ${p.title}
              </div>
              <div style="font-size:11.5px; color:var(--text-warm);">${p.sub}</div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
      <button id="btn-gacha-ok" class="btn-primary-gold">太讚了！收下獎勵</button>
    `);
    document.getElementById('btn-gacha-ok').onclick = closeModal;
  }

  function launchMiniGameModal(type) {
    window.AudioEngine.unlock();
    State.stats.minigamesPlayed++;
    checkAchievements();

    if (type === 'whisk') {
      openModal(`
        <h3 class="modal-title">🥣 秘傳黃金打蛋術</h3>
        <p style="margin:0; text-align:center; font-size:12px; color:var(--text-warm);">
          手指在銅盆上快速畫圈攪拌（或連點下方加速鈕）打出空氣感泡沫！
        </p>
        <div id="mg-hud" style="display:flex; justify-content:space-between; font-size:13px; font-weight:800; color:var(--gold-bright);">
          <span>⏱️ 10.0s</span>
          <span>綿密度：0%</span>
          <span>加成：+0%</span>
        </div>
        <canvas id="mg-canvas" class="minigame-canvas"></canvas>
        <div style="display:flex; gap:8px;">
          <button id="mg-tap-whisk" class="btn-primary-gold" style="flex:2;">⚡ 狂點高速打發！</button>
          <button id="mg-close" class="btn-secondary-wood" style="flex:1;">返回</button>
        </div>
      `);

      const canvas = document.getElementById('mg-canvas');
      const hud = document.getElementById('mg-hud');
      document.getElementById('mg-tap-whisk').onclick = () => window.MiniGames.tapBoost();
      document.getElementById('mg-close').onclick = closeModal;

      window.MiniGames.start(
        'whisk',
        canvas,
        (info) => {
          if (hud) {
            hud.innerHTML = `<span>⏱️ ${info.timeLeft}s</span><span>綿密度：${info.progress}%</span><span>加成：+${info.buffPct}%</span>`;
          }
        },
        (res) => {
          State.dailyWhiskBuff = Math.max(State.dailyWhiskBuff, res.buffPct);
          window.AudioEngine.sfx('gachaWin');
          persistSave();
          refreshAllUI();
          showToast(`🥣 黃金麵糊備料完成！下場營業獲得 +${State.dailyWhiskBuff}% 售價與烤速加成！`);
          closeModal();
        }
      );
    } else {
      openModal(`
        <h3 class="modal-title">🛵 梓育小綿羊產地直送</h3>
        <p style="margin:0; text-align:center; font-size:12px; color:var(--text-warm);">
          左右滑動畫面（或點左右方向鈕）接住新鮮食材與金蛋幣，閃避 💣 臭雞蛋！
        </p>
        <div id="mg-hud" style="display:flex; justify-content:space-between; font-size:13px; font-weight:800; color:var(--gold-bright);">
          <span>⏱️ 22.0s</span>
          <span>💰 +$0</span>
          <span>🌟 +0</span>
        </div>
        <canvas id="mg-canvas" class="minigame-canvas"></canvas>
        <div style="display:flex; gap:8px;">
          <button id="mg-left" class="btn-secondary-wood" style="flex:1; font-size:16px;">◀ 左移</button>
          <button id="mg-right" class="btn-secondary-wood" style="flex:1; font-size:16px;">右移 ▶</button>
          <button id="mg-close" class="btn-secondary-wood" style="width:72px;">結束</button>
        </div>
      `);

      const canvas = document.getElementById('mg-canvas');
      const hud = document.getElementById('mg-hud');
      document.getElementById('mg-left').onclick = () => window.MiniGames.tapBoost(-1);
      document.getElementById('mg-right').onclick = () => window.MiniGames.tapBoost(1);
      document.getElementById('mg-close').onclick = closeModal;

      window.MiniGames.start(
        'scooter',
        canvas,
        (info) => {
          if (hud) {
            hud.innerHTML = `<span>⏱️ ${info.timeLeft}s</span><span>💰 +$${info.coins}</span><span>🌟 +${info.tokens}</span>`;
          }
        },
        (res) => {
          State.coins += res.coins;
          State.stats.totalCoinsEarned += res.coins;
          State.tokens += res.tokens;
          window.AudioEngine.sfx('gachaWin');
          persistSave();
          refreshAllUI();
          openModal(`
            <h3 class="modal-title">🛵 產地採買滿載而歸！</h3>
            <p style="text-align:center; font-size:15px; color:var(--gold-bright); font-weight:800;">
              賺取食材獎金 💰 +$${res.coins} ${res.tokens > 0 ? `｜ 金蛋代幣 🌟 +${res.tokens}` : ''}
            </p>
            <button id="mg-done-ok" class="btn-primary-gold">收進攤位金庫</button>
          `);
          document.getElementById('mg-done-ok').onclick = closeModal;
        }
      );
    }
  }

  // ==========================================================================
  // Tab 5: Codex Encyclopedia (Recipes, Achievements, Molds, Customers)
  // ==========================================================================
  function checkAchievements() {
    refreshTopHUD();
  }

  function renderCodexTab() {
    const sumEl = document.getElementById('codex-summary-text');
    if (sumEl) {
      sumEl.textContent = `已收集烤譜 ${State.discoveredRecipes.length}/${D.SIGNATURE_RECIPES.length} 道 ｜ 造型模 ${State.unlockedMolds.length}/${D.MOLDS.length} 款 ｜ 常客 ${State.metCustomers.length}/${D.CUSTOMERS.length} 位`;
    }

    const list = document.getElementById('codex-list');
    if (!list) return;
    const sub = State.session.codexSubtab;

    if (sub === 'recipes') {
      list.innerHTML = D.SIGNATURE_RECIPES.map((r, idx) => {
        const found = State.discoveredRecipes.includes(r.id);
        const b = D.BATTERS.find((x) => x.id === r.batter);
        const f = D.FILLINGS.find((x) => x.id === r.filling);
        const m = D.MOLDS.find((x) => x.id === r.mold);
        const canEquip =
          State.unlockedBatters.includes(r.batter) &&
          State.unlockedFillings.includes(r.filling) &&
          State.unlockedMolds.includes(r.mold);

        return `
          <div class="game-card ${found ? 'highlight' : ''}">
            <div class="card-top">
              <div class="card-icon-box">${found ? m.icon : '❔'}</div>
              <div class="card-info">
                <h3 class="card-title">#${String(idx + 1).padStart(2, '0')} ${found ? r.name : '？？？未知秘傳名物'}</h3>
                <p class="card-sub">配方提示：${b.short} ＋ ${f.short} ＋ ${m.name}</p>
              </div>
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; font-size:12px;">
              <span style="color:${found ? '#74E382' : 'var(--text-muted)'}; font-weight:700;">
                ${found ? `✓ 已登錄（${r.bonusText}）` : '尚未烤出此組合'}
              </span>
              ${
                canEquip
                  ? `<button class="btn-card-buy" style="padding:5px 10px; font-size:11.5px;" data-equip-recipe="${r.id}">一鍵套用配方</button>`
                  : `<span style="font-size:11px; color:var(--text-muted);">需先解鎖食材/模具</span>`
              }
            </div>
          </div>
        `;
      }).join('');

      list.querySelectorAll('[data-equip-recipe]').forEach((btn) => {
        btn.onclick = () => {
          const r = D.SIGNATURE_RECIPES.find((x) => x.id === btn.getAttribute('data-equip-recipe'));
          if (!r) return;
          State.selectedBatter = r.batter;
          State.selectedFilling = r.filling;
          State.selectedMold = r.mold;
          window.AudioEngine.sfx('click');
          refreshAllUI();
          switchMainTab('stall');
          showToast(`📜 已套用《${r.name}》配方，點擊烤爐烤出爐即可登錄圖鑑！`);
        };
      });
    } else if (sub === 'achievements') {
      list.innerHTML = D.ACHIEVEMENTS.map((a) => {
        const unlocked = a.check(State);
        const claimed = State.claimedAchievements.includes(a.id);
        return `
          <div class="game-card ${unlocked && !claimed ? 'highlight' : ''}">
            <div class="card-top">
              <div class="card-icon-box">${claimed ? '🏆' : unlocked ? '🎁' : '🔒'}</div>
              <div class="card-info">
                <h3 class="card-title">${a.name}</h3>
                <p class="card-sub">${a.desc}</p>
              </div>
            </div>
            <button class="btn-card-buy" data-claim-ach="${a.id}" ${!unlocked || claimed ? 'disabled' : ''}>
              ${claimed ? '✓ 已領取獎盃' : unlocked ? `🎁 領取 🌟 +${a.reward} 金蛋代幣` : `進行中（獎勵 🌟 +${a.reward}）`}
            </button>
          </div>
        `;
      }).join('');

      list.querySelectorAll('[data-claim-ach]').forEach((btn) => {
        btn.onclick = () => {
          const id = btn.getAttribute('data-claim-ach');
          const a = D.ACHIEVEMENTS.find((x) => x.id === id);
          if (!a || State.claimedAchievements.includes(id) || !a.check(State)) return;
          State.claimedAchievements.push(id);
          State.tokens += a.reward;
          window.AudioEngine.sfx('gachaWin');
          window.NativeBridge.haptic('serve');
          persistSave();
          refreshAllUI();
          showToast(`🏆 達成成就【${a.name}】！獲得 🌟 +${a.reward} 金蛋代幣`);
        };
      });
    } else if (sub === 'molds') {
      list.innerHTML = D.MOLDS.map((m) => {
        const owned = State.unlockedMolds.includes(m.id);
        return `
          <div class="game-card ${owned ? 'highlight' : ''}">
            <div class="card-top">
              <div class="card-icon-box">${m.icon}</div>
              <div class="card-info">
                <div style="display:flex; align-items:center; gap:6px;">
                  <span class="rarity-tag rarity-${m.rarity}">${m.rarity}</span>
                  <h3 class="card-title">${m.name}</h3>
                </div>
                <p class="card-sub">售價 ×${m.mult.toFixed(2)} ｜ 偏愛小費 +${Math.round(m.tipBonus * 100)}%</p>
              </div>
            </div>
            <p class="card-desc">${m.desc}</p>
            ${
              owned
                ? `<button class="btn-card-buy" data-codex-mold="${m.id}">${State.selectedMold === m.id ? '✓ 目前裝備中' : '裝備此造型模'}</button>`
                : `<button class="btn-card-buy" data-codex-buymold="${m.id}" ${State.coins < m.cost ? 'disabled' : ''}>💰 $${m.cost} 直接購買（或扭蛋抽取）</button>`
            }
          </div>
        `;
      }).join('');

      list.querySelectorAll('[data-codex-mold]').forEach((b) => {
        b.onclick = () => {
          State.selectedMold = b.getAttribute('data-codex-mold');
          window.AudioEngine.sfx('flipGood');
          persistSave();
          refreshAllUI();
          showToast('👑 已切換造型烤模！');
        };
      });
      list.querySelectorAll('[data-codex-buymold]').forEach((b) => {
        b.onclick = () => {
          const m = D.MOLDS.find((x) => x.id === b.getAttribute('data-codex-buymold'));
          if (!m || State.coins < m.cost) return;
          State.coins -= m.cost;
          State.unlockedMolds.push(m.id);
          State.selectedMold = m.id;
          window.AudioEngine.sfx('gachaWin');
          checkAchievements();
          persistSave();
          refreshAllUI();
        };
      });
    } else {
      // Night-Market Regular Customers Story Album
      list.innerHTML = D.CUSTOMERS.map((c) => {
        const met = State.metCustomers.includes(c.id);
        const favM = D.MOLDS.find((m) => m.id === c.favMold);
        return `
          <div class="game-card ${met ? 'highlight' : ''}">
            <div class="card-top">
              <div class="card-icon-box">${met ? c.emoji : '👤'}</div>
              <div class="card-info">
                <h3 class="card-title">${met ? c.name : '？？？神秘夜市客'}</h3>
                <p class="card-sub">${c.role} ｜ 最愛造型：${favM ? favM.icon + favM.name : '不限'}</p>
              </div>
            </div>
            <p class="card-desc">${met ? c.story : '繼續在各大夜市營業擺攤，就能遇見這位特色客人並解鎖他的暖心故事！'}</p>
          </div>
        `;
      }).join('');
    }
  }

  // ==========================================================================
  // Story Cutscene, Commemorative Share Poster & Settings Modals
  // ==========================================================================
  function openStoryEpisode(epId = 'intro') {
    const ep = D.STORY_EPISODES.find((e) => e.id === epId) || D.STORY_EPISODES[0];
    openModal(`
      <div style="text-align:center;">
        <div style="font-size:46px;">${ep.avatar}</div>
        <h3 class="modal-title" style="margin-top:6px;">${ep.title}</h3>
      </div>
      <div style="display:flex; flex-direction:column; gap:10px; background:rgba(0,0,0,0.32); border:1px solid var(--border-wood); border-radius:14px; padding:14px; font-size:13.5px; line-height:1.6; color:var(--text-cream);">
        ${ep.lines.map((l) => `<p style="margin:0;">${l}</p>`).join('')}
      </div>
      <button id="btn-story-close" class="btn-primary-gold">🔥 傳承火候・繼續擺攤！</button>
    `);
    document.getElementById('btn-story-close').onclick = () => {
      closeModal();
      document.getElementById('title-screen').classList.add('hidden');
      window.AudioEngine.unlock();
    };
  }

  async function openSharePosterModal() {
    window.AudioEngine.sfx('click');
    const dataUrl = await window.GameRenderer.generateCommemorativePoster(State);
    openModal(`
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <h3 class="modal-title">📸 簡梓育雞蛋糕・榮譽戰績證書</h3>
        <button id="close-poster-modal" class="hud-icon-btn">✕</button>
      </div>
      <img src="${dataUrl}" alt="簡梓育雞蛋糕榮譽攤主證書" style="width:100%; border-radius:12px; border:1.5px solid var(--border-gold);" />
      <button id="btn-native-share-poster" class="btn-primary-gold">📤 分享 / 儲存高清戰績海報</button>
    `);
    document.getElementById('close-poster-modal').onclick = closeModal;
    document.getElementById('btn-native-share-poster').onclick = () => {
      window.NativeBridge.sharePoster(
        dataUrl,
        `簡梓育雞蛋糕_第${State.day}天戰績卡.png`,
        `我在《簡梓育雞蛋糕》經營到第 ${State.day} 天，累計營業額 $${State.stats.totalCoinsEarned.toLocaleString()}！`
      );
      showToast('📸 已啟動系統分享／圖片保存！');
    };
  }

  function openSettingsModal() {
    openModal(`
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <h3 class="modal-title">⚙️ 攤位設定＆雲端存檔碼</h3>
        <button id="close-settings-btn" class="hud-icon-btn">✕</button>
      </div>
      <div style="display:flex; flex-direction:column; gap:8px;">
        <button id="tog-bgm" class="btn-secondary-wood">🎵 夜市背景音樂：${State.settings.bgm ? '開啟 ON' : '關閉 OFF'}</button>
        <button id="tog-sfx" class="btn-secondary-wood">🔊 鑄鐵烘烤音效：${State.settings.sfx ? '開啟 ON' : '關閉 OFF'}</button>
        <button id="tog-hap" class="btn-secondary-wood">📳 iOS 觸覺震動回饋：${State.settings.haptics ? '開啟 ON' : '關閉 OFF'}</button>
        <button id="tog-auto" class="btn-secondary-wood">⚡ 保溫袋自動秒遞餐：${State.settings.autoServe ? '開啟 ON' : '手動點擊遞餐'}</button>
        <button id="btn-view-intro" class="btn-secondary-wood">📖 重溫《簡梓育雞蛋糕》序章故事</button>
        <div style="display:flex; gap:8px; margin-top:4px;">
          <button id="btn-export-save" class="btn-secondary-wood" style="flex:1;">📋 複製存檔碼</button>
          <button id="btn-import-save" class="btn-secondary-wood" style="flex:1;">📥 匯入存檔碼</button>
        </div>
      </div>
    `);

    document.getElementById('close-settings-btn').onclick = closeModal;
    document.getElementById('tog-bgm').onclick = () => {
      State.settings.bgm = !State.settings.bgm;
      syncAudioSettings();
      persistSave();
      openSettingsModal();
    };
    document.getElementById('tog-sfx').onclick = () => {
      State.settings.sfx = !State.settings.sfx;
      syncAudioSettings();
      persistSave();
      openSettingsModal();
    };
    document.getElementById('tog-hap').onclick = () => {
      State.settings.haptics = !State.settings.haptics;
      persistSave();
      openSettingsModal();
    };
    document.getElementById('tog-auto').onclick = () => {
      State.settings.autoServe = !State.settings.autoServe;
      persistSave();
      openSettingsModal();
    };
    document.getElementById('btn-view-intro').onclick = () => openStoryEpisode('intro');
    document.getElementById('btn-export-save').onclick = () => {
      const clean = { ...State };
      delete clean.session;
      const code = btoa(unescape(encodeURIComponent(JSON.stringify(clean))));
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(() => showToast('✅ 存檔碼已複製到剪貼簿！'));
      } else {
        prompt('請複製以下《簡梓育雞蛋糕》存檔備份碼：', code);
      }
    };
    document.getElementById('btn-import-save').onclick = () => {
      const code = prompt('請貼上《簡梓育雞蛋糕》存檔備份碼：');
      if (!code) return;
      try {
        const decoded = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
        const merged = hydrateSave(decoded);
        const sess = State.session;
        Object.assign(State, merged);
        State.session = sess;
        rebuildGrillSlots();
        persistSave();
        refreshAllUI();
        closeModal();
        showToast('🎉 存檔匯入成功！');
      } catch (_) {
        showToast('❌ 存檔碼格式不正確');
      }
    };
  }

  function syncAudioSettings() {
    window.AudioEngine.setSettings({
      bgmEnabled: State.settings.bgm,
      sfxEnabled: State.settings.sfx
    });
  }

  // ==========================================================================
  // Tab Navigation & Full UI Sync
  // ==========================================================================
  function switchMainTab(tabName) {
    State.session.activeTab = tabName;
    document.querySelectorAll('.nav-tab').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-tab') === tabName);
    });
    document.querySelectorAll('.tab-view').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `tab-${tabName}`);
    });

    if (tabName === 'chapters') renderChaptersTab();
    else if (tabName === 'workshop') renderWorkshopTab();
    else if (tabName === 'arcade') renderArcadeTab();
    else if (tabName === 'codex') renderCodexTab();
  }

  function refreshAllUI() {
    const ch = D.CHAPTERS.find((c) => c.id === State.currentChapter) || D.CHAPTERS[0];
    document.getElementById('stage-chapter-label').textContent = `${ch.icon} ${ch.name}`;
    document.getElementById('title-save-summary').innerHTML = `
      <span>🔥 第 ${State.day} 天</span>
      <span>｜</span>
      <span>💰 $${State.coins.toLocaleString()}</span>
      <span>｜</span>
      <span>⭐ ${getTotalStars()} 星</span>
    `;

    refreshTopHUD();
    updateFeverStripDOM();
    updateActiveMoldButton();
    renderIngredientDock();
    renderTrayDOM();
    renderCustomerQueueDOM();

    if (State.session.activeTab === 'chapters') renderChaptersTab();
    if (State.session.activeTab === 'workshop') renderWorkshopTab();
    if (State.session.activeTab === 'arcade') renderArcadeTab();
    if (State.session.activeTab === 'codex') renderCodexTab();
  }

  // ==========================================================================
  // Boot & Event Wiring
  // ==========================================================================
  function boot() {
    syncAudioSettings();
    window.NativeBridge.requestNativeLoad();

    const stageCanvas = document.getElementById('stage-canvas');
    stageRenderer = new window.GameRenderer.NightMarketStageRenderer(stageCanvas);

    rebuildGrillSlots();
    refreshAllUI();

    // Check offline delivery earnings (> 60s away)
    const elapsedSec = Math.min(7200, Math.floor((Date.now() - (State.lastTimestamp || Date.now())) / 1000));
    const rate = getDeliveryIncomePerSec();
    if (elapsedSec > 60 && rate > 0) {
      const offlineCoins = Math.round(elapsedSec * rate * 0.65);
      if (offlineCoins > 10) {
        State.coins += offlineCoins;
        State.stats.totalCoinsEarned += offlineCoins;
        persistSave();
        refreshTopHUD();
        setTimeout(() => {
          showToast(`🛵 梓育快送車隊離線營收進帳：💰 +$${offlineCoins.toLocaleString()}！`);
        }, 900);
      }
    }

    // Title Screen Buttons
    document.getElementById('btn-start-play').onclick = () => {
      window.AudioEngine.unlock();
      window.AudioEngine.sfx('flipPerfect');
      document.getElementById('title-screen').classList.add('hidden');
      if (!State.seenStories.includes('intro') && State.day === 1 && State.stats.totalBaked === 0) {
        State.seenStories.push('intro');
        persistSave();
      }
    };
    document.getElementById('btn-story-intro').onclick = () => {
      window.AudioEngine.unlock();
      openStoryEpisode('intro');
    };

    // Stall Controls
    document.getElementById('btn-start-day').onclick = startBusinessDay;
    document.getElementById('btn-whisk-prep').onclick = () => launchMiniGameModal('whisk');
    document.getElementById('btn-zen-mode').onclick = toggleZenMode;
    document.getElementById('btn-challenge-boss').onclick = () => startBossBattle(State.currentChapter);
    document.getElementById('btn-stage-chapter').onclick = () => switchMainTab('chapters');
    document.getElementById('btn-pick-mold').onclick = openMoldPickerModal;
    document.getElementById('hud-timer').onclick = () => {
      if (State.session.mode === 'zen') toggleZenMode();
    };

    // Top HUD Actions
    document.getElementById('btn-share-poster').onclick = openSharePosterModal;
    document.getElementById('btn-codex-poster').onclick = openSharePosterModal;
    document.getElementById('btn-open-settings').onclick = openSettingsModal;

    // Bottom Navigation Tabs
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.onclick = () => {
        window.AudioEngine.unlock();
        window.AudioEngine.sfx('click');
        switchMainTab(btn.getAttribute('data-tab'));
      };
    });

    // Workshop Sub-tabs
    document.querySelectorAll('#workshop-subtabs .subtab-btn').forEach((btn) => {
      btn.onclick = () => {
        document.querySelectorAll('#workshop-subtabs .subtab-btn').forEach((x) => x.classList.remove('active'));
        btn.classList.add('active');
        State.session.workshopSubtab = btn.getAttribute('data-wtab');
        window.AudioEngine.sfx('click');
        renderWorkshopTab();
      };
    });

    // Codex Sub-tabs
    document.querySelectorAll('#codex-subtabs .subtab-btn').forEach((btn) => {
      btn.onclick = () => {
        document.querySelectorAll('#codex-subtabs .subtab-btn').forEach((x) => x.classList.remove('active'));
        btn.classList.add('active');
        State.session.codexSubtab = btn.getAttribute('data-ctab');
        window.AudioEngine.sfx('click');
        renderCodexTab();
      };
    });

    // Close modal when tapping outside modal-box (except during active mini-game)
    document.getElementById('modal-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'modal-backdrop' && !window.MiniGames.activeType) {
        closeModal();
      }
    });

    requestAnimationFrame(mainLoop);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
