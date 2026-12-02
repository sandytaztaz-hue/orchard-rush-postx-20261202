// ORCHARD RUSH — a tiny browser game built from one prompt:
// "Build a tiny browser game where a basket catches falling apples
//  and dodges rotten ones."
// No libraries, no network, no outside images: every shape is drawn
// on a canvas. Move with the mouse or the arrow keys. Click or press
// SPACE to start, and again to play after a game over.
// Add ?auto=1 to the page address and the basket steers itself.

(() => {
  'use strict';

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');

  const AUTO = new URLSearchParams(location.search).get('auto') === '1';
  const TAU = Math.PI * 2;

  let W = 0;
  let H = 0;
  let groundY = 0;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
    groundY = H - Math.max(64, H * 0.09);
  }
  window.addEventListener('resize', resize);
  resize();

  // ---- game state -------------------------------------------------
  const state = {
    mode: 'title', // 'title' | 'playing' | 'over'
    score: 0,
    caught: 0,
    level: 1,
    lives: 3,
    best: 0,
    time: 0,
    spawnIn: 0,
    flash: 0, // red flash frames after a rotten hit
    invuln: 0, // frames of protection after a hit
  };

  const basket = {
    x: 0,
    y: 0,
    w: 110,
    h: 52,
    speed: 11,
    targetX: null,
  };
  basket.x = W / 2;
  basket.y = groundY - 26;

  const items = []; // falling apples
  const parts = []; // sparkle particles
  const clouds = [
    { x: 0.12, y: 0.10, s: 1.0, v: 0.00012 },
    { x: 0.55, y: 0.06, s: 0.7, v: 0.00020 },
    { x: 0.82, y: 0.16, s: 1.3, v: 0.00008 },
  ];

  function rand(a, b) {
    return a + Math.random() * (b - a);
  }

  function pickKind() {
    const roll = Math.random();
    if (roll < 0.07) return 'golden';
    if (roll < 0.30) return 'rotten';
    return 'apple';
  }

  function spawnItem() {
    const kind = pickKind();
    const r = kind === 'golden' ? 17 : 20;
    items.push({
      x: rand(50, W - 50),
      y: -30,
      vy: rand(2.1, 3.1) + state.level * 0.35,
      r,
      kind,
      wob: rand(0, TAU),
      wobSpeed: rand(0.02, 0.05),
    });
  }

  function burst(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, TAU);
      const sp = rand(1, 4);
      parts.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 1,
        life: rand(18, 34),
        max: 34,
        color,
        size: rand(2, 5),
      });
    }
  }

  function startGame() {
    state.mode = 'playing';
    state.score = 0;
    state.caught = 0;
    state.level = 1;
    state.lives = 3;
    state.spawnIn = 30;
    state.flash = 0;
    state.invuln = 0;
    items.length = 0;
    parts.length = 0;
    basket.x = W / 2;
    basket.targetX = null;
  }

  function endGame() {
    state.mode = 'over';
    state.best = Math.max(state.best, state.score);
  }

  // ---- input ------------------------------------------------------
  window.addEventListener('mousemove', (e) => {
    basket.targetX = e.clientX;
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft') basket.targetX = basket.x - 90;
    if (e.code === 'ArrowRight') basket.targetX = basket.x + 90;
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      if (state.mode !== 'playing') startGame();
    }
  });

  canvas.addEventListener('mousedown', () => {
    if (state.mode !== 'playing') startGame();
  });

  // ---- autopilot (only when ?auto=1) ------------------------------
  function autopilot() {
    let prey = null;
    let preyScore = Infinity;
    let threat = null;
    for (const it of items) {
      const dx = Math.abs(it.x - basket.x);
      if (it.kind !== 'rotten') {
        const s = (basket.y - it.y) + dx * 0.6;
        if (s < preyScore) { preyScore = s; prey = it; }
      } else if (it.y < basket.y && basket.y - it.y < 190 && dx < 80) {
        threat = it;
      }
    }
    if (threat && (!prey || Math.abs(threat.x - basket.x) < 70)) {
      basket.x += threat.x < basket.x ? 9 : -9;
    } else if (prey) {
      const d = prey.x - basket.x;
      basket.x += Math.max(-10, Math.min(10, d * 0.25));
    }
    basket.x = Math.max(basket.w / 2, Math.min(W - basket.w / 2, basket.x));
  }

  // ---- update -----------------------------------------------------
  function update() {
    state.time += 1;
    if (state.flash > 0) state.flash -= 1;
    if (state.invuln > 0) state.invuln -= 1;

    for (const c of clouds) {
      c.x += c.v;
      if (c.x > 1.15) c.x = -0.15;
    }

    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08;
      p.life -= 1;
      if (p.life <= 0) parts.splice(i, 1);
    }

    if (state.mode !== 'playing') {
      // Let the orchard keep raining behind the title / game-over screens.
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.y += it.vy;
        it.wob += it.wobSpeed;
        it.x += Math.sin(it.wob) * 0.5;
        if (it.y - it.r > H) items.splice(i, 1);
      }
      return;
    }

    if (AUTO) {
      autopilot();
    } else if (basket.targetX !== null) {
      const d = basket.targetX - basket.x;
      basket.x += Math.max(-basket.speed, Math.min(basket.speed, d * 0.3));
      if (Math.abs(d) < 2) basket.targetX = null;
    }
    basket.x = Math.max(basket.w / 2, Math.min(W - basket.w / 2, basket.x));
    basket.y = groundY - 26;

    state.spawnIn -= 1;
    const gap = Math.max(26, 62 - state.level * 5);
    if (state.spawnIn <= 0) {
      spawnItem();
      state.spawnIn = gap * rand(0.7, 1.2);
    }

    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.y += it.vy;
      it.wob += it.wobSpeed;
      it.x += Math.sin(it.wob) * 0.5;

      const inBasket =
        it.y + it.r > basket.y - basket.h / 2 &&
        it.y < basket.y + basket.h / 2 &&
        Math.abs(it.x - basket.x) < basket.w / 2 + it.r * 0.5;

      if (inBasket) {
        if (it.kind === 'rotten') {
          if (state.invuln <= 0) {
            state.lives -= 1;
            state.flash = 14;
            state.invuln = 70;
            burst(it.x, it.y, '#7a5c1e', 14);
            if (state.lives <= 0) endGame();
          }
        } else {
          const pts = it.kind === 'golden' ? 25 : 10;
          state.score += pts;
          state.caught += 1;
          state.level = 1 + Math.floor(state.caught / 8);
          burst(it.x, it.y, it.kind === 'golden' ? '#ffd94a' : '#ff5a4e', 12);
        }
        items.splice(i, 1);
        continue;
      }
      if (it.y - it.r > H) items.splice(i, 1);
    }
  }

  // ---- drawing ----------------------------------------------------
  function drawSky() {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#6ec1f5');
    g.addColorStop(0.55, '#a8dcf7');
    g.addColorStop(1, '#fdf3cf');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // sun with soft rays
    const sx = W * 0.86;
    const sy = H * 0.13;
    const sg = ctx.createRadialGradient(sx, sy, 10, sx, sy, 130);
    sg.addColorStop(0, 'rgba(255, 236, 140, 0.95)');
    sg.addColorStop(1, 'rgba(255, 236, 140, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(sx, sy, 130, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ffdf4d';
    ctx.beginPath();
    ctx.arc(sx, sy, 46, 0, TAU);
    ctx.fill();

    // drifting clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    for (const c of clouds) {
      const cx = c.x * W;
      const cy = c.y * H;
      const s = c.s;
      ctx.beginPath();
      ctx.arc(cx, cy, 26 * s, 0, TAU);
      ctx.arc(cx + 30 * s, cy - 8 * s, 30 * s, 0, TAU);
      ctx.arc(cx + 62 * s, cy, 24 * s, 0, TAU);
      ctx.arc(cx + 30 * s, cy + 10 * s, 26 * s, 0, TAU);
      ctx.fill();
    }
  }

  function drawHillAndTree() {
    // rolling green hill
    ctx.fillStyle = '#58b368';
    ctx.beginPath();
    ctx.moveTo(0, groundY + 30);
    ctx.quadraticCurveTo(W * 0.5, groundY - 46, W, groundY + 26);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4aa85c';
    ctx.beginPath();
    ctx.moveTo(0, groundY + 52);
    ctx.quadraticCurveTo(W * 0.6, groundY - 6, W, groundY + 44);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // apple tree on the left
    const tx = Math.max(90, W * 0.09);
    const ty = groundY - 30;
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(tx - 14, ty - 150, 28, 150);
    ctx.beginPath();
    ctx.moveTo(tx - 14, ty - 120);
    ctx.lineTo(tx - 52, ty - 190);
    ctx.lineTo(tx - 30, ty - 180);
    ctx.lineTo(tx - 6, ty - 128);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(tx + 14, ty - 120);
    ctx.lineTo(tx + 54, ty - 196);
    ctx.lineTo(tx + 32, ty - 178);
    ctx.lineTo(tx + 6, ty - 128);
    ctx.closePath();
    ctx.fill();
    const blobs = [
      [0, -215, 74], [-58, -180, 56], [58, -182, 58],
      [-30, -150, 52], [34, -148, 50], [0, -168, 66],
    ];
    ctx.fillStyle = '#2f9e44';
    for (const [dx, dy, r] of blobs) {
      ctx.beginPath();
      ctx.arc(tx + dx, ty + dy, r, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#e63946';
    for (const [dx, dy] of [[-52, -170], [20, -205], [62, -160], [-8, -140], [44, -190]]) {
      ctx.beginPath();
      ctx.arc(tx + dx, ty + dy, 9, 0, TAU);
      ctx.fill();
    }
  }

  function drawApple(x, y, r, kind) {
    ctx.save();
    ctx.translate(x, y);
    if (kind === 'golden') {
      const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, r + 16);
      glow.addColorStop(0, 'rgba(255, 217, 74, 0.85)');
      glow.addColorStop(1, 'rgba(255, 217, 74, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, r + 16, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ffcf2e';
    } else if (kind === 'rotten') {
      ctx.fillStyle = '#8a6d2b';
    } else {
      ctx.fillStyle = '#e63946';
    }
    ctx.beginPath();
    ctx.arc(-r * 0.28, 0, r * 0.72, 0, TAU);
    ctx.arc(r * 0.28, 0, r * 0.72, 0, TAU);
    ctx.fill();
    // stem + leaf
    ctx.strokeStyle = '#6b4423';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(3, -r - 6);
    ctx.stroke();
    ctx.fillStyle = kind === 'rotten' ? '#6d7a2e' : '#2f9e44';
    ctx.beginPath();
    ctx.ellipse(12, -r - 2, 10, 5, -0.5, 0, TAU);
    ctx.fill();
    if (kind === 'rotten') {
      ctx.fillStyle = '#5d4a17';
      for (const [dx, dy, rr] of [[-8, 4, 4], [7, -4, 3.5], [2, 9, 3]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, rr, 0, TAU);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.arc(-r * 0.35, -r * 0.3, r * 0.22, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBasket() {
    const blink = state.invuln > 0 && state.mode === 'playing' && Math.floor(state.time / 6) % 2 === 0;
    if (blink) return;
    const x = basket.x;
    const y = basket.y;
    const w = basket.w;
    const h = basket.h;
    ctx.fillStyle = '#8d5a2b';
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y - h / 2);
    ctx.lineTo(x + w / 2, y - h / 2);
    ctx.lineTo(x + w / 2 - 14, y + h / 2);
    ctx.lineTo(x - w / 2 + 14, y + h / 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#6b4423';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * 26 - 6, y - h / 2 + 4);
      ctx.lineTo(x + i * 26 - 2, y + h / 2 - 4);
      ctx.stroke();
    }
    ctx.fillStyle = '#a06a35';
    ctx.fillRect(x - w / 2 - 4, y - h / 2 - 6, w + 8, 12);
    ctx.fillStyle = '#c98f4e';
    ctx.beginPath();
    ctx.ellipse(x, y - h / 2 - 6, w / 2 + 4, 7, 0, 0, TAU);
    ctx.fill();
  }

  function drawHeart(x, y, size, filled) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 20, size / 20);
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.bezierCurveTo(-12, -6, -20, 4, 0, 16);
    ctx.bezierCurveTo(20, 4, 12, -6, 0, 6);
    ctx.closePath();
    ctx.fillStyle = filled ? '#e63946' : 'rgba(255, 255, 255, 0.35)';
    ctx.fill();
    ctx.restore();
  }

  function drawHud() {
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = 'rgba(25, 20, 25, 0.55)';
    ctx.lineWidth = 5;
    ctx.font = '800 30px system-ui, sans-serif';
    const scoreText = 'SCORE  ' + state.score;
    ctx.strokeText(scoreText, 24, 46);
    ctx.fillText(scoreText, 24, 46);
    for (let i = 0; i < 3; i++) {
      drawHeart(W - 40 - i * 44, 34, 22, i < state.lives);
    }
    ctx.font = '700 20px system-ui, sans-serif';
    ctx.fillStyle = '#fff8d6';
    const lvl = 'LEVEL ' + state.level;
    const lw = ctx.measureText(lvl).width;
    ctx.strokeText(lvl, W - 24 - lw, 78);
    ctx.fillText(lvl, W - 24 - lw, 78);
  }

  function drawTitle() {
    ctx.fillStyle = 'rgba(20, 40, 20, 0.28)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = 'rgba(25, 20, 25, 0.6)';
    ctx.lineWidth = 8;
    ctx.font = '900 84px system-ui, sans-serif';
    ctx.strokeText('ORCHARD RUSH', W / 2, H * 0.30);
    ctx.fillText('ORCHARD RUSH', W / 2, H * 0.30);
    ctx.font = '600 28px system-ui, sans-serif';
    ctx.fillStyle = '#fff8d6';
    ctx.fillText('One prompt. One basket. Catch the apples, dodge the rotten ones.', W / 2, H * 0.30 + 52);
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 24px system-ui, sans-serif';
    ctx.fillText('Move with mouse or arrow keys  •  click or press SPACE to play', W / 2, H * 0.30 + 104);
    ctx.font = '600 20px system-ui, sans-serif';
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText('Red apple +10   •   Golden apple +25   •   Rotten apple costs a life', W / 2, H * 0.30 + 144);
    ctx.textAlign = 'left';
  }

  function drawOver() {
    ctx.fillStyle = 'rgba(20, 20, 30, 0.55)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 76px system-ui, sans-serif';
    ctx.fillText('GAME OVER', W / 2, H * 0.38);
    ctx.font = '700 34px system-ui, sans-serif';
    ctx.fillText('Final score: ' + state.score + '   •   Best: ' + state.best, W / 2, H * 0.38 + 58);
    ctx.font = '600 24px system-ui, sans-serif';
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText('Click or press SPACE to play again', W / 2, H * 0.38 + 104);
    ctx.textAlign = 'left';
  }

  function draw() {
    drawSky();
    drawHillAndTree();
    for (const it of items) drawApple(it.x, it.y, it.r, it.kind);
    for (const p of parts) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (state.mode !== 'title') drawBasket();
    drawHud();
    if (state.mode === 'title') drawTitle();
    if (state.mode === 'over') drawOver();
    if (state.flash > 0) {
      ctx.fillStyle = 'rgba(230, 57, 70, ' + (state.flash / 14) * 0.28 + ')';
      ctx.fillRect(0, 0, W, H);
    }
    if (AUTO && state.mode === 'playing') {
      ctx.font = '700 18px system-ui, sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.fillText('AUTOPILOT', 24, H - 24);
    }
  }

  function frame() {
    update();
    draw();
    requestAnimationFrame(frame);
  }

  // Small read-only handle for automated checks (score, lives, basket).
  window.__orchard = { state, basket, items };

  basket.x = W / 2;
  frame();
})();
