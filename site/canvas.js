/* Reference artwork with a cached procedural fallback and looping canvas echoes. */
(() => {
  'use strict';

  const canvas = document.getElementById('cosmos');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let scene, width = 0, height = 0, scale = 1, frame = 0, lastFrame = 0;
  let twinkles = [];
  let resizeTimer;
  const artwork = new Image();
  const artworkURL = new URL('background.jpg', document.currentScript.src);

  function drawArtwork(context, w, h) {
    // Anchor the crop around the figure and the amber sweep.
    const zoom = Math.max(w / artwork.naturalWidth, h / artwork.naturalHeight);
    const artWidth = artwork.naturalWidth * zoom;
    const artHeight = artwork.naturalHeight * zoom;
    context.drawImage(artwork, (w - artWidth) * .5, (h - artHeight) * .68, artWidth, artHeight);
    context.fillStyle = 'rgba(7,8,13,.24)';
    context.fillRect(0, 0, w, h);
  }

  function drawLoopEchoes(time) {
    const cycle = time % 11000 / 11000;
    const burst = cycle < .14
      ? 1 - cycle / .14
      : Math.max(0, 1 - Math.abs(cycle - .63) / .035) * .35;

    if (!burst) return;
    const step = Math.floor(time / 126);
    const rng = random(1729 + step % 11);
    ctx.save();
    for (let index = 0; index < 6; index++) {
      const y = height * (.12 + rng() * .76);
      const band = Math.min(height - y, 2 + rng() * 15);
      const offset = (rng() - .5) * 38 * burst;
      for (let repeat = 2; repeat >= 1; repeat--) {
        ctx.globalAlpha = .32 * burst / repeat;
        ctx.drawImage(scene, 0, y * scale, scene.width, band * scale,
          offset * repeat, y + repeat * 1.5, width, band);
      }
    }
    ctx.restore();
  }

  function random(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
      return (seed >>> 0) / 4294967296;
    };
  }

  function cloud(g, x, y, rx, ry, color) {
    g.save();
    g.translate(x, y);
    g.scale(rx, ry);
    const gradient = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gradient;
    g.beginPath();
    g.arc(0, 0, 1, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  // Small, layered, uneven tapered marks make the field look brushed, not airbrushed.
  function stroke(g, x, y, angle, length, weight, color, rng) {
    const bend = (rng() - .5) * length * .65;
    const dx = Math.cos(angle) * length;
    const dy = Math.sin(angle) * length;
    g.strokeStyle = color;
    g.lineCap = 'round';
    g.lineWidth = weight;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + dx * .48 - Math.sin(angle) * bend,
      y + dy * .48 + Math.cos(angle) * bend, x + dx, y + dy);
    g.stroke();
  }

  function sparkle(g, x, y, radius, alpha) {
    g.save();
    g.translate(x, y);
    g.fillStyle = `rgba(225,229,255,${alpha})`;
    g.beginPath();
    g.moveTo(0, -radius);
    g.quadraticCurveTo(radius * .13, -radius * .12, radius * .63, 0);
    g.quadraticCurveTo(radius * .13, radius * .12, 0, radius);
    g.quadraticCurveTo(-radius * .13, radius * .12, -radius * .63, 0);
    g.quadraticCurveTo(-radius * .13, -radius * .12, 0, -radius);
    g.fill();
    g.restore();
  }

  function paint(g, w, h) {
    const rng = random(382741);
    g.fillStyle = '#07080d';
    g.fillRect(0, 0, w, h);

    // The broad haze sits behind the discrete ribbon and bristle marks.
    cloud(g, w * .12, h * .42, w * .56, h * .47, 'rgba(75,64,111,.38)');
    cloud(g, w * .82, h * .30, w * .48, h * .44, 'rgba(72,78,128,.37)');
    cloud(g, w * .32, h * .75, w * .53, h * .43, 'rgba(42,65,106,.34)');
    cloud(g, w * .01, h * .89, w * .48, h * .31, 'rgba(172,67,32,.49)');
    cloud(g, w * 1.03, h * .76, w * .31, h * .39, 'rgba(153,68,40,.28)');

    const palettes = [
      ['122,108,165', '167,155,212', '81,99,151', '60,78,124'],
      ['181,89,36', '220,137,56', '144,58,44', '116,67,63']
    ];
    // Several coherent streams sweep from the outer edges toward the upper center.
    for (let band = 0; band < 13; band++) {
      const warm = band >= 9;
      const side = band % 2 ? 1 : -1;
      const originX = side < 0 ? -w * .10 : w * 1.10;
      const originY = warm ? h * (.68 + rng() * .35) : h * (.13 + rng() * .79);
      const span = w * (.34 + rng() * .40);
      const rise = warm ? -h * (.10 + rng() * .28) : -h * (.08 + rng() * .51);
      const spread = h * (warm ? .10 : .15);
      for (let i = 0; i < 145; i++) {
        const t = rng();
        const nx = originX - side * span * t;
        const ny = originY + rise * t + Math.sin(t * 7 + band) * spread * .36;
        const scatter = (rng() - .5) * spread * (1 - t * .3);
        const angle = Math.atan2(rise + Math.cos(t * 7 + band) * spread * 2.2,
          -side * span) + (rng() - .5) * .4;
        const tone = palettes[+warm][Math.floor(rng() * 4)];
        const alpha = (warm ? .045 : .035) + rng() * (warm ? .19 : .14);
        stroke(g, nx, ny + scatter, angle,
          9 + rng() * Math.min(w * .12, 128), .5 + rng() * (warm ? 6 : 8),
          `rgba(${tone},${alpha})`, rng);
      }
    }

    // Impasto flecks and short dry-brush lines pick out the energetic edges.
    for (let i = 0; i < 2300; i++) {
      const x = rng() * w, y = rng() * h;
      const edge = Math.abs(x / w - .5) * 2;
      const warm = y > h * .58 && (x < w * .36 || x > w * .84);
      if (rng() > (.16 + edge * .48 + (warm ? .25 : 0))) continue;
      const color = warm ? '222,127,62' : (rng() < .47 ? '180,173,218' : '116,137,189');
      stroke(g, x, y, (x < w / 2 ? -.45 : 3.55) + rng() * .5,
        2 + rng() * 18, .3 + rng() * 2.1, `rgba(${color},${.035 + rng() * .23})`, rng);
    }

    // A soft, anonymous shadow rises behind the content rather than a literal portrait.
    cloud(g, w * .51, h * .98, w * .28, h * .55, 'rgba(2,3,8,.91)');
    cloud(g, w * .51, h * .74, w * .115, h * .19, 'rgba(2,3,8,.86)');

    for (let i = 0; i < 180; i++) {
      const x = rng() * w, y = rng() * h;
      const radius = rng() < .93 ? .35 + rng() * 1 : 1.3 + rng() * 1.1;
      g.fillStyle = `rgba(221,226,255,${.13 + rng() * .47})`;
      g.beginPath();
      g.arc(x, y, radius, 0, Math.PI * 2);
      g.fill();
    }
    sparkle(g, w * .88, h * .84, 10, .31);
    sparkle(g, w * .95, h * .91, 5, .22);

    // Fixed seed grain is baked into the cache to avoid per-frame noise work.
    for (let i = 0; i < Math.min(19000, w * h / 35); i++) {
      g.fillStyle = rng() < .55 ? 'rgba(210,203,227,.045)' : 'rgba(0,0,0,.12)';
      g.fillRect(rng() * w, rng() * h, .5 + rng(), .5 + rng());
    }
  }

  function render(time = 0) {
    frame = 0;
    if (!scene || document.hidden) return;
    if (time - lastFrame < 42 && !motion.matches) {
      frame = requestAnimationFrame(render);
      return;
    }
    lastFrame = time;
    const drift = motion.matches ? 0 : time * .000025;
    const dx = Math.sin(drift) * 7;
    const dy = Math.cos(drift * .77) * 5;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.drawImage(scene, -12 + dx, -12 + dy, width + 24, height + 24);
    if (!motion.matches) drawLoopEchoes(time);
    for (const star of twinkles) {
      const pulse = motion.matches ? .28 : .14 + .20 * (1 + Math.sin(time * star.speed + star.phase));
      ctx.fillStyle = `rgba(233,236,255,${pulse})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!motion.matches) frame = requestAnimationFrame(render);
  }

  function resize() {
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    scale = Math.min(window.devicePixelRatio || 1, 1.5,
      Math.sqrt(2400000 / (width * height)));
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    scene = document.createElement('canvas');
    scene.width = canvas.width;
    scene.height = canvas.height;
    const g = scene.getContext('2d', { alpha: false });
    g.setTransform(scale, 0, 0, scale, 0, 0);
    if (artwork.naturalWidth) drawArtwork(g, width, height);
    else paint(g, width, height);
    const rng = random(752004);
    twinkles = Array.from({ length: 18 }, () => ({
      x: rng() * width, y: rng() * height,
      radius: .45 + rng() * 1.25,
      speed: .00028 + rng() * .00049,
      phase: rng() * Math.PI * 2
    }));
    cancelAnimationFrame(frame);
    lastFrame = -Infinity;
    render();
  }

  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 180);
  }, { passive: true });
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(frame);
    if (!document.hidden) render();
  });
  motion.addEventListener('change', () => {
    cancelAnimationFrame(frame);
    render();
  });
  artwork.addEventListener('load', resize, { once: true });
  artwork.src = artworkURL.href;
  resize();
})();
