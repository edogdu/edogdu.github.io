/* Site renderer. All content lives in /data/*.json, so edit those files, not this one. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmtNum(n) { return n.toLocaleString('en-US'); }
  function money(n) { return n >= 1e6 ? '$' + (n / 1e6).toFixed(n % 1e6 === 0 ? 0 : 2).replace(/0$/, '') + 'M' : '$' + fmtNum(n); }
  function initials(name) { var p = name.replace(/\(.*?\)/g, '').trim().split(/\s+/); return (p[0][0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase(); }

  var ICONS = {
    graph: '<svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="7" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M8.3 7l7.4 .2M7.3 8.2l3.6 7.8M16.8 9.2l-3.6 6.8"/></svg>',
    shield: '<svg viewBox="0 0 24 24"><path d="M12 3l7 3v5.5c0 4.5-3 8-7 9.5-4-1.5-7-5-7-9.5V6z"/><path d="m9 12 2.2 2.2L15.5 10"/></svg>',
    brain: '<svg viewBox="0 0 24 24"><path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V5a2 2 0 0 0-3-1z"/><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1"/><path d="M9 9h1M14 9h1M9 14h1M14 14h1"/></svg>',
    data: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/></svg>',
    cite: '<svg viewBox="0 0 24 24"><path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/></svg>',
    h: '<svg viewBox="0 0 24 24"><path d="M6 4v16M18 4v16M6 12h12"/></svg>',
    doc: '<svg viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
    money: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M14.5 9.2c-.5-.8-1.4-1.2-2.5-1.2-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1.1 0-2-.4-2.5-1.2M12 6.5V8m0 8v1.5"/></svg>',
    cap: '<svg viewBox="0 0 24 24"><path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.2 2.7 2.5 6 2.5s6-1.3 6-2.5v-4.5M22 9v6"/></svg>',
    trophy: '<svg viewBox="0 0 24 24"><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a3 3 0 0 0 4 3M16 6h4v1a3 3 0 0 1-4 3M12 13v4M8 20h8M10 17h4"/></svg>',
    mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    phone: '<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M12 21s7-5.6 7-11a7 7 0 0 0-14 0c0 5.4 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    scholar: '<svg viewBox="0 0 24 24"><path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.2 2.7 2.5 6 2.5s6-1.3 6-2.5v-4.5"/></svg>',
    github: '<svg viewBox="0 0 24 24"><path d="M9 19c-4 1.3-4-2-6-2.5M15 21v-3.2c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.7 11.7 0 0 0-6.2 0C6.6 2.1 5.6 2.4 5.6 2.4a4.3 4.3 0 0 0-.1 3.2A4.6 4.6 0 0 0 4.2 8.8c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></svg>',
    link: '<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1"/></svg>',
    sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24"><path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/></svg>'
  };

  function get(n) { return fetch('data/' + n + '.json').then(function (r) { if (!r.ok) throw new Error(n); return r.json(); }); }

  /* ---------- theme ---------- */
  function initTheme() {
    var root = document.documentElement, btn = $('#themeBtn');
    function paint() { btn.innerHTML = root.getAttribute('data-theme') === 'dark' ? ICONS.sun : ICONS.moon; }
    paint();
    btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      var m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = next === 'dark' ? '#070b1a' : '#f7f8fc';
      paint(); window.dispatchEvent(new Event('themechange'));
    });
  }

  /* ---------- nav ---------- */
  function initNav() {
    var nav = $('#nav'), burger = $('#burger'), links = $('#navLinks');
    function onScroll() { nav.classList.toggle('scrolled', window.scrollY > 24); }
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
    burger.addEventListener('click', function () {
      var open = links.classList.toggle('open'); burger.setAttribute('aria-expanded', open);
    });
    $$('a', links).forEach(function (a) { a.addEventListener('click', function () { links.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }); });
    var map = {}; $$('a', links).forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { $$('a', links).forEach(function (a) { a.classList.remove('active'); }); var a = map[e.target.id]; if (a) a.classList.add('active'); } });
      }, { rootMargin: '-45% 0px -50% 0px' });
      Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
    }
  }

  /* ---------- reveal + count-up ---------- */
  function initReveal() {
    var els = $$('.reveal');
    if (!('IntersectionObserver' in window) || reduce) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (e, i) { e.style.transitionDelay = (e.dataset.delay || 0) + 'ms'; io.observe(e); });
  }
  function countUp(el) {
    var target = +el.dataset.target, suffix = el.dataset.suffix || '', prefix = el.dataset.prefix || '', dec = +el.dataset.dec || 0;
    function fmt(v) { return prefix + (dec ? v.toFixed(dec) : fmtNum(Math.round(v))) + suffix; }
    if (reduce) { el.textContent = fmt(target); return; }
    var t0 = null, dur = 1700;
    function f(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 4); el.textContent = fmt(target * e); if (p < 1) requestAnimationFrame(f); }
    requestAnimationFrame(f);
  }
  function tilt() {
    $$('.card').forEach(function (c) {
      c.addEventListener('mousemove', function (e) { var r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
    });
  }

  /* ---------- hero + stats ---------- */
  function renderHero(P, pubs, grants, students) {
    $('#heroName').innerHTML = esc(P.name) + '<span class="deg">' + esc(P.degree) + '</span>';
    $('#heroRole').textContent = P.title + ', ' + P.affiliation;
    $('#heroTag').textContent = P.tagline;
    $('#ctaScholar').href = P.links.scholar; $('#ctaCv').href = P.links.cv;
    $('#chipH').textContent = P.metrics.hIndex;
    var bestPapers = P.awards.filter(function (a) { return a.title === 'Best Paper Award'; }).length;
    $('#chipAwards').textContent = bestPapers;
    $('#footLeft').textContent = '© ' + new Date().getFullYear() + ' ' + P.name + ' · ' + P.affiliation;

    var words = P.rotating, wi = 0, ci = 0, del = false, el = $('#rotator');
    if (reduce) { el.textContent = words.join(' · '); el.style.animation = 'none'; el.style.border = '0'; }
    else (function type() {
      var w = words[wi]; el.textContent = w.slice(0, ci);
      if (!del && ci === w.length) { del = true; return setTimeout(type, 1700); }
      if (del && ci === 0) { del = false; wi = (wi + 1) % words.length; return setTimeout(type, 350); }
      ci += del ? -1 : 1; setTimeout(type, del ? 35 : 70);
    })();

    var published = pubs.filter(function (p) { return p.status !== 'Submitted' && p.type !== 'report'; }).length;
    var awarded = grants.filter(function (g) { return g.status === 'awarded' && g.cur === 'USD' && g.start >= 2021 && !g.consortium; }).reduce(function (s, g) { return s + (g.amount || 0); }, 0);
    var items = [
      { icon: 'h', n: P.metrics.hIndex, label: 'h-index (Google Scholar)' },
      { icon: 'cite', n: P.metrics.citations, suffix: '+', label: 'citations' },
      { icon: 'doc', n: published, label: 'publications: journals, conferences, books' },
      { icon: 'money', n: awarded / 1e6, dec: 1, prefix: '$', suffix: 'M', label: 'in awarded grants since 2021' },
      { icon: 'cap', n: students.length, label: 'theses and dissertations advised' },
      { icon: 'trophy', n: bestPapers, label: 'best paper awards, 2024–2026' }
    ];
    $('#statsGrid').innerHTML = items.map(function (it, i) {
      return '<div class="stat reveal" style="transition-delay:' + i * 70 + 'ms"><div class="stat__icon">' + ICONS[it.icon] + '</div>' +
        '<div class="stat__num" data-target="' + it.n + '"' + (it.suffix ? ' data-suffix="' + it.suffix + '"' : '') + (it.prefix ? ' data-prefix="' + it.prefix + '"' : '') + (it.dec ? ' data-dec="' + it.dec + '"' : '') + '>0</div>' +
        '<div class="stat__label">' + esc(it.label) + '</div></div>';
    }).join('');
    $('#statsNote').textContent = 'Citation metrics from ' + P.metrics.source + ', as of ' + P.metrics.asOf + '.';
    var seen = false, grid = $('#statsGrid');
    function go() { if (seen) return; seen = true; $$('.stat__num', grid).forEach(countUp); }
    if ('IntersectionObserver' in window) { new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { go(); o.disconnect(); } }, { threshold: .3 }).observe(grid); } else go();
  }

  /* ---------- about / research ---------- */
  function renderAbout(P) {
    $('#bio').innerHTML = P.bio.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
    $('#edu').innerHTML = P.education.map(function (e) { return '<div><b>' + esc(e.degree) + '</b><span>' + esc(e.school) + '</span></div>'; }).join('');
    $('#awardList').innerHTML = P.awards.slice(0, 6).map(function (a) {
      return '<li><span class="yr">' + esc(a.year) + '</span><span class="t">' + esc(a.title) + '</span><span class="w">' + esc(a.what) + ' · ' + esc(a.where) + '</span></li>';
    }).join('');
    $('#interests').innerHTML = P.interests.map(function (i, k) {
      return '<article class="card reveal" style="transition-delay:' + k * 80 + 'ms"><div class="card__icon">' + ICONS[i.icon] + '</div><h3>' + esc(i.title) + '</h3><p>' + esc(i.text) + '</p></article>';
    }).join('');
    var steps = [['Ingest', 'Threat reports', 'CTI documents, CVEs, advisories'], ['Extract', 'LLM triple extraction', 'Entities and relations, validated and repaired'], ['Align', 'Knowledge graph', 'Canonicalized, mapped to MITRE ATT&CK'], ['Reason', 'Querying and prediction', 'Text-to-Cypher, RAG, link prediction'], ['Act', 'Explainable detection', 'Hygiene assessment and remediation']];
    $('#pipeline').innerHTML = steps.map(function (s) { return '<div class="pipe"><small>' + s[0] + '</small><b>' + s[1] + '</b><span>' + s[2] + '</span></div>'; }).join('');
  }

  /* ---------- publications ---------- */
  function renderPubs(pubs) {
    var state = { q: '', type: 'all', year: null, award: false, shown: 12 };
    var TYPES = [['all', 'All'], ['journal', 'Journal'], ['conference', 'Conference'], ['book', 'Books & chapters']];
    function typeOf(p) { return p.type === 'chapter' ? 'book' : p.type === 'report' ? 'conference' : p.type; }
    var live = pubs;
    var pubCount = pubs.filter(function (p) { return p.status !== 'Submitted' && p.type !== 'report'; }).length;
    var extra = pubs.length - pubCount;
    $('#pubLede').textContent = pubCount + ' papers, books, and chapters since 1991, plus ' + extra + ' submitted manuscripts and technical reports listed below. The complete live list is on Google Scholar.';

    // year chart
    var by = {}; pubs.forEach(function (p) { if (p.year) by[p.year] = (by[p.year] || 0) + 1; });
    var years = Object.keys(by).map(Number).sort(function (a, b) { return a - b; });
    var all = []; for (var y = years[0]; y <= years[years.length - 1]; y++) all.push(y);
    var max = Math.max.apply(null, all.map(function (y) { return by[y] || 0; }));
    $('#yearChart').innerHTML = all.map(function (y) {
      var n = by[y] || 0;
      return '<div class="yb" data-year="' + y + '" data-tip="' + y + ': ' + n + '" role="button" tabindex="0" aria-label="' + y + ': ' + n + ' publications"><i data-h="' + (n / max * 100) + '"></i><em>' + y + '</em></div>';
    }).join('');
    var chartIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (es, o) {
      if (es[0].isIntersecting) { $$('#yearChart i').forEach(function (i, k) { setTimeout(function () { i.style.height = Math.max(+i.dataset.h, +i.dataset.h ? 4 : 0) + '%'; }, reduce ? 0 : k * 25); }); o.disconnect(); }
    }, { threshold: .2 }) : null;
    if (chartIO) chartIO.observe($('#yearChart')); else $$('#yearChart i').forEach(function (i) { i.style.height = i.dataset.h + '%'; });
    function pickYear(el) { var y = +el.dataset.year; state.year = state.year === y ? null : y; state.shown = 12; update(); }
    $('#yearChart').addEventListener('click', function (e) { var t = e.target.closest('.yb'); if (t) pickYear(t); });
    $('#yearChart').addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('yb')) { e.preventDefault(); pickYear(e.target); } });

    // type chips
    $('#pubTypes').innerHTML = TYPES.map(function (t) {
      var n = t[0] === 'all' ? pubs.length : pubs.filter(function (p) { return typeOf(p) === t[0]; }).length;
      return '<button class="chipbtn" data-type="' + t[0] + '" aria-pressed="' + (t[0] === 'all') + '">' + t[1] + '<small>' + n + '</small></button>';
    }).join('');
    $('#pubTypes').addEventListener('click', function (e) { var b = e.target.closest('.chipbtn'); if (!b) return; state.type = b.dataset.type; state.shown = 12; update(); });
    var st; $('#pubSearch').addEventListener('input', function (e) { clearTimeout(st); var v = e.target.value; st = setTimeout(function () { state.q = v.trim(); state.shown = 12; update(); }, 120); });
    $('#pubAwards').addEventListener('change', function (e) { state.award = e.target.checked; state.shown = 12; update(); });
    $('#pubClear').addEventListener('click', function () { state = { q: '', type: 'all', year: null, award: false, shown: 12 }; $('#pubSearch').value = ''; $('#pubAwards').checked = false; update(); });
    $('#pubMore').addEventListener('click', function () { state.shown += 20; update(); });

    var me = /(Erdo[gğ]an|Erdo[gğ]an)\s+Do[gğ]du/g;
    function hl(text, q) {
      var s = esc(text);
      if (q) { try { s = s.replace(new RegExp('(' + esc(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark class="mark">$1</mark>'); } catch (e) {} }
      return s;
    }
    function authors(a, q) {
      var s = esc(a).replace(me, '<b>$&</b>');
      if (q) { try { s = s.replace(new RegExp('(' + esc(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?![^<]*>)', 'ig'), '<mark class="mark">$1</mark>'); } catch (e) {} }
      return s;
    }
    var LABEL = { journal: 'Journal', conference: 'Conference', book: 'Book', chapter: 'Chapter', report: 'Tech report' };

    function update() {
      var q = state.q.toLowerCase();
      var list = pubs.filter(function (p) {
        if (state.type !== 'all' && typeOf(p) !== state.type) return false;
        if (state.year && p.year !== state.year) return false;
        if (state.award && !p.award) return false;
        if (q && (p.title + ' ' + p.authors + ' ' + p.venue + ' ' + p.year).toLowerCase().indexOf(q) < 0) return false;
        return true;
      });
      $$('#pubTypes .chipbtn').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.type === state.type); });
      $$('#yearChart .yb').forEach(function (b) { b.classList.toggle('sel', +b.dataset.year === state.year); });
      var filtered = state.q || state.type !== 'all' || state.year || state.award;
      $('#pubClear').hidden = !filtered;
      $('#pubCount').textContent = list.length + (list.length === 1 ? ' result' : ' results') + (state.year ? ' in ' + state.year : '');
      var vis = list.slice(0, state.shown);
      $('#pubList').innerHTML = vis.map(function (p) {
        var title = p.url ? '<a href="' + esc(p.url) + '" target="_blank" rel="noopener">' + hl(p.title, state.q) + '</a>' : hl(p.title, state.q);
        return '<li class="pub' + (p.award ? ' award' : '') + '"><div class="pub__title">' + title + '</div><div class="pub__auth">' + authors(p.authors, state.q) + '</div><div class="pub__venue">' + hl(p.venue, state.q) + '</div>' +
          '<div class="tags"><span class="tag tag--year">' + (p.year || '') + '</span><span class="tag">' + LABEL[p.type] + '</span>' +
          (p.award ? '<span class="tag tag--award">★ ' + esc(p.award) + (p.award === 'Best Paper' ? ' Award' : '') + '</span>' : '') + (p.status ? '<span class="tag tag--sub">' + esc(p.status) + '</span>' : '') + '</div></li>';
      }).join('') || '<li class="pub"><div class="pub__title">No publications match these filters.</div></li>';
      $('#pubMore').hidden = vis.length >= list.length;
    }
    update();
  }

  /* ---------- funding ---------- */
  function renderFunding(G) {
    var sumUSD = G.filter(function (g) { return g.status === 'awarded' && g.cur === 'USD' && g.start >= 2021 && !g.consortium; }).reduce(function (s, g) { return s + g.amount; }, 0);
    var pend = G.filter(function (g) { return g.status === 'pending'; }).reduce(function (s, g) { return s + g.amount; }, 0);
    $('#fundSum').innerHTML =
      '<div class="fs"><b>' + money(sumUSD) + '</b><span>awarded since 2021 (PI and Co-PI)</span></div>' +
      '<div class="fs"><b>' + money(pend) + '</b><span>in pending NSF proposals</span></div>' +
      '<div class="fs"><b>' + G.filter(function (g) { return g.status !== 'pending'; }).length + '</b><span>funded projects across the U.S., Turkey, and the EU</span></div>';
    var TABS = [['recent', 'Current and pending', function (g) { return !g.earlier; }], ['earlier', 'Earlier projects', function (g) { return g.earlier; }]];
    $('#fundTabs').innerHTML = TABS.map(function (t, i) { return '<button class="tab" role="tab" data-t="' + t[0] + '" aria-selected="' + (i === 0) + '">' + t[1] + '</button>'; }).join('');
    function show(k) {
      var f = TABS.filter(function (t) { return t[0] === k; })[0][2];
      $$('#fundTabs .tab').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.t === k); });
      $('#grantList').innerHTML = G.filter(f).map(function (g) {
        var amt = g.amount ? ((g.approx ? '~' : '') + (g.cur === 'EUR' ? '€' + (g.amount / 1e6) + 'M' : money(g.amount))) : '';
        return '<article class="grant"><div class="grant__top"><h4>' + esc(g.title) + '</h4>' + (amt ? '<span class="amt' + (g.status === 'pending' ? ' amt--pending' : '') + '">' + amt + '</span>' : '') + '</div>' +
          '<div class="ag">' + esc(g.agency) + '</div>' + (g.detail ? '<div class="dt">' + esc(g.detail) + '</div>' : '') +
          '<div class="meta"><span class="tag tag--year">' + esc(g.years) + '</span><span class="tag">' + esc(g.role) + '</span>' + (g.status === 'pending' ? '<span class="tag tag--sub">Pending</span>' : '') + (g.consortium ? '<span class="tag">Consortium budget</span>' : '') + '</div></article>';
      }).join('');
    }
    $('#fundTabs').addEventListener('click', function (e) { var b = e.target.closest('.tab'); if (b) show(b.dataset.t); });
    show('recent');
  }

  /* ---------- students ---------- */
  function renderStudents(S) {
    var groups = ['Angelo State University', 'Çankaya University', 'TOBB University of Economics and Technology', 'Georgia State University', 'Selçuk University'];
    var tabs = [['asu', 'Angelo State', function (s) { return s.inst === groups[0]; }], ['all', 'All advisees', function () { return true; }], ['tr', 'Turkey (Çankaya, TOBB ETU, Selçuk)', function (s) { return /Çankaya|TOBB|Selçuk/.test(s.inst); }], ['gsu', 'Georgia State', function (s) { return s.inst === groups[3]; }]];
    $('#stuLede').textContent = S.length + ' theses and dissertations supervised at Angelo State, Çankaya, TOBB ETU, Georgia State, and Selçuk University.';
    $('#stuTabs').innerHTML = tabs.map(function (t, i) { return '<button class="tab" role="tab" data-t="' + t[0] + '" aria-selected="' + (i === 0) + '">' + t[1] + '</button>'; }).join('');
    function show(k) {
      var f = tabs.filter(function (t) { return t[0] === k; })[0][2];
      $$('#stuTabs .tab').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.t === k); });
      $('#stuList').innerHTML = S.filter(f).map(function (s) {
        return '<article class="stu"><div class="stu__top"><span class="avatar">' + esc(initials(s.name)) + '</span><div><b>' + esc(s.name) + '</b><small>' + esc(s.degree) + ' · ' + s.year + ' · ' + esc(s.inst.replace('TOBB University of Economics and Technology', 'TOBB ETU')) + '</small></div></div><p>' + esc(s.thesis) + '</p></article>';
      }).join('');
    }
    $('#stuTabs').addEventListener('click', function (e) { var b = e.target.closest('.tab'); if (b) show(b.dataset.t); });
    show('asu');
  }

  /* ---------- teaching, career, service ---------- */
  function renderTeaching(T, programs) {
    $('#experiential').innerHTML = T.experiential.map(function (x, i) {
      return '<article class="card reveal" style="transition-delay:' + i * 80 + 'ms"><div class="yrs">' + esc(x.years) + '</div><h3>' + esc(x.title) + '</h3><p>' + esc(x.text) + '</p></article>';
    }).join('');
    function li(c) { return '<li><code>' + esc(c[0]) + '</code><span>' + esc(c[1]) + '</span></li>'; }
    $('#ugCourses').innerHTML = T.undergrad.map(li).join(''); $('#gCourses').innerHTML = T.grad.map(li).join('');
    $('#programs').innerHTML = programs.map(function (p) { return '<li><b>' + esc(p.year) + '</b><span>' + esc(p.title) + '</span></li>'; }).join('');
  }
  function renderCareer(E) {
    $('#timeline').innerHTML = E.map(function (e) {
      return '<article class="tl reveal"><h3>' + esc(e.org) + '</h3><div class="place">' + esc(e.dept) + ' · ' + esc(e.place) + '</div>' +
        '<ul class="roles">' + e.roles.map(function (r) { return '<li>' + esc(r.title) + '<span>' + esc(r.years) + '</span></li>'; }).join('') + '</ul>' +
        '<ul class="pts">' + e.points.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul></article>';
    }).join('');
  }
  function renderService(V, talks) {
    $('#talks').innerHTML = talks.map(function (t) { return '<li><span class="d">' + esc(t.date) + ' · ' + esc(t.kind) + '</span><span class="t">' + esc(t.title) + '</span><span class="w">' + esc(t.where) + '</span></li>'; }).join('');
    function ul(a) { return '<ul>' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
    function inline(a) { return '<div class="inline">' + a.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>'; }
    $('#serviceAcc').innerHTML =
      '<h3>Service</h3>' +
      '<details open><summary>Editorial boards</summary>' + ul(V.editor) + '</details>' +
      '<details><summary>Administrative leadership</summary>' + ul(V.admin) + '</details>' +
      '<details><summary>Program committees</summary>' + inline(V.pc) + '</details>' +
      '<details><summary>Journal reviewing</summary>' + inline(V.reviewer) + '</details>' +
      '<details><summary>Grant and project review</summary>' + ul(V.projectReviewer) + '</details>';
  }
  function renderContact(P) {
    var c = P.contact, L = P.links;
    $('#contactLinks').innerHTML = [['scholar', 'Google Scholar', L.scholar], ['brain', 'AI Lab site', 'https://sites.google.com/view/lab4ai'], ['github', 'GitHub', L.github], ['link', 'LinkedIn', L.linkedin], ['link', 'ResearchGate', L.researchgate], ['doc', 'CV (PDF)', L.cv]].map(function (x) {
      return '<a href="' + esc(x[2]) + '" target="_blank" rel="noopener">' + ICONS[x[0]] + esc(x[1]) + '</a>';
    }).join('');
    $('#contactInfo').innerHTML =
      '<div class="row">' + ICONS.mail + '<a href="mailto:' + esc(c.email) + '">' + esc(c.email) + '</a></div>' +
      '<div class="row">' + ICONS.phone + '<a href="tel:+1' + c.phone.replace(/\D/g, '') + '">' + esc(c.phone) + '</a></div>' +
      '<div class="row">' + ICONS.pin + '<span>' + c.address.map(esc).join('<br>') + '</span></div>';
  }

  /* ---------- AI Lab ---------- */
  function renderLab(L) {
    $('#labMission').textContent = L.mission;
    $('#labVision').textContent = L.vision;
    $('#labFocus').innerHTML = L.focus.map(function (f) { return '<span>' + esc(f) + '</span>'; }).join('');
    $('#labNews').innerHTML = L.news.map(function (n) {
      var t = n.url ? '<a href="' + esc(n.url) + '" target="_blank" rel="noopener">' + esc(n.text) + '</a>' : esc(n.text);
      return '<li><b>' + esc(n.date) + '</b><span>' + t + '</span></li>';
    }).join('');
    $('#labProjects').innerHTML = L.projects.map(function (p, i) {
      return '<article class="card reveal" style="transition-delay:' + i * 80 + 'ms"><h3>' + esc(p.title) + '</h3><p>' + esc(p.text) + '</p>' +
        (p.role ? '<div class="role">' + esc(p.role) + '</div>' : '') +
        '<div class="tags">' + p.tags.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('') + '</div></article>';
    }).join('');
    function pill(m) {
      var inner = '<span class="avatar">' + esc(initials(m.name)) + '</span><span>' + esc(m.name) + (m.role ? ' <small>' + esc(m.role) + (m.note ? ' · ' + esc(m.note) : '') + '</small>' : '') + '</span>';
      return m.url ? '<a class="pp" href="' + esc(m.url) + '" target="_blank" rel="noopener">' + inner + '</a>' : '<span class="pp">' + inner + '</span>';
    }
    $('#labPeople').innerHTML =
      '<div class="grp grp--wide"><h4>Leadership</h4><div class="leaders">' + L.leaders.map(function (m) {
        var inner = '<span class="avatar">' + esc(initials(m.name)) + '</span><span><b>' + esc(m.name) + '</b><span>' + esc(m.role) + ' · ' + esc(m.note) + '</span></span>';
        return m.url ? '<a class="leader" href="' + esc(m.url) + '" target="_blank" rel="noopener">' + inner + '</a>' : '<div class="leader">' + inner + '</div>';
      }).join('') + '</div></div>' +
      '<div class="grp"><h4>Current members</h4><div class="pl">' + L.members.map(pill).join('') + '</div></div>' +
      '<div class="grp"><h4>Alumni</h4><div class="pl">' + L.alumni.map(pill).join('') + '</div></div>';
    $('#labPartners').innerHTML = '<small>Sponsors and collaborators</small><div class="pl">' + L.partners.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>';
    $('#labLinks').innerHTML = L.links.map(function (l) { return '<a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + ' ↗</a>'; }).join('');
  }

  /* ---------- boot ---------- */
  initTheme(); initNav();
  Promise.all(['profile', 'publications', 'grants', 'students', 'teaching', 'programs', 'experience', 'service', 'talks', 'lab'].map(get)).then(function (d) {
    var P = d[0], pubs = d[1], G = d[2], S = d[3], T = d[4], progs = d[5], E = d[6], V = d[7], talks = d[8], lab = d[9];
    renderHero(P, pubs, G, S); renderAbout(P); renderPubs(pubs); renderFunding(G); renderStudents(S);
    renderTeaching(T, progs); renderCareer(E); renderService(V, talks); renderContact(P); renderLab(lab);
    $$('#interests .card, #experiential .card').forEach(function () {});
    initReveal(); tilt();
    if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(function () { t.scrollIntoView(); }, 80); }
  }).catch(function (err) {
    console.error(err);
    document.getElementById('main').insertAdjacentHTML('afterbegin', '<p style="padding:7rem 1rem 2rem;text-align:center">Content could not be loaded. If you opened this file directly, serve it with a local web server (see README).</p>');
  });
})();
