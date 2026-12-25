/* Square Foot Innovations — interactions (no dependencies) */
(function () {
  var d = document, w = window, root = d.documentElement;
  var reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WA = '919511911711';

  // Header: solid after scroll, hide on scroll-down, progress bar
  var hdr = d.querySelector('.hdr'), bar = d.querySelector('.progress'), lastY = 0;
  function onScroll() {
    var y = w.scrollY;
    if (hdr) {
      hdr.classList.toggle('solid', y > 30);
      hdr.classList.toggle('hide', y > 400 && y > lastY && !root.classList.contains('menu-open'));
    }
    if (bar) { var h = d.body.scrollHeight - w.innerHeight; bar.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')'; }
    lastY = y;
  }
  w.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Mobile menu
  var burger = d.querySelector('.burger');
  if (burger) burger.addEventListener('click', function () {
    var open = root.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', open);
    d.body.style.overflow = open ? 'hidden' : '';
  });
  d.querySelectorAll('.mnav a').forEach(function (a) {
    a.addEventListener('click', function () { root.classList.remove('menu-open'); d.body.style.overflow = ''; });
  });

  // Scroll reveal
  var els = d.querySelectorAll('.rv, .img-rv');
  if ('IntersectionObserver' in w && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  } else els.forEach(function (el) { el.classList.add('in'); });

  // Hero parallax (pointer + scroll)
  var stage = d.querySelector('.stage');
  if (stage && !reduce && w.matchMedia('(pointer:fine)').matches) {
    var panels = stage.querySelectorAll('.panel'), mx = 0, my = 0, raf;
    d.addEventListener('pointermove', function (e) {
      mx = e.clientX / w.innerWidth - 0.5; my = e.clientY / w.innerHeight - 0.5;
      if (!raf) raf = requestAnimationFrame(function () {
        panels.forEach(function (p, i) { var k = (i + 1) * 10; p.style.transform = 'translate3d(' + (mx * k) + 'px,' + (my * k) + 'px,0)'; });
        raf = null;
      });
    });
  }

  // Card tilt
  if (!reduce && w.matchMedia('(pointer:fine) and (min-width:900px)').matches) {
    d.querySelectorAll('[data-tilt]').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = 'perspective(900px) rotateY(' + (x * 7) + 'deg) rotateX(' + (-y * 7) + 'deg)';
      });
      c.addEventListener('pointerleave', function () { c.style.transform = ''; });
    });
  }

  // Material explorer
  var ex = d.querySelector('[data-explorer]');
  if (ex) {
    // Auto-advance only on desktop: on phones, changing the page while someone swipes can make the browser jump swipe rows back.
    var autoplay = w.matchMedia('(pointer:fine) and (min-width:900px)').matches;
    var tabs = ex.querySelectorAll('.ex-tab'), view = ex.querySelector('.ex-view'),
        img = view.querySelector('img'), specs = view.querySelectorAll('.spec b'), idx = 0, timer;
    function show(i, user) {
      if (i === idx && !user) return;
      idx = i;
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
      var t = tabs[i], data = [t.dataset.s1, t.dataset.s2, t.dataset.s3];
      view.classList.remove('go'); void view.offsetWidth; view.classList.add('go');
      setTimeout(function () {
        img.src = t.dataset.img; img.alt = t.dataset.alt;
        specs.forEach(function (b, k) { b.textContent = data[k]; });
        ex.querySelectorAll('.spec small').forEach(function (s, k) { s.textContent = t.dataset['l' + (k + 1)]; });
      }, reduce ? 0 : 430);
      clearTimeout(timer); if (!reduce && autoplay) timer = setTimeout(function () { show((idx + 1) % tabs.length); }, 6000);
    }
    tabs.forEach(function (t, k) {
      t.addEventListener('click', function () { show(k, true); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); show((k + 1) % tabs.length, true); tabs[idx].focus(); }
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); show((k - 1 + tabs.length) % tabs.length, true); tabs[idx].focus(); }
      });
    });
    // preload explorer images when visible
    var pre = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { tabs.forEach(function (t) { var i = new Image(); i.src = t.dataset.img; }); show(0, true); pre.disconnect(); }
    });
    pre.observe(ex);
  }

  // Enquiry form -> WhatsApp
  d.querySelectorAll('form[data-wa]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(f), lines = ['Hello Square Foot Innovations,'];
      fd.forEach(function (v, k) { if (String(v).trim()) lines.push(k + ': ' + v); });
      w.open('https://wa.me/' + (f.getAttribute('data-wa') || WA) + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
    });
  });


  // Space finder
  var fd = d.getElementById('finder-data');
  if (fd) {
    var spaces = JSON.parse(fd.textContent), ftabs = d.querySelectorAll('.ftab'), fimg = d.querySelector('.finder-img'),
        fcap = fimg.querySelector('.cap'), recs = d.querySelector('.recs');
    function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
    function pick(i) {
      var sp = spaces[i];
      ftabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i); });
      fimg.classList.add('swap');
      setTimeout(function () { var im = fimg.querySelector('img'); im.src = sp.img; im.alt = sp.alt; fcap.textContent = sp.note; fimg.classList.remove('swap'); }, reduce ? 0 : 250);
      recs.innerHTML = sp.items.map(function (p) {
        return '<a class="rec" href="' + esc(p.url) + '"><img src="' + esc(p.img) + '" alt="" width="64" height="64" loading="lazy"><span><b>' + esc(p.name) + '</b><small>' + esc(p.why) + '</small></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>';
      }).join('');
    }
    ftabs.forEach(function (t, k) { t.addEventListener('click', function () { pick(k); }); });
    pick(0);
  }

  // Products hub filter
  var filt = d.querySelector('[data-filter]');
  if (filt) {
    var cards = d.querySelectorAll('.pgrid .card');
    filt.addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      filt.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', c === b); });
      var f = b.dataset.f;
      cards.forEach(function (c) { c.classList.toggle('out', f !== 'all' && (' ' + c.dataset.tags + ' ').indexOf(' ' + f + ' ') < 0); });
    });
  }

  // Stagger mobile menu items
  d.querySelectorAll('.mnav a').forEach(function (a, i) { a.style.setProperty('--i', i); });

  // Year
  d.querySelectorAll('[data-year]').forEach(function (s) { s.textContent = new Date().getFullYear(); });
})();
