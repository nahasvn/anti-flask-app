/**
 * Temporal Citadel — Loki Climax Walking Scene Renderer
 * Renders Loki walking forward toward the radiant Yggdrasil Temporal Nexus
 * amidst glowing emerald & gold timeline filaments, volumetric rays, and embers.
 * Also supports seamless playback when an MP4/WebM background video is active.
 */
(function () {
  const canvas = document.getElementById("loki-climax-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const videoEl = document.getElementById("climax-video");
  const toggleMotionBtn = document.getElementById("toggle-motion-btn");
  const cinemaModeBtn = document.getElementById("cinema-mode-btn");
  const videoInput = document.getElementById("custom-video-input");
  const sceneModeLabel = document.getElementById("scene-mode-label");

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let isPaused = prefersReducedMotion;
  let hasCustomVideo = Boolean(videoEl && videoEl.classList.contains("is-active"));
  let width = 0;
  let height = 0;
  let dpr = 1;
  let time = 0;
  let lastTimestamp = performance.now();

  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };

  // Pre-generate cosmic embers & Yggdrasil timeline filaments
  const embers = Array.from({ length: 84 }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    size: 1 + Math.random() * 2.6,
    speedY: 0.015 + Math.random() * 0.045,
    drift: (Math.random() - 0.5) * 0.018,
    alpha: 0.35 + Math.random() * 0.65,
    gold: i % 3 === 0,
    phase: Math.random() * Math.PI * 2,
  }));

  const strands = Array.from({ length: 26 }, (_, i) => {
    const side = i % 2 === 0 ? 1 : -1;
    const spread = 0.08 + (i / 26) * 0.92;
    return {
      side,
      spread,
      amp: 16 + Math.random() * 44,
      freq: 0.8 + Math.random() * 1.4,
      speed: 0.55 + Math.random() * 0.75,
      phase: Math.random() * Math.PI * 2,
      gold: i % 4 === 0,
      width: 0.9 + Math.random() * 1.9,
      alpha: 0.16 + Math.random() * 0.38,
    };
  });

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", (e) => {
    pointer.targetX = (e.clientX / Math.max(width, 1) - 0.5) * 2;
    pointer.targetY = (e.clientY / Math.max(height, 1) - 0.5) * 2;
  });

  if (toggleMotionBtn) {
    toggleMotionBtn.textContent = isPaused ? "Play Motion" : "Pause Motion";
    toggleMotionBtn.addEventListener("click", () => {
      isPaused = !isPaused;
      toggleMotionBtn.textContent = isPaused ? "Play Motion" : "Pause Motion";
      if (videoEl && hasCustomVideo) {
        if (isPaused) videoEl.pause();
        else videoEl.play().catch(() => {});
      }
    });
  }

  if (cinemaModeBtn) {
    cinemaModeBtn.addEventListener("click", () => {
      const active = document.body.classList.toggle("cinema-mode");
      cinemaModeBtn.textContent = active ? "Show UI" : "Cinema View";
    });
  }

  if (videoInput && videoEl) {
    videoInput.addEventListener("change", (event) => {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      const objectUrl = URL.createObjectURL(file);
      videoEl.src = objectUrl;
      videoEl.classList.add("is-active");
      hasCustomVideo = true;
      videoEl.play().catch(() => {});
      if (sceneModeLabel) {
        sceneModeLabel.textContent = "Video Loop";
      }
    });
  }

  function getFocalCenter() {
    const wide = width >= 900;
    const baseX = wide ? width * 0.66 : width * 0.52;
    const baseY = height * 0.45;
    return {
      x: baseX + pointer.x * 16,
      y: baseY + pointer.y * 8,
    };
  }

  function drawCosmicSky(fx, fy) {
    // Deep temporal void
    const bg = ctx.createRadialGradient(fx, fy, 10, fx, fy, Math.max(width, height) * 0.9);
    bg.addColorStop(0, "rgba(28, 86, 62, 0.58)");
    bg.addColorStop(0.26, "rgba(10, 42, 30, 0.52)");
    bg.addColorStop(0.62, "rgba(4, 14, 11, 0.72)");
    bg.addColorStop(1, "rgba(2, 5, 4, 0.92)");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Radiant golden-emerald Temporal Throne core at the horizon
    const corePulse = 0.88 + Math.sin(time * 1.4) * 0.12;
    const core = ctx.createRadialGradient(fx, fy, 2, fx, fy, Math.min(width, height) * 0.34 * corePulse);
    core.addColorStop(0, "rgba(255, 245, 195, 0.85)");
    core.addColorStop(0.16, "rgba(245, 208, 97, 0.42)");
    core.addColorStop(0.45, "rgba(16, 185, 129, 0.22)");
    core.addColorStop(1, "rgba(16, 185, 129, 0)");
    ctx.fillStyle = core;
    ctx.fillRect(0, 0, width, height);

    // Volumetric light rays radiating from the nexus
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < 6; i++) {
      const angle = -Math.PI / 2 + (i - 2.5) * 0.28 + Math.sin(time * 0.35 + i) * 0.04;
      const len = Math.max(width, height) * 0.9;
      const spread = 0.09;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + Math.cos(angle - spread) * len, fy + Math.sin(angle - spread) * len);
      ctx.lineTo(fx + Math.cos(angle + spread) * len, fy + Math.sin(angle + spread) * len);
      ctx.closePath();
      const rayGrad = ctx.createLinearGradient(fx, fy, fx + Math.cos(angle) * len, fy + Math.sin(angle) * len);
      rayGrad.addColorStop(0, i % 2 === 0 ? "rgba(245, 208, 97, 0.14)" : "rgba(52, 211, 153, 0.13)");
      rayGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = rayGrad;
      ctx.fill();
    }
    ctx.restore();
  }

  function drawYggdrasilTimelines(fx, fy) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";

    strands.forEach((s, idx) => {
      const topX = fx + s.side * width * 0.42 * s.spread + Math.sin(time * s.speed + s.phase) * s.amp;
      const topY = -25;
      const rootX = fx + s.side * (10 + idx * 1.4);
      const rootY = fy + 26;

      const cp1x = fx + s.side * 34 + Math.cos(time * 0.8 + s.phase) * 24;
      const cp1y = fy * 0.65;
      const cp2x = fx + s.side * width * 0.26 * s.spread + Math.sin(time * s.speed + s.phase) * s.amp * 0.7;
      const cp2y = fy * 0.22;

      ctx.beginPath();
      ctx.moveTo(rootX, rootY);
      ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, topX, topY);
      ctx.lineWidth = s.width;
      ctx.strokeStyle = s.gold
        ? `rgba(245, 208, 97, ${s.alpha})`
        : `rgba(52, 211, 153, ${s.alpha})`;
      ctx.shadowBlur = 14;
      ctx.shadowColor = s.gold ? "rgba(245, 208, 97, 0.55)" : "rgba(16, 185, 129, 0.6)";
      ctx.stroke();
    });

    ctx.restore();
  }

  function drawTemporalWalkway(fx, fy) {
    const bottomY = height + 10;
    const topHalfW = Math.max(16, width * 0.016);
    const botHalfW = Math.max(170, width * 0.21);

    // Bridge dark obsidian surface
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(fx - topHalfW, fy + 16);
    ctx.lineTo(fx + topHalfW, fy + 16);
    ctx.lineTo(fx + botHalfW, bottomY);
    ctx.lineTo(fx - botHalfW, bottomY);
    ctx.closePath();

    const bridgeGrad = ctx.createLinearGradient(fx, fy, fx, bottomY);
    bridgeGrad.addColorStop(0, "rgba(245, 208, 97, 0.35)");
    bridgeGrad.addColorStop(0.2, "rgba(14, 48, 34, 0.82)");
    bridgeGrad.addColorStop(0.75, "rgba(5, 16, 12, 0.94)");
    bridgeGrad.addColorStop(1, "rgba(2, 6, 5, 0.98)");
    ctx.fillStyle = bridgeGrad;
    ctx.fill();

    // Glowing golden-emerald walkway edge rails
    ctx.strokeStyle = "rgba(245, 208, 97, 0.45)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(fx - topHalfW, fy + 16);
    ctx.lineTo(fx - botHalfW, bottomY);
    ctx.moveTo(fx + topHalfW, fy + 16);
    ctx.lineTo(fx + botHalfW, bottomY);
    ctx.stroke();

    // Scrolling perspective floor seams to convey forward walking stride
    const numSlabs = 14;
    const walkProgress = (time * 0.42) % 1;
    for (let i = 0; i < numSlabs; i++) {
      const tRaw = (i + (1 - walkProgress)) / numSlabs;
      const t = Math.pow(tRaw, 2.2);
      const y = fy + 16 + t * (bottomY - (fy + 16));
      const halfW = topHalfW + t * (botHalfW - topHalfW);

      ctx.beginPath();
      ctx.moveTo(fx - halfW, y);
      ctx.lineTo(fx + halfW, y);
      ctx.strokeStyle = `rgba(52, 211, 153, ${0.08 + t * 0.25})`;
      ctx.lineWidth = 1 + t * 1.4;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawWalkingLoki(fx, fy) {
    // Position Loki walking forward up the bridge toward (fx, fy)
    const walkCycle = time * 2.15;
    const stride = Math.sin(walkCycle);
    const bob = Math.abs(Math.cos(walkCycle)) * 4.5;
    const sway = stride * 2.6;

    const scale = Math.min(height / 760, width / 1150, 1.15);
    const s = Math.max(0.68, scale);

    const lokiX = fx + sway;
    const lokiBaseY = fy + Math.min(height * 0.36, 265 * s) - bob;

    ctx.save();
    ctx.translate(lokiX, lokiBaseY);
    ctx.scale(s, s);

    // Ground footstep temporal ripple
    const ripple = (walkCycle / Math.PI) % 1;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 6, 36 + ripple * 54, 7 + ripple * 10, 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(52, 211, 153, ${(1 - ripple) * 0.42})`;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    // Soft emerald & gold rim halo behind Loki
    const aura = ctx.createRadialGradient(0, -110, 8, 0, -105, 130);
    aura.addColorStop(0, "rgba(52, 211, 153, 0.34)");
    aura.addColorStop(0.45, "rgba(212, 175, 55, 0.14)");
    aura.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -105, 130, 0, Math.PI * 2);
    ctx.fill();

    // Boots / walking legs (alternating stride depth)
    const leftLegY = stride > 0 ? -stride * 9 : 0;
    const rightLegY = stride < 0 ? stride * 9 : 0;
    const leftLegX = -11 - stride * 4;
    const rightLegX = 11 + stride * 4;

    ctx.fillStyle = "#050a08";
    // Left leg
    ctx.beginPath();
    ctx.moveTo(leftLegX - 6, -65);
    ctx.lineTo(leftLegX + 6, -65);
    ctx.lineTo(leftLegX + 5, leftLegY);
    ctx.lineTo(leftLegX - 7, leftLegY);
    ctx.closePath();
    ctx.fill();

    // Right leg
    ctx.beginPath();
    ctx.moveTo(rightLegX - 6, -65);
    ctx.lineTo(rightLegX + 6, -65);
    ctx.lineTo(rightLegX + 7, rightLegY);
    ctx.lineTo(rightLegX - 5, rightLegY);
    ctx.closePath();
    ctx.fill();

    // Flowing Asgardian emerald-obsidian cape in mid-stride motion
    const wave1 = Math.sin(walkCycle - 0.6) * 10;
    const wave2 = Math.cos(walkCycle * 1.3) * 14;
    const capeGrad = ctx.createLinearGradient(0, -155, 0, 12);
    capeGrad.addColorStop(0, "#0b3b29");
    capeGrad.addColorStop(0.55, "#062318");
    capeGrad.addColorStop(1, "#03100b");

    ctx.beginPath();
    ctx.moveTo(-25, -152);
    ctx.quadraticCurveTo(-36 + wave1 * 0.4, -78, -46 + wave2 * 0.6, -4);
    ctx.quadraticCurveTo(-18 + wave1 * 0.5, 10, 0 + wave2 * 0.3, 4);
    ctx.quadraticCurveTo(22 + wave1 * 0.5, 12, 46 - wave2 * 0.5, -2);
    ctx.quadraticCurveTo(36 - wave1 * 0.4, -78, 25, -152);
    ctx.closePath();
    ctx.fillStyle = capeGrad;
    ctx.fill();

    // Golden & emerald rim lighting along the cape edges
    ctx.strokeStyle = "rgba(245, 208, 97, 0.55)";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Subtle green-gold Asgardian coat folds
    ctx.beginPath();
    ctx.moveTo(-10, -145);
    ctx.quadraticCurveTo(-14 + wave1 * 0.3, -65, -20 + wave2 * 0.3, -6);
    ctx.moveTo(10, -145);
    ctx.quadraticCurveTo(14 - wave1 * 0.3, -65, 18 - wave2 * 0.3, -6);
    ctx.strokeStyle = "rgba(52, 211, 153, 0.28)";
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Torso & shoulders (subtle counter-rotation)
    const shoulderTilt = stride * 1.8;
    ctx.beginPath();
    ctx.moveTo(-28, -152 + shoulderTilt);
    ctx.quadraticCurveTo(0, -162, 28, -152 - shoulderTilt);
    ctx.lineTo(18, -96);
    ctx.lineTo(-18, -96);
    ctx.closePath();
    ctx.fillStyle = "#08291d";
    ctx.fill();
    ctx.strokeStyle = "rgba(212, 175, 55, 0.6)";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Outstretched arms holding glowing temporal strands
    const leftHandX = -46 + Math.sin(walkCycle + 0.5) * 4;
    const leftHandY = -104 + stride * 3;
    const rightHandX = 46 - Math.sin(walkCycle + 0.5) * 4;
    const rightHandY = -104 - stride * 3;

    ctx.strokeStyle = "#082319";
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-24, -148 + shoulderTilt);
    ctx.lineTo(leftHandX, leftHandY);
    ctx.moveTo(24, -148 - shoulderTilt);
    ctx.lineTo(rightHandX, rightHandY);
    ctx.stroke();

    // Glowing emerald magic in hands feeding timelines upward to Yggdrasil
    [
      [leftHandX, leftHandY, -1],
      [rightHandX, rightHandY, 1],
    ].forEach(([hx, hy, dir]) => {
      const handGlow = ctx.createRadialGradient(hx, hy, 1, hx, hy, 18);
      handGlow.addColorStop(0, "rgba(210, 255, 232, 0.95)");
      handGlow.addColorStop(0.4, "rgba(16, 185, 129, 0.55)");
      handGlow.addColorStop(1, "rgba(16, 185, 129, 0)");
      ctx.fillStyle = handGlow;
      ctx.beginPath();
      ctx.arc(hx, hy, 18, 0, Math.PI * 2);
      ctx.fill();

      // Glowing timeline strand rising from hand into the cosmic tree
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.bezierCurveTo(
        hx + dir * 24,
        hy - 75,
        dir * 38,
        -240,
        dir * 20,
        -380
      );
      ctx.strokeStyle = "rgba(52, 211, 153, 0.62)";
      ctx.lineWidth = 1.8;
      ctx.shadowBlur = 12;
      ctx.shadowColor = "rgba(52, 211, 153, 0.9)";
      ctx.stroke();
      ctx.restore();
    });

    // Head, neck & swept-back hair silhouette
    ctx.fillStyle = "#060b09";
    ctx.fillRect(-4.5, -166, 9, 12);
    ctx.beginPath();
    ctx.ellipse(0, -176, 10.5, 13.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle golden Asgardian shoulder clasps
    ctx.fillStyle = "#d4af37";
    ctx.beginPath();
    ctx.arc(-20, -150 + shoulderTilt, 3.2, 0, Math.PI * 2);
    ctx.arc(20, -150 - shoulderTilt, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Iconic Sweeping Curved Golden Asgardian Horns (God of Stories crown)
    ctx.save();
    ctx.strokeStyle = "#f5d061";
    ctx.fillStyle = "#d4af37";
    ctx.shadowBlur = 12;
    ctx.shadowColor = "rgba(245, 208, 97, 0.72)";

    [-1, 1].forEach((dir) => {
      ctx.beginPath();
      ctx.moveTo(dir * 5.5, -184);
      ctx.bezierCurveTo(dir * 16, -196, dir * 27, -214, dir * 18, -236);
      ctx.bezierCurveTo(dir * 20, -217, dir * 11, -198, dir * 2.5, -186);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 0.9;
      ctx.stroke();
    });

    // Golden crown band across brow
    ctx.beginPath();
    ctx.moveTo(-9, -183);
    ctx.quadraticCurveTo(0, -187, 9, -183);
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  function drawEmbers(dt) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    embers.forEach((e) => {
      if (!isPaused) {
        e.y -= e.speedY * dt;
        e.x += (e.drift + Math.sin(time + e.phase) * 0.008) * dt;
        if (e.y < -0.04) {
          e.y = 1.04;
          e.x = Math.random();
        }
        if (e.x < -0.04) e.x = 1.04;
        if (e.x > 1.04) e.x = -0.04;
      }

      const px = e.x * width + pointer.x * (e.size * 5);
      const py = e.y * height + pointer.y * (e.size * 3);
      const flicker = 0.6 + 0.4 * Math.sin(time * 3.1 + e.phase);
      const alpha = e.alpha * flicker;

      ctx.beginPath();
      ctx.arc(px, py, e.size, 0, Math.PI * 2);
      ctx.fillStyle = e.gold
        ? `rgba(245, 208, 97, ${alpha})`
        : `rgba(52, 211, 153, ${alpha})`;
      ctx.shadowBlur = 8;
      ctx.shadowColor = e.gold ? "rgba(245, 208, 97, 0.8)" : "rgba(16, 185, 129, 0.8)";
      ctx.fill();
    });
    ctx.restore();
  }

  function render(now) {
    const dt = Math.min((now - lastTimestamp) / 1000, 0.05);
    lastTimestamp = now;

    if (!isPaused) {
      time += dt;
    }

    pointer.x += (pointer.targetX - pointer.x) * 0.06;
    pointer.y += (pointer.targetY - pointer.y) * 0.06;

    ctx.clearRect(0, 0, width, height);

    if (!hasCustomVideo) {
      const { x: fx, y: fy } = getFocalCenter();
      drawCosmicSky(fx, fy);
      drawYggdrasilTimelines(fx, fy);
      drawTemporalWalkway(fx, fy);
      drawWalkingLoki(fx, fy);
    }

    // Subtle floating temporal embers appear over both living canvas & video
    drawEmbers(dt);

    requestAnimationFrame(render);
  }

  resize();
  requestAnimationFrame(render);
})();
