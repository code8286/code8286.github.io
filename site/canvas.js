/* Still artwork with a low-light, two-dimensional particle field. */
(() => {
  'use strict';

  const canvas = document.getElementById('cosmos');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let scene, width = 0, height = 0, scale = 1, frame = 0, lastFrame = 0;
  let particles = [];
  let resizeTimer;
  const artwork = new Image();
  const artworkURL = new URL('background.webp', document.currentScript.src);
  const fallbackArtworkURL = new URL('background.jpg', document.currentScript.src);

  function drawArtwork(context, w, h) {
    // Anchor the crop around the figure and the amber sweep.
    const zoom = Math.max(w / artwork.naturalWidth, h / artwork.naturalHeight);
    const artWidth = artwork.naturalWidth * zoom;
    const artHeight = artwork.naturalHeight * zoom;
    context.drawImage(artwork, (w - artWidth) * .5, (h - artHeight) * .68, artWidth, artHeight);
  }

  function sampleStardust() {
    // Read a thumbnail of the visible crop once, before applying the dark overlay.
    const sample = document.createElement('canvas');
    sample.width = 128;
    sample.height = 128;
    const sampleContext = sample.getContext('2d');
    if (!sampleContext) return [];
    sampleContext.drawImage(scene, 0, 0, sample.width, sample.height);
    let pixels;
    try {
      pixels = sampleContext.getImageData(0, 0, sample.width, sample.height).data;
    } catch {
      return [];
    }
    const sources = [];
    for (let y = 2; y < sample.height - 2; y += 2) {
      for (let x = 2; x < sample.width - 2; x += 2) {
        const offset = (y * sample.width + x) * 4;
        const rgb = [pixels[offset], pixels[offset + 1], pixels[offset + 2]];
        const light = (rgb[0] * .21 + rgb[1] * .72 + rgb[2] * .07) / 255;
        if (light < .34) continue;
        // Bright star flecks and illuminated ribbons emit more dust than dark areas.
        sources.push({
          x: x / sample.width * width,
          y: y / sample.height * height,
          light,
          color: rgb.map(channel => Math.round(channel * .7 + 68)).join(',')
        });
      }
    }
    return sources;
  }

  function createParticles(sources) {
    const rng = random(752004);
    const count = Math.max(36, Math.min(144, Math.round(width * height / 11000)));
    const reach = Math.min(86, Math.max(30, Math.min(width, height) * .10));
    const streams = Array.from({ length: 12 }, (_, index) => {
      const candidates = Array.from({ length: 4 }, () => sources[Math.floor(rng() * sources.length)]);
      const origin = candidates.reduce((brightest, candidate) =>
        candidate && (!brightest || candidate.light > brightest.light) ? candidate : brightest, null);
      return {
        x: origin?.x ?? rng() * width,
        y: origin?.y ?? rng() * height,
        color: origin?.color ?? '175,177,224',
        direction: index % 2 ? 1 : -1,
        angle: rng() * 2 * Math.PI,
        period: 13 + rng() * 15
      };
    });
    return Array.from({ length: count }, (_, index) => ({
      stream: streams[index % streams.length],
      phase: rng(),
      spread: reach * (.45 + rng() * .65),
      offset: (rng() - .5) * .8,
      radius: .35 + rng() * 1.25,
      alpha: .10 + rng() * .21
    }));
  }

  function drawParticles(time) {
    const seconds = motion.matches ? 0 : time / 1000;
    for (const particle of particles) {
      const { stream } = particle;
      const phase = (particle.phase + seconds / stream.period) % 1;
      // Each mote unfurls from a painted highlight, then fades out before restarting.
      const angle = stream.angle + particle.offset + stream.direction * phase * 5.4;
      const distance = 2 + phase * particle.spread;
      const x = stream.x + Math.cos(angle) * distance;
      const y = stream.y + Math.sin(angle) * distance * .68 - phase * 20;
      const fade = Math.sin(phase * Math.PI) ** 2;
      const shimmer = .86 + .14 * Math.sin(phase * Math.PI * 8);
      ctx.fillStyle = `rgba(${stream.color},${particle.alpha * fade * shimmer})`;
      ctx.beginPath();
      ctx.arc(x, y, particle.radius, 0, 2 * Math.PI);
      ctx.fill();
    }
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
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(scene, 0, 0);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    drawParticles(time);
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
    particles = createParticles(sampleStardust());
    g.fillStyle = 'rgba(7,8,13,.66)';
    g.fillRect(0, 0, width, height);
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
  artwork.addEventListener('error', () => {
    artwork.src = fallbackArtworkURL.href;
  }, { once: true });
  artwork.src = artworkURL.href;
  resize();
})();
