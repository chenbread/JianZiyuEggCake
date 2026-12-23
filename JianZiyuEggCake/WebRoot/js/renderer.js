// ============================================================================
// 《簡梓育雞蛋糕》 High-DPI Vector Cake Artist, Live Night-Market Stage & Poster
// ============================================================================
(function () {
  'use strict';

  // Draw the custom silhouette path of each of the 12 Taiwanese molds centered at (0,0) with radius r
  function traceMoldShape(ctx, moldId, r) {
    ctx.beginPath();
    switch (moldId) {
      case 'catpaw': {
        // Plump cat paw pad
        ctx.arc(0, r * 0.16, r * 0.62, 0, Math.PI * 2);
        ctx.moveTo(-r * 0.56, -r * 0.34);
        ctx.arc(-r * 0.56, -r * 0.34, r * 0.22, 0, Math.PI * 2);
        ctx.moveTo(-r * 0.20, -r * 0.60);
        ctx.arc(-r * 0.20, -r * 0.60, r * 0.23, 0, Math.PI * 2);
        ctx.moveTo(r * 0.20, -r * 0.60);
        ctx.arc(r * 0.20, -r * 0.60, r * 0.23, 0, Math.PI * 2);
        ctx.moveTo(r * 0.56, -r * 0.34);
        ctx.arc(r * 0.56, -r * 0.34, r * 0.22, 0, Math.PI * 2);
        break;
      }
      case 'heart': {
        const s = r * 0.92;
        ctx.moveTo(0, s * 0.78);
        ctx.bezierCurveTo(-s * 1.15, s * 0.1, -s * 0.95, -s * 0.85, 0, -s * 0.32);
        ctx.bezierCurveTo(s * 0.95, -s * 0.85, s * 1.15, s * 0.1, 0, s * 0.78);
        break;
      }
      case 'crown': {
        const w = r * 0.86;
        const h = r * 0.74;
        ctx.moveTo(-w, h * 0.72);
        ctx.lineTo(-w * 0.92, -h * 0.42);
        ctx.lineTo(-w * 0.42, h * 0.08);
        ctx.lineTo(0, -h * 0.85);
        ctx.lineTo(w * 0.42, h * 0.08);
        ctx.lineTo(w * 0.92, -h * 0.42);
        ctx.lineTo(w, h * 0.72);
        ctx.closePath();
        break;
      }
      case 'sakura': {
        for (let i = 0; i < 5; i++) {
          const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
          const px = Math.cos(a) * r * 0.42;
          const py = Math.sin(a) * r * 0.42;
          ctx.moveTo(px + r * 0.44, py);
          ctx.arc(px, py, r * 0.44, 0, Math.PI * 2);
        }
        break;
      }
      case 'bear': {
        ctx.arc(-r * 0.52, -r * 0.52, r * 0.30, 0, Math.PI * 2);
        ctx.moveTo(r * 0.82, -r * 0.52);
        ctx.arc(r * 0.52, -r * 0.52, r * 0.30, 0, Math.PI * 2);
        ctx.moveTo(r * 0.78, r * 0.08);
        ctx.arc(0, r * 0.08, r * 0.78, 0, Math.PI * 2);
        break;
      }
      case 'bobacup': {
        // Straw + Dome lid + Cup trapezoid
        ctx.roundRect(-r * 0.14, -r * 0.96, r * 0.28, r * 0.42, 4);
        ctx.moveTo(-r * 0.62, -r * 0.38);
        ctx.arc(0, -r * 0.38, r * 0.62, Math.PI, 0);
        ctx.lineTo(r * 0.48, r * 0.82);
        ctx.lineTo(-r * 0.48, r * 0.82);
        ctx.closePath();
        break;
      }
      case 'pistol': {
        ctx.roundRect(-r * 0.82, -r * 0.48, r * 1.56, r * 0.52, 6);
        ctx.roundRect(-r * 0.72, -r * 0.10, r * 0.50, r * 0.88, 6);
        break;
      }
      case 'turtle': {
        ctx.arc(0, -r * 0.74, r * 0.26, 0, Math.PI * 2);
        ctx.moveTo(r * 0.68, r * 0.05);
        ctx.ellipse(0, r * 0.05, r * 0.68, r * 0.62, 0, 0, Math.PI * 2);
        break;
      }
      case 'dino': {
        ctx.arc(-r * 0.15, -r * 0.42, r * 0.45, 0, Math.PI * 2);
        ctx.moveTo(r * 0.65, r * 0.24);
        ctx.ellipse(0.05 * r, r * 0.24, r * 0.65, r * 0.50, 0, 0, Math.PI * 2);
        break;
      }
      case 'scooter': {
        ctx.roundRect(-r * 0.76, -r * 0.10, r * 1.48, r * 0.54, 10);
        ctx.roundRect(r * 0.22, -r * 0.68, r * 0.28, r * 0.65, 6);
        ctx.moveTo(-r * 0.25, r * 0.56);
        ctx.arc(-r * 0.48, r * 0.56, r * 0.24, 0, Math.PI * 2);
        ctx.moveTo(r * 0.72, r * 0.56);
        ctx.arc(r * 0.48, r * 0.56, r * 0.24, 0, Math.PI * 2);
        break;
      }
      case 'lantern': {
        ctx.moveTo(0, -r * 0.88);
        ctx.quadraticCurveTo(r * 0.88, -r * 0.55, r * 0.54, r * 0.68);
        ctx.lineTo(-r * 0.54, r * 0.68);
        ctx.quadraticCurveTo(-r * 0.88, -r * 0.55, 0, -r * 0.88);
        ctx.closePath();
        break;
      }
      case 'oval':
      default: {
        // Classic Taiwanese scalloped plum-edge egg oval
        ctx.ellipse(0, 0, r * 0.72, r * 0.88, 0, 0, Math.PI * 2);
        break;
      }
    }
  }

  // Render an artisanal egg cake onto any Canvas 2D context (for grill slots, serving bags & encyclopedia!)
  function drawEggCakeSlot(canvas, slot, selectedMoldId, nowMs) {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = canvas.clientWidth || 88;
    const cssH = canvas.clientHeight || 88;
    if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, cssW, cssH);

    const cx = cssW / 2;
    const cy = cssH / 2;
    const r = Math.min(cssW, cssH) * 0.37;
    const moldId = (slot && slot.moldId) || selectedMoldId || 'oval';

    // 1. Seasoned Black Cast-Iron Mold Cavity Recess
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = '#191412';
    ctx.strokeStyle = '#3D322C';
    ctx.lineWidth = 2.5;
    traceMoldShape(ctx, moldId, r * 1.06);
    ctx.fill();
    ctx.stroke();

    // Subtle metallic oil sheen inside empty iron cavity
    ctx.fillStyle = 'rgba(255, 225, 170, 0.05)';
    traceMoldShape(ctx, moldId, r * 0.86);
    ctx.fill();
    ctx.restore();

    if (!slot || slot.state === 'empty') {
      ctx.restore();
      return;
    }

    const batter = window.GameData.BATTERS.find((b) => b.id === slot.batterId) || window.GameData.BATTERS[0];
    const filling = window.GameData.FILLINGS.find((f) => f.id === slot.fillingId);
    const topping = window.GameData.TOPPINGS.find((t) => t.id === slot.toppingId);

    ctx.save();
    ctx.translate(cx, cy);

    // Flip squash animation effect
    if (slot.flipAnim && nowMs - slot.flipAnim < 260) {
      const p = (nowMs - slot.flipAnim) / 260;
      const scaleX = Math.abs(Math.cos(p * Math.PI));
      ctx.scale(Math.max(0.18, scaleX), 1.08 - 0.08 * p);
    }

    // 2. Crispy Lacy Batter Skirt ("脆皮邊邊"!) once partially cooked or flipped
    if (slot.state === 'side2' || slot.state === 'ready' || slot.state === 'burnt') {
      ctx.save();
      ctx.fillStyle = slot.state === 'burnt' ? '#2A1D17' : batter.edgeColor;
      ctx.strokeStyle = slot.state === 'burnt' ? '#170F0C' : '#C57B20';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      const petals = 14;
      for (let i = 0; i <= petals; i++) {
        const ang = (i / petals) * Math.PI * 2;
        const wave = r * (1.07 + 0.07 * Math.sin(i * 3.7));
        const px = Math.cos(ang) * wave;
        const py = Math.sin(ang) * wave;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 3. Main Cake Body Color Interpolation (raw -> golden cooked -> burnt)
    let bodyColor = batter.rawColor;
    if (slot.state === 'side2') {
      bodyColor = batter.color;
    } else if (slot.state === 'ready') {
      bodyColor = batter.cookedColor;
    } else if (slot.state === 'burnt') {
      bodyColor = '#2E201B';
    }

    traceMoldShape(ctx, moldId, r * 0.94);
    ctx.fillStyle = bodyColor;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = slot.state === 'burnt' ? '#140E0C' : 'rgba(95, 45, 10, 0.55)';
    ctx.stroke();

    // Inner plump 3D highlight on golden baked cake
    if (slot.state === 'side2' || slot.state === 'ready') {
      const grad = ctx.createRadialGradient(-r * 0.22, -r * 0.25, r * 0.06, 0, 0, r * 0.9);
      grad.addColorStop(0, 'rgba(255, 245, 200, 0.48)');
      grad.addColorStop(0.6, 'rgba(255, 200, 90, 0.08)');
      grad.addColorStop(1, 'rgba(70, 28, 5, 0.22)');
      ctx.fillStyle = grad;
      traceMoldShape(ctx, moldId, r * 0.9);
      ctx.fill();
    }

    // 4. Sizzling air bubbles during Side 1 raw pouring phase
    if (slot.state === 'side1') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      for (let b = 0; b < 5; b++) {
        const bx = Math.sin(b * 2.3 + nowMs * 0.003) * r * 0.36;
        const by = Math.cos(b * 1.9 + nowMs * 0.0025) * r * 0.36;
        const br = 2 + ((nowMs * 0.006 + b) % 2.4);
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 5. Molten Filling Core Indicator
    if (filling && filling.id !== 'none' && slot.state !== 'burnt') {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, r * 0.06, r * 0.29, 0, Math.PI * 2);
      ctx.fillStyle = filling.color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Boba pearls visual detail!
      if (filling.id === 'boba') {
        ctx.fillStyle = '#150A06';
        [[-4, -2], [4, -1], [0, 4]].forEach(([dx, dy]) => {
          ctx.beginPath();
          ctx.arc(dx, r * 0.06 + dy, 3, 0, Math.PI * 2);
          ctx.fill();
        });
      }
      ctx.restore();
    }

    // 6. Embossed Stamp Details (e.g. "梓育" royal seal on Crown mold, cute smile on Oval/Bear!)
    if (slot.state === 'ready' || slot.state === 'side2') {
      ctx.fillStyle = 'rgba(92, 38, 8, 0.68)';
      if (moldId === 'crown') {
        ctx.font = `bold ${Math.max(10, Math.round(r * 0.34))}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('梓育', 0, r * 0.22);
      } else if (moldId === 'bear') {
        // Taiwan Black Bear white V chest mark!
        ctx.strokeStyle = '#FFF5DC';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-r * 0.22, r * 0.18);
        ctx.lineTo(0, r * 0.38);
        ctx.lineTo(r * 0.22, r * 0.18);
        ctx.stroke();
      } else if (moldId === 'oval') {
        // Cute kawaii eyes & smile like our App Icon!
        ctx.beginPath();
        ctx.arc(-r * 0.22, -r * 0.16, 2.2, 0, Math.PI * 2);
        ctx.arc(r * 0.22, -r * 0.16, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, -r * 0.12, 4.5, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.strokeStyle = 'rgba(92, 38, 8, 0.68)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    }

    // 7. Topping Visual Drizzle (Sugar snow, Condensed milk drizzle, Honey glaze, Plum powder)
    if (topping && topping.id !== 'plain' && slot.state === 'ready') {
      if (topping.id === 'sugar' || topping.id === 'plum') {
        ctx.fillStyle = topping.color;
        for (let d = 0; d < 14; d++) {
          const dx = Math.sin(d * 4.1) * r * 0.52;
          const dy = Math.cos(d * 2.7) * r * 0.52;
          ctx.fillRect(dx, dy, 2.2, 2.2);
        }
      } else if (topping.id === 'condensed' || topping.id === 'honey') {
        ctx.strokeStyle = topping.color;
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-r * 0.42, -r * 0.22);
        ctx.lineTo(r * 0.38, -r * 0.08);
        ctx.lineTo(-r * 0.35, r * 0.10);
        ctx.lineTo(r * 0.36, r * 0.25);
        ctx.stroke();
      }
    }

    // 8. Perfect Golden Sparkle or Burnt Smoke Puff
    if (slot.perfect && slot.state === 'ready') {
      const pulse = 0.7 + 0.3 * Math.sin(nowMs * 0.008);
      ctx.strokeStyle = `rgba(255, 232, 120, ${pulse})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.06, 0, Math.PI * 2);
      ctx.stroke();
    } else if (slot.state === 'burnt') {
      ctx.fillStyle = 'rgba(90, 90, 95, 0.55)';
      for (let s = 0; s < 3; s++) {
        const sy = -r * 0.3 - ((nowMs * 0.03 + s * 14) % 28);
        const sx = Math.sin(nowMs * 0.004 + s * 2) * 8;
        ctx.beginPath();
        ctx.arc(sx, sy, 6 + s * 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
    ctx.restore();
  }

  // ==========================================================================
  // Live Animated Taiwanese Night-Market Street Stage Canvas
  // ==========================================================================
  class NightMarketStageRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.particles = [];
      this.fireworks = [];
    }

    spawnFloatingText(text, color = '#FFD56B', xRatio = 0.5, yRatio = 0.55) {
      this.particles.push({
        type: 'text',
        text,
        color,
        xRatio,
        yRatio,
        vy: -28,
        life: 1.0,
        maxLife: 1.0
      });
    }

    spawnBurst(xRatio = 0.5, yRatio = 0.5, color = '#FFD56B', count = 12) {
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
        const spd = 28 + Math.random() * 55;
        this.particles.push({
          type: 'spark',
          xRatio,
          yRatio,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 16,
          color,
          size: 2.5 + Math.random() * 2.8,
          life: 0.75 + Math.random() * 0.35,
          maxLife: 1.0
        });
      }
    }

    render(state, dt, nowMs) {
      const canvas = this.canvas;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 360;
      const h = canvas.clientHeight || 156;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      const ctx = canvas.getContext('2d');
      ctx.save();
      ctx.scale(dpr, dpr);

      const chapter =
        window.GameData.CHAPTERS.find((c) => c.id === state.currentChapter) ||
        window.GameData.CHAPTERS[0];
      const stallTier =
        window.GameData.STALL_TIERS.find((t) => t.tier === state.stallTier) ||
        window.GameData.STALL_TIERS[0];

      // 1. Sky Gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      if (state.session.feverTime > 0) {
        skyGrad.addColorStop(0, '#4A1810');
        skyGrad.addColorStop(1, '#B85D18');
      } else {
        skyGrad.addColorStop(0, chapter.skyTop);
        skyGrad.addColorStop(1, chapter.skyBottom);
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. Background Taiwanese Street Silhouette & Banyan Tree / Night-Market Roofs
      ctx.fillStyle = 'rgba(18, 11, 8, 0.42)';
      if (chapter.id === 1) {
        // Elementary school banyan tree canopy
        ctx.beginPath();
        ctx.arc(w * 0.14, h * 0.36, 54, 0, Math.PI * 2);
        ctx.arc(w * 0.24, h * 0.28, 46, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(w * 0.13, h * 0.45, 18, h * 0.55);
      } else {
        // Night-market shopfronts silhouette
        for (let bx = 0; bx < w; bx += 58) {
          const bh = 38 + ((bx * 17) % 34);
          ctx.fillRect(bx, h - 32 - bh, 50, bh + 10);
        }
      }

      // 3. Weather Effects (Jiufen Rain OR Tainan/Taipei Fireworks)
      if (chapter.rain) {
        ctx.strokeStyle = 'rgba(200, 225, 255, 0.28)';
        ctx.lineWidth = 1;
        for (let r = 0; r < 24; r++) {
          const rx = ((r * 47 + nowMs * 0.08) % (w + 30)) - 15;
          const ry = (r * 29 + nowMs * 0.26) % h;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 5, ry + 13);
          ctx.stroke();
        }
      }
      if (chapter.fireworks || state.session.feverTime > 0) {
        if (Math.random() < 0.04) {
          this.spawnBurst(0.15 + Math.random() * 0.7, 0.18 + Math.random() * 0.28, '#FFD35C', 10);
        }
      }

      // 4. Overhead Night-Market Lantern String Lights
      ctx.strokeStyle = 'rgba(40, 20, 10, 0.75)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, 12);
      ctx.quadraticCurveTo(w * 0.5, 30, w, 10);
      ctx.stroke();

      const lanternCount = Math.max(5, Math.floor(w / 68));
      for (let i = 0; i < lanternCount; i++) {
        const t = (i + 0.5) / lanternCount;
        const lx = t * w;
        const ly = 12 + 18 * 4 * t * (1 - t) - 2;
        const sway = Math.sin(nowMs * 0.003 + i * 1.1) * 2.5;

        ctx.save();
        ctx.translate(lx + sway, ly + 9);
        // Warm glow halo
        const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 20);
        halo.addColorStop(0, 'rgba(255, 195, 85, 0.55)');
        halo.addColorStop(1, 'rgba(255, 120, 30, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, 20, 0, Math.PI * 2);
        ctx.fill();

        // Red/Gold Paper Lantern Body
        ctx.fillStyle = state.session.feverTime > 0 && i % 2 === 0 ? '#FFD043' : chapter.lanternColor;
        ctx.beginPath();
        ctx.ellipse(0, 0, 8.5, 10.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#3A1A0E';
        ctx.fillRect(-4.5, -11.5, 9, 2.5);
        ctx.fillRect(-4, 9.5, 8, 2.2);
        ctx.restore();
      }

      // 5. Ground Pavement
      ctx.fillStyle = chapter.groundColor;
      ctx.fillRect(0, h - 26, w, 26);
      ctx.fillStyle = 'rgba(255, 200, 120, 0.08)';
      ctx.fillRect(0, h - 26, w, 2);

      // 6. Jian Ziyu's Evolving Stall Cart (Left-Center Anchor)
      const stallX = Math.min(86, w * 0.22);
      const stallY = h - 24;
      ctx.save();
      ctx.translate(stallX, stallY);

      // Wooden pillars
      ctx.fillStyle = '#4B2E1B';
      ctx.fillRect(-54, -84, 6, 84);
      ctx.fillRect(48, -84, 6, 84);

      // Chef Jian Ziyu animated behind the counter!
      const bob = Math.sin(nowMs * 0.006) * 2.2;
      // Chef body & amber apron
      ctx.fillStyle = '#E8A838';
      ctx.beginPath();
      ctx.roundRect(-16, -54 + bob, 32, 30, 7);
      ctx.fill();
      // Chef head
      ctx.fillStyle = '#FAD3B2';
      ctx.beginPath();
      ctx.arc(0, -64 + bob, 11.5, 0, Math.PI * 2);
      ctx.fill();
      // Chef dark bandana
      ctx.fillStyle = '#2B2523';
      ctx.beginPath();
      ctx.arc(0, -66 + bob, 11.8, Math.PI, 0);
      ctx.fill();
      // Happy eyes & smile
      ctx.fillStyle = '#2B1912';
      ctx.beginPath();
      ctx.arc(-4, -63 + bob, 1.5, 0, Math.PI * 2);
      ctx.arc(4, -63 + bob, 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Apprentice Xiao Yu / Packer Xiao Qing indicator if hired
      if ((state.staffLevels.apprentice_yu || 0) >= 1) {
        ctx.font = '15px sans-serif';
        ctx.fillText('🧑‍🍳', -42, -34 + Math.cos(nowMs * 0.007) * 2);
      }
      if ((state.staffLevels.packer_qing || 0) >= 1) {
        ctx.font = '15px sans-serif';
        ctx.fillText('💁‍♀️', 26, -34 + Math.sin(nowMs * 0.007) * 2);
      }

      // Stall Roof Canopy & Banner
      ctx.fillStyle = stallTier.roofColor;
      ctx.beginPath();
      ctx.moveTo(-64, -82);
      ctx.lineTo(64, -82);
      ctx.lineTo(56, -98);
      ctx.lineTo(-56, -98);
      ctx.closePath();
      ctx.fill();

      // Glowing Stall Signboard: 「簡梓育雞蛋糕」
      ctx.fillStyle = state.stallTier >= 4 ? '#23160D' : '#FFF3D6';
      ctx.strokeStyle = '#E8A328';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-50, -95, 100, 19, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = state.stallTier >= 4 ? '#FFD45A' : '#9E2A1C';
      ctx.font = 'bold 11px "PingFang TC", "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('簡梓育雞蛋糕', 0, -85.5);

      // Counter Front Body
      ctx.fillStyle = stallTier.bodyColor;
      ctx.beginPath();
      ctx.roundRect(-56, -32, 112, 32, 4);
      ctx.fill();
      ctx.strokeStyle = '#B87B3E';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Counter Front Badge
      ctx.fillStyle = '#FFE4A3';
      ctx.font = 'bold 9.5px "PingFang TC", "Noto Sans TC", sans-serif';
      ctx.fillText(`★ ${stallTier.badge} ★`, 0, -16);

      // Store Cat "阿圓" sitting on counter corner if hired!
      if ((state.staffLevels.store_cat || 0) >= 1) {
        ctx.font = '16px sans-serif';
        ctx.fillText('🐈', 42, -35 + Math.sin(nowMs * 0.005) * 1.5);
      }

      // Wheels for pushcart tiers
      if (state.stallTier <= 2) {
        ctx.strokeStyle = '#C9965B';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(-36, 0, 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(36, 0, 9, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // 7. Rising Savory Steam Wisps from Grill
      ctx.fillStyle = 'rgba(255, 248, 230, 0.22)';
      for (let s = 0; s < 4; s++) {
        const age = ((nowMs * 0.025 + s * 18) % 52) / 52;
        const sx = stallX - 6 + Math.sin(nowMs * 0.003 + s) * 12;
        const sy = stallY - 36 - age * 36;
        ctx.beginPath();
        ctx.arc(sx, sy, 4 + age * 8, 0, Math.PI * 2);
        ctx.fill();
      }

      // 8. Particles & Floating Score Popups
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
        if (p.type === 'text') {
          p.yRatio += (p.vy * dt) / h;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.font = 'bold 13px "PingFang TC", "Noto Sans TC", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#1E110A';
          ctx.fillText(p.text, p.xRatio * w + 1, p.yRatio * h + 1);
          ctx.fillStyle = p.color;
          ctx.fillText(p.text, p.xRatio * w, p.yRatio * h);
          ctx.restore();
        } else {
          p.xRatio += (p.vx * dt) / w;
          p.yRatio += (p.vy * dt) / h;
          p.vy += 85 * dt;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.xRatio * w, p.yRatio * h, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      ctx.restore();
    }
  }

  // ==========================================================================
  // High-Resolution Commemorative Stall Poster Generator (900x1160 PNG)
  // ==========================================================================
  async function generateCommemorativePoster(state) {
    const c = document.createElement('canvas');
    c.width = 900;
    c.height = 1160;
    const ctx = c.getContext('2d');

    // Warm espresso-gold background
    const bg = ctx.createLinearGradient(0, 0, 0, 1160);
    bg.addColorStop(0, '#24150E');
    bg.addColorStop(0.5, '#382014');
    bg.addColorStop(1, '#1B100B');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 900, 1160);

    // Ornate Gold Border
    ctx.strokeStyle = '#EAB348';
    ctx.lineWidth = 6;
    ctx.strokeRect(28, 28, 844, 1104);
    ctx.strokeStyle = 'rgba(234, 179, 72, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(42, 42, 816, 1076);

    // Header Title
    ctx.fillStyle = '#FFD778';
    ctx.font = 'bold 54px "PingFang TC", "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('簡梓育雞蛋糕', 450, 118);

    ctx.fillStyle = '#F3B562';
    ctx.font = 'bold 24px "PingFang TC", "Noto Sans TC", sans-serif';
    ctx.fillText('★ 台灣夜市食神傳奇・榮譽攤主戰績證書 ★', 450, 162);

    // Draw Hero Artwork if loaded
    const heroImg = document.getElementById('preload-hero-img');
    if (heroImg && heroImg.complete && heroImg.naturalWidth > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(75, 195, 750, 420, 20);
      ctx.clip();
      ctx.drawImage(heroImg, 75, 195, 750, 420);
      ctx.restore();

      ctx.strokeStyle = '#EAB348';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(75, 195, 750, 420, 20);
      ctx.stroke();
    }

    const stall =
      window.GameData.STALL_TIERS.find((t) => t.tier === state.stallTier) ||
      window.GameData.STALL_TIERS[0];

    // Stats Cards Grid
    const stats = [
      ['目前攤車階級', stall.name],
      ['累計營業總額', `$${state.stats.totalCoinsEarned.toLocaleString()}`],
      ['累計出爐份數', `${state.stats.totalBaked.toLocaleString()} 袋`],
      ['黃金完美翻面', `${state.stats.perfectFlips.toLocaleString()} 次`],
      ['百味烤譜收集', `${state.discoveredRecipes.length} / ${window.GameData.SIGNATURE_RECIPES.length} 道`],
      ['造型烤模收藏', `${state.unlockedMolds.length} / ${window.GameData.MOLDS.length} 款`],
      ['最高連擊紀錄', `${state.stats.bestCombo} COMBO`],
      ['擊敗食神關主', `${state.defeatedBosses.length} / ${window.GameData.CHAPTERS.length} 位`]
    ];

    stats.forEach(([label, val], idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = 75 + col * 386;
      const by = 648 + row * 102;

      ctx.fillStyle = 'rgba(255, 236, 195, 0.08)';
      ctx.strokeStyle = 'rgba(234, 179, 72, 0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, by, 364, 84, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#D7B594';
      ctx.font = '20px "PingFang TC", "Noto Sans TC", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(label, bx + 22, by + 32);

      ctx.fillStyle = '#FFE08A';
      ctx.font = 'bold 25px "PingFang TC", "Noto Sans TC", sans-serif';
      ctx.fillText(val, bx + 22, by + 66);
    });

    // Red Official Vermilion Stamp Seal ("梓育食神印")
    ctx.save();
    ctx.translate(740, 1055);
    ctx.rotate(-0.12);
    ctx.strokeStyle = '#E03C28';
    ctx.lineWidth = 4;
    ctx.strokeRect(-58, -36, 116, 72);
    ctx.fillStyle = '#E03C28';
    ctx.font = 'bold 22px "PingFang TC", "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('簡梓育印', 0, -4);
    ctx.font = 'bold 16px "PingFang TC", "Noto Sans TC", sans-serif';
    ctx.fillText('金字招牌', 0, 22);
    ctx.restore();

    ctx.fillStyle = '#B89778';
    ctx.font = '20px "PingFang TC", "Noto Sans TC", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`營業天數：第 ${state.day} 天 ｜ 外酥內軟・邊邊最脆`, 78, 1090);

    return c.toDataURL('image/png');
  }

  window.GameRenderer = {
    drawEggCakeSlot,
    NightMarketStageRenderer,
    generateCommemorativePoster
  };
})();
