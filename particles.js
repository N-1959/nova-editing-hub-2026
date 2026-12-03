// Lightweight decorative particle field for the NOVA landing page.
(() => {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "fixed", inset: "0", width: "100%", height: "100%",
    pointerEvents: "none", zIndex: "1", opacity: ".42"
  });
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  let width = 0, height = 0, particles = [];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = width * ratio; canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(65, Math.floor(width / 22));
    particles = Array.from({length: count}, () => ({
      x: Math.random() * width, y: Math.random() * height,
      r: Math.random() * 1.8 + .35, speed: Math.random() * .22 + .06,
      alpha: Math.random() * .6 + .15
    }));
  }
  function draw() {
    ctx.clearRect(0, 0, width, height);
    for (const p of particles) {
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(213, 90, 255, ${p.alpha})`; ctx.fill();
      if (!reduceMotion) { p.y -= p.speed; if (p.y < -4) { p.y = height + 4; p.x = Math.random() * width; } }
    }
    if (!reduceMotion) requestAnimationFrame(draw);
  }
  window.addEventListener("resize", resize);
  resize(); draw();
})();
