/* A low-light particle field over the static CSS artwork. */
(() => {
  'use strict';

  const canvas = document.getElementById('cosmos');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const frameInterval = 1000 / 30;
  let width = 0, height = 0;
  let frame = 0, nextFrameTime;
  let particles = [];
  let resizeTimer;
  const artwork = new Image();

  function sampleStardust() {
    if (!artwork.naturalWidth) return [];

    // Match the CSS cover crop and sample it at thumbnail size before tinting.
    const sample = document.createElement('canvas');
    sample.width = 128;
    sample.height = 128;
    const sampleContext = sample.getContext('2d', { willReadFrequently: true });
    if (!sampleContext) return [];
    const zoom = Math.max(width / artwork.naturalWidth, height / artwork.naturalHeight);
    const artWidth = artwork.naturalWidth * zoom;
    const artHeight = artwork.naturalHeight * zoom;
    sampleContext.scale(sample.width / width, sample.height / height);
    sampleContext.drawImage(artwork, (width - artWidth) * .5, (height - artHeight) * .68,
      artWidth, artHeight);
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
        const red = pixels[offset];
        const green = pixels[offset + 1];
        const blue = pixels[offset + 2];
        const light = (red * .21 + green * .72 + blue * .07) / 255;
        if (light < .34) continue;
        // Bright star flecks and illuminated ribbons emit more dust than dark areas.
        sources.push({
          x: x / sample.width * width,
          y: y / sample.height * height,
          light,
          color: `rgb(${Math.round(red * .7 + 68)},${Math.round(green * .7 + 68)},${Math.round(blue * .7 + 68)})`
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
        color: origin?.color ?? 'rgb(175,177,224)',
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
    ctx.clearRect(0, 0, width, height);
    const seconds = time / 1000;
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
      ctx.fillStyle = stream.color;
      ctx.globalAlpha = particle.alpha * fade * shimmer;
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

  function render(time) {
    if (document.hidden || motion.matches) return;
    // Allow for timestamp jitter and resume from the current frame after a long stall.
    if (nextFrameTime === undefined || time + .5 >= nextFrameTime) {
      drawParticles(time);
      if (nextFrameTime === undefined || time - nextFrameTime >= frameInterval) {
        nextFrameTime = time;
      }
      nextFrameTime += frameInterval;
    }
    frame = requestAnimationFrame(render);
  }

  function updateAnimation() {
    cancelAnimationFrame(frame);
    nextFrameTime = undefined;
    if (document.hidden || !particles.length) return;
    if (motion.matches) drawParticles(0);
    else frame = requestAnimationFrame(render);
  }

  function resize() {
    if (!artwork.complete) return;
    width = Math.max(1, canvas.clientWidth);
    height = Math.max(1, canvas.clientHeight);
    const scale = Math.min(window.devicePixelRatio || 1, 1.5,
      Math.sqrt(2400000 / (width * height)));
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    particles = createParticles(sampleStardust());
    updateAnimation();
  }

  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 180);
  }, { passive: true });
  document.addEventListener('visibilitychange', updateAnimation);
  motion.addEventListener('change', updateAnimation);
  artwork.addEventListener('load', resize, { once: true });
  artwork.addEventListener('error', resize, { once: true });
  artwork.src = new URL('background.webp', document.currentScript.src).href;
})();
