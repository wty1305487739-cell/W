(() => {
  "use strict";

  // Kirameku interaction controls with tiny gold-armored insect motes.
  // Decoration stays on a non-interactive canvas; cursor.css supplies the native sword cursor.
  function initialize() {
    const panel = document.querySelector("#settings-panel");
    if (!panel || document.querySelector("#kira-effects-settings")) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const definitions = [
      { key: "clickEffect", label: "点击特效", initial: true },
      { key: "mouseTrail", label: "鼠标轨迹", initial: true },
      { key: "seasonalEffect", label: "季节特效", initial: false },
      { key: "sparkleEffect", label: "星星迸发", initial: false }
    ];
    const preferences = {};
    for (const option of definitions) {
      try {
        const stored = localStorage.getItem(`blog.effects.${option.key}`);
        preferences[option.key] = stored === null ? option.initial : stored === "true";
      } catch { preferences[option.key] = option.initial; }
    }

    const settings = document.createElement("fieldset");
    settings.id = "kira-effects-settings";
    settings.className = "kira-effects-settings";
    const legend = document.createElement("legend");
    legend.textContent = "鼠标效果";
    settings.append(legend);
    const controls = new Map();
    for (const option of definitions) {
      const label = document.createElement("label");
      label.className = "kira-effects-option";
      const text = document.createElement("span");
      text.textContent = option.label;
      const input = document.createElement("input");
      input.type = "checkbox";
      input.id = `kira-effects-${option.key}`;
      input.className = "kira-effects-switch";
      input.setAttribute("role", "switch");
      input.setAttribute("aria-describedby", "kira-effects-note");
      input.checked = preferences[option.key];
      input.addEventListener("change", () => {
        preferences[option.key] = input.checked;
        try { localStorage.setItem(`blog.effects.${option.key}`, String(input.checked)); } catch { /* Optional persistence. */ }
        if (option.key === "seasonalEffect") seasonal.setEnabled(input.checked);
        if (!input.checked) {
          if (option.key === "clickEffect") bursts = [];
          if (option.key === "mouseTrail") trails = [];
          if (option.key === "sparkleEffect") stars = [];
          if (!hasParticles()) clear();
        }
      });
      label.append(text, input);
      settings.append(label);
      controls.set(option.key, input);
    }
    const note = document.createElement("p");
    note.id = "kira-effects-note";
    note.className = "kira-effects-note";
    note.setAttribute("aria-live", "polite");
    settings.append(note);
    panel.append(settings);

    const canvas = document.createElement("canvas");
    canvas.id = "kira-effects-canvas";
    canvas.className = "kira-effects-canvas";
    canvas.setAttribute("aria-hidden", "true");
    canvas.dataset.palette = "gold";
    canvas.dataset.motif = "golden-beetle";
    canvas.hidden = true;
    document.body.append(canvas);
    const context = canvas.getContext("2d");
    let bursts = [];
    let trails = [];
    let stars = [];
    let frame = 0;
    let lastTime = null;
    let accumulator = 0;
    let selectionTimer = 0;
    let width = 0;
    let height = 0;
    const STEP = 1000 / 60;
    const clickColors = ["#c98c2b", "#e5ae3e", "#f4cb66", "#ffe39b", "#fff2cc", "#b97b24", "#d9ad54"];
    const starColors = ["#fff8e1", "#ffe8a5", "#f7d16b", "#e8b64e", "#c89238"];
    const seasonal = createSeasonalController(reducedMotion);

    function hasParticles() { return bursts.length + trails.length + stars.length > 0; }
    function allowed() { return Boolean(context) && !reducedMotion.matches && !document.hidden; }
    function updateCounts() {
      canvas.dataset.clickParticles = String(bursts.length);
      canvas.dataset.trailParticles = String(trails.length);
      canvas.dataset.starParticles = String(stars.length);
      canvas.dataset.insectParticles = String(bursts.filter(particle => particle.insect).length + trails.filter(particle => particle.insect).length);
    }
    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context?.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    function clear() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      lastTime = null;
      accumulator = 0;
      bursts = [];
      trails = [];
      stars = [];
      context?.clearRect(0, 0, width, height);
      canvas.hidden = true;
      updateCounts();
    }
    function refreshAvailability() {
      for (const option of definitions) {
        controls.get(option.key).disabled = !(option.key === "seasonalEffect" ? seasonal.supported : context) || reducedMotion.matches || (option.key === "mouseTrail" && !finePointer.matches);
      }
      if (!context) note.textContent = "当前浏览器暂不支持粒子特效。";
      else if (reducedMotion.matches) note.textContent = "系统已开启减少动态效果，粒子暂不显示。";
      else if (!finePointer.matches) note.textContent = "选中文字后松开可触发金色星芒。触屏设备不显示鼠标轨迹。";
      else note.textContent = "点击散落金色虫光；开启轨迹后移动鼠标，开启星星后选中文字并松开。季节特效随春夏秋冬变化。";
      if (!allowed()) clear();
      if (!finePointer.matches) trails = [];
    }
    function start() {
      if (!allowed() || !hasParticles()) return;
      canvas.hidden = false;
      updateCounts();
      if (!frame) {
        lastTime = null;
        accumulator = 0;
        frame = requestAnimationFrame(animate);
      }
    }
    function update() {
      for (const particle of bursts) {
        particle.age++;
        if (particle.insect) {
          particle.vx += Math.sin(particle.age * .19 + particle.phase) * .045;
          particle.vy += Math.cos(particle.age * .17 + particle.phase) * .035;
        }
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += .08;
        particle.alpha -= particle.decay;
      }
      bursts = bursts.filter(particle => particle.alpha > 0);
      for (const particle of trails) {
        particle.life++;
        if (particle.insect) particle.vx += Math.sin(particle.life * .2 + particle.phase) * .025;
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += .02;
        particle.vx *= .98;
        particle.vy *= .98;
      }
      trails = trails.filter(particle => particle.life < particle.maxLife);
      for (const particle of stars) {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += .04;
        particle.rotation += particle.rotationSpeed;
        particle.life--;
        particle.opacity = Math.max(0, (particle.life / particle.maxLife) * .9);
        particle.size *= .985;
      }
      stars = stars.filter(particle => particle.life > 0);
    }
    function drawGoldMote(particle, opacity, size, age) {
      const shimmer = .72 + Math.sin(age * .55 + particle.phase) * .28;
      context.save();
      context.translate(particle.x, particle.y);
      context.rotate(Math.atan2(particle.vy, particle.vx) + Math.PI / 2);
      context.globalAlpha = Math.max(0, opacity) * shimmer;
      context.fillStyle = particle.color;
      context.shadowColor = "#eab94f";
      context.shadowBlur = particle.insect ? 7 : 4;
      if (particle.insect) {
        // Only a few tiny silhouettes suggest fluttering gold beetles.
        const spread = .45 + Math.abs(Math.sin(age * 1.35 + particle.phase)) * .55;
        context.globalAlpha *= .45;
        context.fillStyle = "#fff0bd";
        context.beginPath();
        context.ellipse(-size * .72, -size * .12, size * .9 * spread, size * .32, -.45, 0, Math.PI * 2);
        context.ellipse(size * .72, -size * .12, size * .9 * spread, size * .32, .45, 0, Math.PI * 2);
        context.fill();
        context.globalAlpha = Math.max(0, opacity) * shimmer;
        context.fillStyle = particle.color;
        context.beginPath();
        context.ellipse(0, 0, size * .58, size * .94, 0, 0, Math.PI * 2);
        context.fill();
        context.shadowBlur = 0;
        context.strokeStyle = "#93651f";
        context.lineWidth = .65;
        context.stroke();
        context.strokeStyle = "#fff3c4";
        context.beginPath();
        context.moveTo(0, -size * .65);
        context.lineTo(0, size * .65);
        context.stroke();
        context.fillStyle = "#ffe7a1";
        context.beginPath();
        context.arc(0, -size * .98, size * .3, 0, Math.PI * 2);
        context.fill();
      } else {
        context.beginPath();
        context.arc(0, 0, size * .58, 0, Math.PI * 2);
        context.fill();
        if (particle.glint) {
          context.globalAlpha *= .7;
          context.fillRect(-size * 1.05, -.35, size * 2.1, .7);
          context.fillRect(-.35, -size * 1.05, .7, size * 2.1);
        }
      }
      context.restore();
    }
    function draw() {
      context.clearRect(0, 0, width, height);
      for (const particle of trails) {
        const progress = particle.life / particle.maxLife;
        const alpha = progress < .3 ? progress / .3 : 1 - (progress - .3) / .7;
        drawGoldMote(particle, Math.max(0, alpha) * .8, particle.size * (1 - progress * .5), particle.life);
      }
      for (const particle of bursts) {
        drawGoldMote(particle, particle.alpha, particle.size, particle.age);
      }
      context.globalAlpha = 1;
      for (const particle of stars) {
        context.save();
        context.translate(particle.x, particle.y);
        context.rotate(particle.rotation);
        context.globalAlpha = particle.opacity;
        context.fillStyle = particle.color;
        context.shadowColor = "#e8b64e";
        context.shadowBlur = 5;
        context.beginPath();
        for (let i = 0; i < 4; i++) {
          const angle = i * Math.PI / 2;
          context.lineTo(Math.cos(angle) * particle.size, Math.sin(angle) * particle.size);
          context.lineTo(Math.cos(angle + Math.PI / 4) * particle.size * .3, Math.sin(angle + Math.PI / 4) * particle.size * .3);
        }
        context.closePath();
        context.fill();
        context.restore();
      }
    }
    function animate(time) {
      frame = 0;
      if (!allowed()) { clear(); return; }
      if (lastTime === null) lastTime = time;
      accumulator += Math.min(time - lastTime, STEP * 4);
      lastTime = time;
      // The source parameters are measured per 60 Hz frame. Fixed steps keep
      // their visual speed consistent on high-refresh displays.
      while (accumulator >= STEP) { update(); accumulator -= STEP; }
      draw();
      updateCounts();
      if (hasParticles()) frame = requestAnimationFrame(animate);
      else clear();
    }

    window.addEventListener("click", event => {
      if (!allowed() || !preferences.clickEffect || event.detail === 0) return;
      const count = 8 + Math.floor(Math.random() * 6);
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - .5) * .5;
        const speed = 2 + Math.random() * 4;
        bursts.push({ x: event.clientX, y: event.clientY, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          size: 2 + Math.random() * 3, color: clickColors[Math.floor(Math.random() * clickColors.length)],
          alpha: 1, decay: .015 + Math.random() * .015, age: 0, phase: Math.random() * Math.PI * 2,
          insect: i % 3 === 0, glint: i % 3 === 1 });
      }
      if (bursts.length > 400) bursts = bursts.slice(-400);
      start();
    }, { passive: true });
    window.addEventListener("mousemove", event => {
      if (!allowed() || !preferences.mouseTrail || !finePointer.matches) return;
      for (let i = 0; i < 2; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 1.5 + .5;
        trails.push({ x: event.clientX + (Math.random() - .5) * 8, y: event.clientY + (Math.random() - .5) * 8,
          vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 1, life: 0,
          maxLife: Math.random() * 30 + 20, size: Math.random() * 3 + 1.5,
          color: clickColors[Math.floor(Math.random() * clickColors.length)],
          phase: Math.random() * Math.PI * 2, insect: Math.random() < .25, glint: Math.random() < .35 });
      }
      if (trails.length > 200) trails = trails.slice(-150);
      start();
    }, { passive: true });
    function spawnStars(x, y) {
      const count = 10 + Math.floor(Math.random() * 12);
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.5 + Math.random() * 3;
        const life = 30 + Math.random() * 50;
        stars.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 2,
          size: 2.5 + Math.random() * 4.5, opacity: 1, rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - .5) * .15, color: starColors[Math.floor(Math.random() * starColors.length)], life, maxLife: life });
      }
      if (stars.length > 300) stars = stars.slice(-300);
    }
    function handleSelection() {
      if (!allowed() || !preferences.sparkleEffect) return;
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || !selection.rangeCount) return;
      const rectangle = selection.getRangeAt(0).getBoundingClientRect();
      if (!rectangle.width || !rectangle.height) return;
      const centerY = rectangle.top + rectangle.height / 2;
      spawnStars(rectangle.left + rectangle.width / 2, centerY);
      if (rectangle.width > 50) {
        spawnStars(rectangle.left + 5, centerY);
        spawnStars(rectangle.right - 5, centerY);
      }
      start();
    }
    function releaseSelection() {
      if (!allowed() || !preferences.sparkleEffect) return;
      clearTimeout(selectionTimer);
      selectionTimer = setTimeout(handleSelection, 0);
    }
    if ("PointerEvent" in window) window.addEventListener("pointerup", releaseSelection, { passive: true });
    else {
      window.addEventListener("mouseup", releaseSelection, { passive: true });
      window.addEventListener("touchend", releaseSelection, { passive: true });
    }
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pagehide", clear);
    document.addEventListener("visibilitychange", () => { if (document.hidden) clear(); });
    reducedMotion.addEventListener?.("change", refreshAvailability);
    finePointer.addEventListener?.("change", refreshAvailability);
    resize();
    refreshAvailability();
    updateCounts();
    seasonal.setEnabled(preferences.seasonalEffect);
  }

  function createSeasonalController(reducedMotion) {
    const canvas = document.createElement("canvas");
    canvas.id = "kira-seasonal-canvas";
    canvas.className = "kira-seasonal-canvas";
    canvas.setAttribute("aria-hidden", "true");
    canvas.dataset.running = "false";
    canvas.dataset.particles = "0";
    canvas.hidden = true;
    document.body.append(canvas);
    const context = canvas.getContext("2d");
    let enabled = false;
    let frame = 0;
    let width = 0;
    let height = 0;
    let particles = [];
    let lastDraw = null;
    let season = "";
    const palettes = {
      spring: ["#f9a8d4", "#f472b6", "#fbcfe8", "#ec4899", "#fce7f3"],
      autumn: ["#d97706", "#b45309", "#ea580c", "#ca8a04", "#a16207"]
    };
    function currentSeason() {
      const month = new Date().getMonth();
      if (month >= 2 && month <= 4) return "spring";
      if (month >= 5 && month <= 7) return "summer";
      if (month >= 8 && month <= 10) return "autumn";
      return "winter";
    }
    function allowed() { return enabled && Boolean(context) && !reducedMotion.matches && !document.hidden; }
    function stop() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      lastDraw = null;
      particles = [];
      context?.clearRect(0, 0, width, height);
      canvas.hidden = true;
      canvas.dataset.running = "false";
      canvas.dataset.particles = "0";
    }
    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context?.setTransform(ratio, 0, 0, ratio, 0, 0);
      particles = [];
    }
    function makeParticle(prefill) {
      const palette = palettes[season];
      const particle = {
        x: Math.random() * width,
        y: prefill || season === "summer" ? Math.random() * height : -20,
        vx: (Math.random() - .5) * .5,
        vy: .3 + Math.random() * .6,
        size: 2 + Math.random() * 4,
        opacity: .4 + Math.random() * .45,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - .5) * .035,
        phase: Math.random() * Math.PI * 2,
        swaySpeed: .005 + Math.random() * .01,
        color: palette ? palette[Math.floor(Math.random() * palette.length)] : "#fff"
      };
      if (season === "spring") { particle.size = 6 + Math.random() * 8; particle.vy = .5 + Math.random() * .8; }
      if (season === "autumn") { particle.size = 5 + Math.random() * 7; particle.vy = .5 + Math.random(); }
      if (season === "summer") {
        particle.size = 2 + Math.random() * 3;
        particle.vy = -(.3 + Math.random() * .5);
        particle.color = `hsl(${60 + Math.random() * 40} 100% 75%)`;
      }
      return particle;
    }
    function drawParticle(particle, time) {
      context.save();
      context.translate(particle.x, particle.y);
      context.rotate(particle.rotation);
      context.globalAlpha = particle.opacity;
      context.fillStyle = particle.color;
      context.beginPath();
      if (season === "spring") {
        context.ellipse(0, 0, particle.size / 2, particle.size / 4, 0, 0, Math.PI * 2);
      } else if (season === "autumn") {
        context.moveTo(0, -particle.size / 2);
        context.quadraticCurveTo(particle.size / 2, 0, 0, particle.size / 2);
        context.quadraticCurveTo(-particle.size / 2, 0, 0, -particle.size / 2);
      } else {
        if (season === "summer") {
          context.globalAlpha *= .35 + (.5 + Math.sin(time * .003 + particle.phase) * .5) * .65;
          context.shadowColor = particle.color;
          context.shadowBlur = particle.size * 4;
        }
        context.arc(0, 0, particle.size * (season === "summer" ? .65 : .8), 0, Math.PI * 2);
      }
      context.fill();
      context.restore();
    }
    function animate(time) {
      frame = 0;
      if (!allowed()) { stop(); return; }
      // A quiet 30 fps layer; movement still uses the original 60 Hz speeds.
      if (lastDraw !== null && time - lastDraw < 1000 / 30) { frame = requestAnimationFrame(animate); return; }
      const delta = lastDraw === null ? 1 : Math.min((time - lastDraw) / (1000 / 60), 4);
      lastDraw = time;
      context.clearRect(0, 0, width, height);
      for (const particle of particles) {
        particle.phase += particle.swaySpeed * delta;
        particle.x += (particle.vx + Math.sin(particle.phase) * .3) * delta;
        particle.y += particle.vy * delta;
        particle.rotation += particle.rotationSpeed * delta;
      }
      particles = particles.filter(particle => particle.x > -50 && particle.x < width + 50 && particle.y > -50 && particle.y < height + 50);
      const target = width < 768 ? 18 : 30;
      while (particles.length < target) particles.push(makeParticle(false));
      for (const particle of particles) drawParticle(particle, time);
      canvas.dataset.particles = String(particles.length);
      frame = requestAnimationFrame(animate);
    }
    function sync() {
      if (!allowed()) { stop(); return; }
      const nextSeason = currentSeason();
      if (nextSeason !== season) { season = nextSeason; particles = []; }
      canvas.dataset.season = season;
      if (!particles.length) {
        const target = width < 768 ? 18 : 30;
        particles = Array.from({ length: target }, () => makeParticle(true));
      }
      canvas.hidden = false;
      canvas.dataset.running = "true";
      canvas.dataset.particles = String(particles.length);
      if (!frame) { lastDraw = null; frame = requestAnimationFrame(animate); }
    }
    window.addEventListener("resize", () => { resize(); sync(); }, { passive: true });
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("pagehide", stop);
    window.addEventListener("pageshow", sync);
    reducedMotion.addEventListener?.("change", sync);
    resize();
    return { supported: Boolean(context), setEnabled(value) { enabled = Boolean(value); sync(); } };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initialize, { once: true });
  else initialize();
})();
