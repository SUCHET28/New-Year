(() => {
  "use strict";

  // Exact instant of 2027-01-01 00:00:00 Asia/Kolkata (IST = UTC+05:30, no DST).
  // Equivalent to 2026-12-31 18:30:00.000Z regardless of visitor's local timezone.
  const TARGET_IST_MS = Date.parse("2027-01-01T00:00:00+05:30");

  const daysEl = document.getElementById("days");
  const hoursEl = document.getElementById("hours");
  const minutesEl = document.getElementById("minutes");
  const secondsEl = document.getElementById("seconds");
  const istClockEl = document.getElementById("ist-clock");

  const countdownView = document.getElementById("countdown-view");
  const celebrationView = document.getElementById("celebration-view");

  const istFormatter = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  const pad2 = (value) => String(value).padStart(2, "0");

  let isCelebrating = false;

  // Optional ?preview=1 query parameter to preview the midnight celebration
  const params = new URLSearchParams(window.location.search);
  const forcePreview = params.get("preview") === "1";

  function enterCelebration() {
    if (isCelebrating) return;
    isCelebrating = true;

    countdownView.classList.remove("view--active");
    countdownView.hidden = true;

    celebrationView.hidden = false;
    // Force reflow so transition plays cleanly
    void celebrationView.offsetWidth;
    celebrationView.classList.add("view--active");

    document.title = "🎉 Happy New Year 2027 🎉";
    launchCelebrationSalvo();
  }

  function updateCountdown() {
    const now = Date.now();
    istClockEl.textContent = istFormatter.format(now);

    if (forcePreview) {
      enterCelebration();
      return;
    }

    const diffMs = TARGET_IST_MS - now;

    if (diffMs <= 0) {
      daysEl.textContent = "00";
      hoursEl.textContent = "00";
      minutesEl.textContent = "00";
      secondsEl.textContent = "00";
      enterCelebration();
      return;
    }

    const totalSeconds = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    daysEl.textContent = pad2(days);
    hoursEl.textContent = pad2(hours);
    minutesEl.textContent = pad2(minutes);
    secondsEl.textContent = pad2(seconds);
  }

  // =========================================================================
  // Fireworks & Firecrackers Canvas Engine
  // =========================================================================
  const canvas = document.getElementById("fireworks-canvas");
  const ctx = canvas.getContext("2d");

  let width = 0;
  let height = 0;
  let dpr = 1;

  const stars = [];
  const rockets = [];
  const particles = [];

  const PALETTES = [
    ["#ffd166", "#ff9f1c", "#fff3b0"],
    ["#ff4d8d", "#ff85b3", "#ffd166"],
    ["#5ce1e6", "#38bdf8", "#e0f2fe"],
    ["#a78bfa", "#f472b6", "#fde68a"],
    ["#4ade80", "#a3e635", "#fef08a"],
  ];

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    stars.length = 0;
    const starCount = Math.min(120, Math.floor((width * height) / 14000));
    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height * 0.85,
        r: Math.random() * 1.4 + 0.3,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.02 + 0.008,
      });
    }
  }

  function randomPalette() {
    return PALETTES[Math.floor(Math.random() * PALETTES.length)];
  }

  function spawnRocket(targetX, targetY) {
    const startX = targetX !== undefined ? targetX + (Math.random() - 0.5) * 60 : Math.random() * width * 0.8 + width * 0.1;
    const goalX = targetX !== undefined ? targetX : startX + (Math.random() - 0.5) * 90;
    const goalY = targetY !== undefined ? targetY : Math.random() * height * 0.42 + height * 0.1;

    const dx = goalX - startX;
    const dy = goalY - height;
    const dist = Math.hypot(dx, dy) || 1;
    const speed = (isCelebrating ? 11.5 : 9.5) + Math.random() * 2.5;

    rockets.push({
      x: startX,
      y: height + 10,
      vx: (dx / dist) * speed,
      vy: (dy / dist) * speed,
      goalY,
      palette: randomPalette(),
      trail: [],
      isCrackler: Math.random() < 0.35,
    });
  }

  function explode(x, y, palette, isCrackler) {
    const count = isCelebrating ? 78 : 50;
    const ringBurst = Math.random() < 0.25;

    for (let i = 0; i < count; i++) {
      const angle = ringBurst
        ? (i / count) * Math.PI * 2
        : Math.random() * Math.PI * 2;
      const speed = ringBurst
        ? 4.4 + Math.random() * 0.8
        : Math.random() * (isCelebrating ? 6.4 : 4.8) + 1.2;

      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: 1,
        decay: Math.random() * 0.015 + 0.011,
        size: Math.random() * 2.2 + 1.2,
        gravity: 0.055,
        drag: 0.982,
        flicker: isCrackler || Math.random() < 0.4,
      });
    }
  }

  function launchCelebrationSalvo() {
    if (prefersReducedMotion) return;
    for (let i = 0; i < 6; i++) {
      setTimeout(() => {
        spawnRocket(
          width * (0.15 + Math.random() * 0.7),
          height * (0.15 + Math.random() * 0.35)
        );
      }, i * 220);
    }
  }

  let lastAutoLaunch = 0;

  function animate(timestamp) {
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = isCelebrating ? "rgba(4, 6, 17, 0.18)" : "rgba(4, 6, 17, 0.24)";
    ctx.fillRect(0, 0, width, height);

    // Twinkling stars
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      s.phase += s.speed;
      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(s.phase));
      ctx.fillStyle = `rgba(235, 242, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!prefersReducedMotion) {
      const launchInterval = isCelebrating ? 380 : 1150;
      if (timestamp - lastAutoLaunch > launchInterval) {
        lastAutoLaunch = timestamp;
        spawnRocket();
        if (isCelebrating && Math.random() < 0.45) {
          spawnRocket();
        }
      }
    }

    ctx.globalCompositeOperation = "lighter";

    // Update & draw rockets
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 8) r.trail.shift();

      r.x += r.vx;
      r.y += r.vy;
      r.vy += 0.04; // subtle gravity

      // Draw rocket trail
      for (let t = 0; t < r.trail.length; t++) {
        const pt = r.trail[t];
        const alpha = (t + 1) / r.trail.length;
        ctx.fillStyle = `rgba(255, 224, 150, ${(alpha * 0.65).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = "#fff8dc";
      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.4, 0, Math.PI * 2);
      ctx.fill();

      if (r.y <= r.goalY || r.vy >= -0.5) {
        explode(r.x, r.y, r.palette, r.isCrackler);
        rockets.splice(i, 1);
      }
    }

    // Update & draw explosion particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vx *= p.drag;
      p.vy *= p.drag;
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }

      const drawAlpha = p.flicker && Math.random() < 0.3 ? p.alpha * 0.35 : p.alpha;
      ctx.globalAlpha = Math.max(0, drawAlpha);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    requestAnimationFrame(animate);
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (prefersReducedMotion) return;
    spawnRocket(e.clientX, e.clientY);
  });

  window.addEventListener("resize", resizeCanvas);

  resizeCanvas();
  updateCountdown();
  setInterval(updateCountdown, 250);
  requestAnimationFrame(animate);
})();
