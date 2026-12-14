(() => {
  const canvas = document.getElementById("bridge");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha: false });
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let w = 0, h = 0, dpr = 1, t = 0;
  let mx = 0.5, my = 0.45, tx = 0.5, ty = 0.45;
  const packets = [];

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.width = Math.floor(innerWidth * dpr);
    h = canvas.height = Math.floor(innerHeight * dpr);
    canvas.style.width = innerWidth + "px";
    canvas.style.height = innerHeight + "px";
  }

  function spawn() {
    packets.push({
      p: Math.random() < 0.5 ? 0 : 1,
      dir: Math.random() < 0.5 ? 1 : -1,
      speed: 0.0016 + Math.random() * 0.0022,
      size: 1.6 + Math.random() * 2.4,
      kind: Math.random(),
      glow: 0.35 + Math.random() * 0.65
    });
  }

  for (let i = 0; i < 28; i++) spawn();

  addEventListener("resize", resize, { passive: true });
  addEventListener("pointermove", (e) => {
    tx = e.clientX / innerWidth;
    ty = e.clientY / innerHeight;
  }, { passive: true });

  function pathPoint(u, sway) {
    const left = w * 0.07 + sway;
    const right = w * 0.93 + sway;
    const x = left + (right - left) * u;
    const midY = h * 0.44 + sway * 0.12;
    // На телефоне высокий мост не помещается в экран — пригибаем его по ширине.
    const archHeight = Math.min(h * 0.26, w * 0.17);
    const arch = Math.sin(u * Math.PI) * archHeight;
    const y = midY - arch;
    return { x, y };
  }

  function drawPhone(x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    roundRect(-22, -44, 44, 88, 10);
    ctx.fillStyle = "#16161a";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = 1.4;
    ctx.stroke();
    roundRect(-18, -38, 36, 72, 6);
    ctx.fillStyle = "#0a84ff";
    ctx.globalAlpha = 0.35;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.beginPath();
    ctx.arc(0, 36, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawWindow(x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    roundRect(-54, -36, 108, 72, 8);
    ctx.fillStyle = "#141417";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.42)";
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.fillStyle = "#1c1c21";
    ctx.fillRect(-54, -36, 108, 14);
    const dots = ["#ff453a", "#ffd60a", "#30d158"];
    dots.forEach((c, i) => {
      ctx.beginPath();
      ctx.fillStyle = c;
      ctx.arc(-42 + i * 10, -29, 2.4, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = "rgba(10,132,255,0.55)";
    roundRect(-44, -12, 48, 8, 3);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    roundRect(-44, 4, 84, 6, 3);
    ctx.fill();
    roundRect(-44, 16, 62, 6, 3);
    ctx.fill();
    ctx.restore();
  }

  function roundRect(x, y, rw, rh, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + rw, y, x + rw, y + rh, r);
    ctx.arcTo(x + rw, y + rh, x, y + rh, r);
    ctx.arcTo(x, y + rh, x, y, r);
    ctx.arcTo(x, y, x + rw, y, r);
    ctx.closePath();
  }

  function draw() {
    t += reduce ? 0 : 1;
    mx += (tx - mx) * 0.04;
    my += (ty - my) * 0.04;
    const sway = (mx - 0.5) * w * 0.03;
    const lift = (my - 0.5) * h * 0.02;

    ctx.fillStyle = "#070709";
    ctx.fillRect(0, 0, w, h);

    const g = ctx.createRadialGradient(w * 0.5, h * 0.42, 20, w * 0.5, h * 0.5, h * 0.85);
    g.addColorStop(0, "rgba(18, 28, 48, 0.55)");
    g.addColorStop(0.45, "rgba(10, 12, 18, 0.2)");
    g.addColorStop(1, "#070709");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 70; i++) {
      const sx = ((i * 97) % 1000) / 1000 * w;
      const sy = ((i * 53) % 1000) / 1000 * h * 0.7;
      const a = 0.08 + ((i * 13) % 10) / 80;
      ctx.fillStyle = `rgba(255,255,255,${a})`;
      ctx.fillRect(sx, sy, dpr, dpr);
    }

    const a = pathPoint(0, sway);
    const b = pathPoint(1, sway);
    a.y += lift; b.y += lift;

    const deck = new Path2D();
    const steps = 80;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const p = pathPoint(u, sway);
      p.y += lift;
      const thick = (18 + Math.sin(u * Math.PI) * 34) * (w / 1400);
      if (i === 0) deck.moveTo(p.x, p.y - thick * 0.15);
      else deck.lineTo(p.x, p.y - thick * 0.15);
    }
    for (let i = steps; i >= 0; i--) {
      const u = i / steps;
      const p = pathPoint(u, sway);
      p.y += lift;
      const thick = (18 + Math.sin(u * Math.PI) * 34) * (w / 1400);
      deck.lineTo(p.x, p.y + thick);
    }
    deck.closePath();

    ctx.save();
    ctx.shadowColor = "rgba(230,240,255,0.55)";
    ctx.shadowBlur = 48;
    ctx.fillStyle = "rgba(236, 242, 255, 0.16)";
    ctx.fill(deck);
    ctx.restore();

    const glow = ctx.createLinearGradient(a.x, 0, b.x, 0);
    glow.addColorStop(0, "rgba(255,255,255,0.05)");
    glow.addColorStop(0.5, "rgba(255,255,255,0.55)");
    glow.addColorStop(1, "rgba(10,132,255,0.18)");
    ctx.fillStyle = glow;
    ctx.fill(deck);

    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const p = pathPoint(u, sway);
      p.y += lift - (10 + Math.sin(u * Math.PI) * 8) * (w / 1600);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 1.6 * dpr;
    ctx.stroke();

    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const p = pathPoint(u, sway);
      const thick = (18 + Math.sin(u * Math.PI) * 34) * (w / 1400);
      p.y += lift + thick;
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.strokeStyle = "rgba(210, 224, 255, 0.35)";
    ctx.lineWidth = 1.2 * dpr;
    ctx.stroke();

    for (let i = 1; i < 16; i++) {
      const u = i / 16;
      const p = pathPoint(u, sway);
      p.y += lift;
      const thick = (18 + Math.sin(u * Math.PI) * 34) * (w / 1400);
      ctx.strokeStyle = `rgba(255,255,255,${0.08 + Math.sin(u * Math.PI) * 0.12})`;
      ctx.lineWidth = dpr;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - thick * 0.1);
      ctx.lineTo(p.x, p.y + thick);
      ctx.stroke();
    }

    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const p = pathPoint(u, sway);
      const thick = (18 + Math.sin(u * Math.PI) * 34) * (w / 1400);
      const y = h - (h - (p.y + lift + thick)) * 0.22;
      if (i === 0) ctx.moveTo(p.x, y);
      else ctx.lineTo(p.x, y);
    }
    ctx.strokeStyle = "rgba(255,255,255,0.07)";
    ctx.lineWidth = 10;
    ctx.stroke();

    if (!reduce) {
      packets.forEach((pkt) => {
        pkt.p += pkt.speed * pkt.dir;
        if (pkt.p > 1 || pkt.p < 0) {
          pkt.p = pkt.dir > 0 ? 0 : 1;
          pkt.kind = Math.random();
        }
        const p = pathPoint(pkt.p, sway);
        p.y += lift + Math.sin(pkt.p * Math.PI) * -2;
        const pulse = 0.45 + Math.sin(t * 0.08 + pkt.p * 12) * 0.25;
        ctx.beginPath();
        ctx.fillStyle = pkt.kind > 0.66
          ? `rgba(10,132,255,${0.7 * pkt.glow})`
          : `rgba(255,255,255,${0.85 * pkt.glow})`;
        ctx.shadowColor = pkt.kind > 0.66 ? "#0a84ff" : "#ffffff";
        ctx.shadowBlur = 16;
        ctx.arc(p.x, p.y, pkt.size * dpr * pulse * 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });
    }

    const s = Math.max(0.62, Math.min(1.15, w / 1500)) * dpr;
    drawPhone(a.x, a.y - 10 * dpr, s);
    drawWindow(b.x, b.y - 8 * dpr, s);

    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.font = `${11 * dpr}px Segoe UI`;
    ctx.textAlign = "center";
    ctx.fillText("iPhone", a.x, a.y + 58 * s);
    ctx.fillText("Windows", b.x, b.y + 58 * s);

    requestAnimationFrame(draw);
  }

  resize();
  draw();
})();
