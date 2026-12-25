/* Animated knowledge-graph background for the hero section. */
(function () {
  var canvas = document.getElementById('graph');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 0, H = 0, dpr = 1, nodes = [], pulses = [], visible = true, raf = null;
  var mouse = { x: -9999, y: -9999 };
  var LINK = 150;

  function colors() {
    var cs = getComputedStyle(document.documentElement);
    return { node: cs.getPropertyValue('--graph-node').trim() || '94,225,255',
             edge: cs.getPropertyValue('--graph-edge').trim() || '167,139,250' };
  }
  var C = colors();
  window.addEventListener('themechange', function () { C = colors(); if (reduce) draw(); });

  function resize() {
    var r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.max(28, Math.min(95, Math.round(W * H / 15000)));
    nodes = [];
    for (var i = 0; i < n; i++) {
      nodes.push({ x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,
        r: Math.random() * 2 + 1.2, hub: Math.random() < .12 });
    }
    if (reduce) draw();
  }

  function step() {
    for (var i = 0; i < nodes.length; i++) {
      var p = nodes[i];
      var dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < 140 * 140 && d2 > 1) { var f = (1 - Math.sqrt(d2) / 140) * .6; p.vx += dx / Math.sqrt(d2) * f * .08; p.vy += dy / Math.sqrt(d2) * f * .08; }
      p.vx *= .995; p.vy *= .995;
      var sp = Math.hypot(p.vx, p.vy); if (sp < .08) { p.vx *= 1.02; p.vy *= 1.02; }
      p.x += p.vx; p.y += p.vy;
      if (p.x < -20) p.x = W + 20; else if (p.x > W + 20) p.x = -20;
      if (p.y < -20) p.y = H + 20; else if (p.y > H + 20) p.y = -20;
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    var i, j, a, b, d, al;
    for (i = 0; i < nodes.length; i++) {
      a = nodes[i];
      for (j = i + 1; j < nodes.length; j++) {
        b = nodes[j]; d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK) {
          al = (1 - d / LINK) * .38;
          ctx.strokeStyle = 'rgba(' + C.edge + ',' + al + ')'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    for (i = 0; i < nodes.length; i++) {
      a = nodes[i];
      if (a.hub) { ctx.fillStyle = 'rgba(' + C.node + ',.14)'; ctx.beginPath(); ctx.arc(a.x, a.y, a.r * 4.5, 0, 6.283); ctx.fill(); }
      ctx.fillStyle = 'rgba(' + C.node + ',' + (a.hub ? .95 : .65) + ')';
      ctx.beginPath(); ctx.arc(a.x, a.y, a.hub ? a.r * 1.5 : a.r, 0, 6.283); ctx.fill();
    }
    for (i = pulses.length - 1; i >= 0; i--) {
      var p = pulses[i]; p.t += .02;
      if (p.t >= 1) { pulses.splice(i, 1); continue; }
      var x = p.a.x + (p.b.x - p.a.x) * p.t, y = p.a.y + (p.b.y - p.a.y) * p.t;
      var g = ctx.createRadialGradient(x, y, 0, x, y, 12);
      g.addColorStop(0, 'rgba(' + C.node + ',.95)'); g.addColorStop(1, 'rgba(' + C.node + ',0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 12, 0, 6.283); ctx.fill();
    }
  }

  function spawnPulse() {
    if (pulses.length > 6 || !nodes.length) return;
    var a = nodes[Math.floor(Math.random() * nodes.length)], best = null, bd = LINK;
    for (var i = 0; i < nodes.length; i++) { var b = nodes[i]; if (b === a) continue; var d = Math.hypot(a.x - b.x, a.y - b.y); if (d < bd && Math.random() < .5) { bd = d; best = b; } }
    if (best) pulses.push({ a: a, b: best, t: 0 });
  }

  var tick = 0;
  function loop() {
    if (visible) { step(); draw(); if (++tick % 28 === 0) spawnPulse(); }
    raf = requestAnimationFrame(loop);
  }

  window.addEventListener('resize', resize);
  var hero = canvas.parentElement;
  hero.addEventListener('mousemove', function (e) { var r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  hero.addEventListener('mouseleave', function () { mouse.x = mouse.y = -9999; });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(hero);
  resize();
  if (!reduce) loop();
})();
