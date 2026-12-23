// ============================================================================
// 《簡梓育雞蛋糕》 Two Interactive Mini-Games:
// 1. 秘傳黃金打蛋術 (Morning Copper-Bowl Batter Whisking Buff Mini-Game)
// 2. 梓育小綿羊產地直送 (Taiwanese Scooter Ingredient Catch Rush Mini-Game)
// ============================================================================
(function () {
  'use strict';

  class MiniGameController {
    constructor() {
      this.activeType = null; // 'whisk' | 'scooter'
      this.rafId = null;
      this.lastTs = 0;
      this.onComplete = null;

      // Whisk state
      this.whiskProgress = 0;
      this.whiskTimeLeft = 10;
      this.whiskAngle = 0;
      this.lastPointerAngle = null;
      this.foamDrops = [];

      // Scooter state
      this.scooterX = 0.5;
      this.scooterTimeLeft = 22;
      this.scooterCoins = 0;
      this.scooterTokens = 0;
      this.fallingItems = [];
      this.spawnAcc = 0;
      this.pointerDown = false;
    }

    start(type, canvas, hudUpdater, onComplete) {
      this.stop();
      this.activeType = type;
      this.canvas = canvas;
      this.hudUpdater = hudUpdater;
      this.onComplete = onComplete;
      this.lastTs = performance.now();

      if (type === 'whisk') {
        this.whiskProgress = 0;
        this.whiskTimeLeft = 10.0;
        this.whiskAngle = 0;
        this.lastPointerAngle = null;
        this.foamDrops = [];
      } else {
        this.scooterX = 0.5;
        this.scooterTimeLeft = 22.0;
        this.scooterCoins = 0;
        this.scooterTokens = 0;
        this.fallingItems = [];
        this.spawnAcc = 0;
      }

      this.bindEvents();
      const loop = (ts) => {
        if (!this.activeType) return;
        const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
        this.lastTs = ts;
        if (this.activeType === 'whisk') {
          this.updateWhisk(dt);
        } else {
          this.updateScooter(dt);
        }
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    stop() {
      this.activeType = null;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.unbindEvents();
    }

    bindEvents() {
      if (!this.canvas) return;
      this._onPointerDown = (e) => {
        e.preventDefault();
        this.pointerDown = true;
        this.handlePointer(e);
      };
      this._onPointerMove = (e) => {
        if (!this.pointerDown && e.pointerType === 'mouse') return;
        e.preventDefault();
        this.handlePointer(e);
      };
      this._onPointerUp = () => {
        this.pointerDown = false;
        this.lastPointerAngle = null;
      };

      this.canvas.addEventListener('pointerdown', this._onPointerDown, { passive: false });
      this.canvas.addEventListener('pointermove', this._onPointerMove, { passive: false });
      window.addEventListener('pointerup', this._onPointerUp);
    }

    unbindEvents() {
      if (this.canvas && this._onPointerDown) {
        this.canvas.removeEventListener('pointerdown', this._onPointerDown);
        this.canvas.removeEventListener('pointermove', this._onPointerMove);
      }
      if (this._onPointerUp) {
        window.removeEventListener('pointerup', this._onPointerUp);
      }
    }

    // Tap boost button support for effortless accessibility on any screen
    tapBoost(dir = 0) {
      if (this.activeType === 'whisk') {
        this.addWhiskEnergy(4.6);
      } else if (this.activeType === 'scooter') {
        this.scooterX = Math.max(0.1, Math.min(0.9, this.scooterX + dir * 0.14));
      }
    }

    handlePointer(e) {
      if (!this.canvas) return;
      const rect = this.canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      if (this.activeType === 'whisk') {
        const cx = rect.width / 2;
        const cy = rect.height / 2;
        const ang = Math.atan2(py - cy, px - cx);
        if (this.lastPointerAngle !== null) {
          let delta = Math.abs(ang - this.lastPointerAngle);
          if (delta > Math.PI) delta = Math.PI * 2 - delta;
          this.addWhiskEnergy(delta * 4.2);
        }
        this.lastPointerAngle = ang;
      } else if (this.activeType === 'scooter') {
        this.scooterX = Math.max(0.08, Math.min(0.92, px / Math.max(1, rect.width)));
      }
    }

    addWhiskEnergy(amount) {
      this.whiskProgress = Math.min(100, this.whiskProgress + amount);
      this.whiskAngle += amount * 0.45;
      if (Math.random() < 0.35) {
        window.AudioEngine.sfx('whisk');
        window.NativeBridge.haptic('light');
      }
      for (let i = 0; i < 2; i++) {
        const a = Math.random() * Math.PI * 2;
        this.foamDrops.push({
          x: Math.cos(a) * (30 + Math.random() * 45),
          y: Math.sin(a) * (30 + Math.random() * 45),
          r: 3 + Math.random() * 4,
          life: 0.45
        });
      }
    }

    updateWhisk(dt) {
      this.whiskTimeLeft = Math.max(0, this.whiskTimeLeft - dt);
      for (let i = this.foamDrops.length - 1; i >= 0; i--) {
        this.foamDrops[i].life -= dt;
        if (this.foamDrops[i].life <= 0) this.foamDrops.splice(i, 1);
      }

      this.drawWhisk();
      if (this.hudUpdater) {
        const buffPct = Math.min(35, Math.round(this.whiskProgress * 0.35));
        this.hudUpdater({
          timeLeft: this.whiskTimeLeft.toFixed(1),
          progress: Math.round(this.whiskProgress),
          buffPct
        });
      }

      if (this.whiskTimeLeft <= 0 || this.whiskProgress >= 100) {
        const finalBuff = Math.min(35, Math.max(5, Math.round(this.whiskProgress * 0.35)));
        const cb = this.onComplete;
        this.stop();
        if (cb) cb({ type: 'whisk', buffPct: finalBuff });
      }
    }

    drawWhisk() {
      const canvas = this.canvas;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 320;
      const h = canvas.clientHeight || 250;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      const ctx = canvas.getContext('2d');
      ctx.save();
      ctx.scale(dpr, dpr);

      // Warm wooden kitchen prep table
      ctx.fillStyle = '#2B1B12';
      ctx.fillRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const bowlR = Math.min(w, h) * 0.38;

      // Artisanal Copper Mixing Bowl
      ctx.beginPath();
      ctx.arc(cx, cy, bowlR + 10, 0, Math.PI * 2);
      ctx.fillStyle = '#B8662E';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#F2A868';
      ctx.stroke();

      // Batter inside bowl transitioning from deep yolk orange to airy pale golden cream!
      ctx.beginPath();
      ctx.arc(cx, cy, bowlR, 0, Math.PI * 2);
      const p = this.whiskProgress / 100;
      const rCol = Math.round(244 + 11 * p);
      const gCol = Math.round(175 + 62 * p);
      const bCol = Math.round(62 + 125 * p);
      ctx.fillStyle = `rgb(${rCol},${gCol},${bCol})`;
      ctx.fill();

      // Swirling batter vortex rings
      ctx.strokeStyle = 'rgba(255, 252, 235, 0.55)';
      ctx.lineWidth = 3;
      for (let ring = 1; ring <= 3; ring++) {
        ctx.beginPath();
        const startA = this.whiskAngle + ring * 1.4;
        ctx.arc(cx, cy, bowlR * (0.24 * ring), startA, startA + Math.PI * 1.25);
        ctx.stroke();
      }

      // Foam droplets
      ctx.fillStyle = '#FFF9E6';
      this.foamDrops.forEach((d) => {
        ctx.beginPath();
        ctx.arc(cx + d.x, cy + d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Whisk head indicator rotating around bowl
      const wx = cx + Math.cos(this.whiskAngle) * bowlR * 0.42;
      const wy = cy + Math.sin(this.whiskAngle) * bowlR * 0.42;
      ctx.strokeStyle = '#E5E7EB';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(wx, wy, 14, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();
    }

    updateScooter(dt) {
      this.scooterTimeLeft = Math.max(0, this.scooterTimeLeft - dt);
      this.spawnAcc += dt;
      if (this.spawnAcc >= 0.42) {
        this.spawnAcc = 0;
        const pool = [
          { icon: '🥚', coins: 28, tokens: 0, bad: false, spd: 135 },
          { icon: '🥛', coins: 36, tokens: 0, bad: false, spd: 150 },
          { icon: '🫘', coins: 42, tokens: 0, bad: false, spd: 158 },
          { icon: '🍠', coins: 48, tokens: 0, bad: false, spd: 165 },
          { icon: '🌟', coins: 60, tokens: 1, bad: false, spd: 185 },
          { icon: '💣', coins: -45, tokens: 0, bad: true, spd: 160 }
        ];
        const roll = Math.random();
        let pick = pool[0];
        if (roll < 0.16) pick = pool[5];
        else if (roll < 0.25) pick = pool[4];
        else if (roll < 0.45) pick = pool[3];
        else if (roll < 0.65) pick = pool[2];
        else if (roll < 0.82) pick = pool[1];

        this.fallingItems.push({
          ...pick,
          x: 0.1 + Math.random() * 0.8,
          y: -20
        });
      }

      const canvas = this.canvas;
      const h = (canvas && canvas.clientHeight) || 260;
      const w = (canvas && canvas.clientWidth) || 320;

      for (let i = this.fallingItems.length - 1; i >= 0; i--) {
        const it = this.fallingItems[i];
        it.y += it.spd * dt;
        const dx = Math.abs(it.x * w - this.scooterX * w);
        const dy = Math.abs(it.y - (h - 38));
        if (dx < 34 && dy < 28) {
          if (it.bad) {
            this.scooterCoins = Math.max(0, this.scooterCoins + it.coins);
            window.AudioEngine.sfx('burn');
            window.NativeBridge.haptic('error');
          } else {
            this.scooterCoins += it.coins;
            this.scooterTokens += it.tokens;
            window.AudioEngine.sfx('catchGood');
            window.NativeBridge.haptic('light');
          }
          this.fallingItems.splice(i, 1);
          continue;
        }
        if (it.y > h + 24) {
          this.fallingItems.splice(i, 1);
        }
      }

      this.drawScooter();
      if (this.hudUpdater) {
        this.hudUpdater({
          timeLeft: this.scooterTimeLeft.toFixed(1),
          coins: this.scooterCoins,
          tokens: this.scooterTokens
        });
      }

      if (this.scooterTimeLeft <= 0) {
        const res = {
          type: 'scooter',
          coins: this.scooterCoins,
          tokens: this.scooterTokens
        };
        const cb = this.onComplete;
        this.stop();
        if (cb) cb(res);
      }
    }

    drawScooter() {
      const canvas = this.canvas;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 320;
      const h = canvas.clientHeight || 250;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      const ctx = canvas.getContext('2d');
      ctx.save();
      ctx.scale(dpr, dpr);

      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#1B2538');
      grad.addColorStop(1, '#3E271E');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Asphalt road + dashed Taiwanese road markings
      ctx.fillStyle = '#262426';
      ctx.fillRect(0, h - 34, w, 34);
      ctx.fillStyle = '#F5C445';
      for (let rx = 8; rx < w; rx += 38) {
        ctx.fillRect(rx, h - 18, 20, 3);
      }

      // Falling ingredients
      ctx.font = '24px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      this.fallingItems.forEach((it) => {
        ctx.fillText(it.icon, it.x * w, it.y);
      });

      // Jian Ziyu's Scooter + Bamboo Basket
      const sx = this.scooterX * w;
      const sy = h - 36;
      ctx.fillStyle = '#F5B841';
      ctx.beginPath();
      ctx.roundRect(sx - 26, sy - 14, 52, 16, 6);
      ctx.fill();
      ctx.font = '27px sans-serif';
      ctx.fillText('🛵', sx, sy + 2);

      ctx.restore();
    }
  }

  window.MiniGames = new MiniGameController();
})();
