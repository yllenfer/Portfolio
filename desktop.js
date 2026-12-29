// Turns the page into a little desktop on wide screens: icons open windows,
// windows drag by their title bar and come to the front when clicked.
// On narrow screens (or without JS) everything stays a simple scrolling page.
(function () {
  var clock = document.getElementById('clock');
  function tick() {
    if (!clock) return;
    var d = new Date();
    clock.textContent = d.toLocaleDateString([], { weekday: 'short' }) + ' ' +
      d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }
  tick(); setInterval(tick, 20000);

  var mq = window.matchMedia('(min-width: 1000px) and (min-height: 600px)');
  var desk = document.getElementById('desktop');
  var wins = Array.prototype.slice.call(document.querySelectorAll('.window'));
  var z = 10, enabled = false;

  function front(w) {
    wins.forEach(function (x) { x.classList.remove('front'); });
    w.classList.add('front'); w.style.zIndex = ++z;
  }
  function place(w) {
    var W = desk.clientWidth, H = desk.clientHeight;
    var ic = document.querySelector('.icons'), keep = (ic ? ic.offsetWidth : 100) + 40;
    var width = Math.min(+w.dataset.w || 480, W - keep - 20);
    var x = Math.round((+w.dataset.x || 0.1) * W);
    x = Math.max(12, Math.min(x, W - width - keep));
    var y = Math.max(12, Math.min(+w.dataset.y || 40, H - 200));
    w.style.width = width + 'px'; w.style.left = x + 'px'; w.style.top = y + 'px';
    w.style.maxHeight = (H - y - 20) + 'px';
  }
  function open(id) {
    var w = document.getElementById(id);
    if (!w) return;
    if (!enabled) { w.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (w.hidden) { w.hidden = false; place(w); }
    front(w);
    var t = w.querySelector('h2'); if (t) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
  }

  function enable() {
    enabled = true;
    document.body.classList.add('is-desk');
    wins.forEach(function (w) {
      w.hidden = w.dataset.start !== 'open';
      if (!w.hidden) place(w);
    });
    var p = document.getElementById('win-projects'); if (p) front(p);
  }
  function disable() {
    enabled = false;
    document.body.classList.remove('is-desk');
    wins.forEach(function (w) { w.hidden = false; w.removeAttribute('style'); w.classList.remove('front'); });
  }

  // open from icons, menu and in-text links
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-open]');
    if (!a) return;
    if (enabled) { e.preventDefault(); }
    document.querySelectorAll('.icon').forEach(function (i) { i.classList.toggle('sel', i === a); });
    if (enabled) open(a.dataset.open);
  });

  // close buttons
  wins.forEach(function (w) {
    w.querySelector('.close').addEventListener('click', function () { w.hidden = true; });
    w.addEventListener('pointerdown', function () { if (enabled) front(w); });
  });

  // every window gets a size box in its bottom-right corner
  var MIN_W = 280, MIN_H = 160;
  wins.forEach(function (w) {
    var g = document.createElement('span');
    g.className = 'grip'; g.setAttribute('aria-hidden', 'true'); g.title = 'Drag to resize';
    w.appendChild(g);
  });

  // dragging by the title bar, resizing by the size box
  var drag = null, size = null;
  desk.addEventListener('pointerdown', function (e) {
    if (!enabled) return;
    var grip = e.target.closest('.grip');
    if (grip) {
      var r = grip.parentElement;
      size = { w: r, sx: e.clientX, sy: e.clientY, sw: r.offsetWidth, sh: r.offsetHeight };
      r.classList.add('resizing'); r.classList.remove('max');
      grip.setPointerCapture(e.pointerId); e.preventDefault();
      return;
    }
    var bar = e.target.closest('.titlebar');
    if (!bar || e.target.closest('button')) return;
    var w = bar.parentElement;
    drag = { w: w, dx: e.clientX - w.offsetLeft, dy: e.clientY - w.offsetTop };
    w.classList.add('dragging'); bar.setPointerCapture(e.pointerId); e.preventDefault();
  });
  desk.addEventListener('pointermove', function (e) {
    var W = desk.clientWidth, H = desk.clientHeight, w;
    if (size) {
      w = size.w;
      var nw = Math.max(MIN_W, Math.min(size.sw + e.clientX - size.sx, W - w.offsetLeft - 8));
      var nh = Math.max(MIN_H, Math.min(size.sh + e.clientY - size.sy, H - w.offsetTop - 8));
      w.style.width = nw + 'px'; w.style.height = nh + 'px'; w.style.maxHeight = 'none';
      w.dataset.sized = '1';
      return;
    }
    if (!drag) return;
    w = drag.w;
    var x = Math.max(-w.offsetWidth + 80, Math.min(e.clientX - drag.dx, W - 80));
    var y = Math.max(0, Math.min(e.clientY - drag.dy, H - 40));
    w.style.left = x + 'px'; w.style.top = y + 'px';
    if (!w.dataset.sized) w.style.maxHeight = Math.max(200, H - y - 20) + 'px';
  });
  function stop() {
    if (drag) { drag.w.classList.remove('dragging'); drag = null; }
    if (size) { size.w.classList.remove('resizing'); size = null; }
  }
  desk.addEventListener('pointerup', stop);
  desk.addEventListener('pointercancel', stop);

  // double-click a title bar to maximise / restore
  desk.addEventListener('dblclick', function (e) {
    if (!enabled) return;
    var bar = e.target.closest('.titlebar');
    if (!bar || e.target.closest('button')) return;
    var w = bar.parentElement;
    if (w.classList.contains('max')) {
      var p = JSON.parse(w.dataset.prev || '{}');
      ['left', 'top', 'width', 'height', 'maxHeight'].forEach(function (k) { w.style[k] = p[k] || ''; });
      w.classList.remove('max');
    } else {
      w.dataset.prev = JSON.stringify({ left: w.style.left, top: w.style.top, width: w.style.width, height: w.style.height, maxHeight: w.style.maxHeight });
      w.style.left = '8px'; w.style.top = '8px';
      w.style.width = (desk.clientWidth - 16) + 'px'; w.style.height = (desk.clientHeight - 16) + 'px';
      w.style.maxHeight = 'none'; w.classList.add('max');
    }
    front(w);
  });

  // Escape closes the front window
  document.addEventListener('keydown', function (e) {
    if (!enabled || e.key !== 'Escape' || document.querySelector('dialog[open]')) return;
    var f = document.querySelector('.window.front:not([hidden])'); if (f) f.hidden = true;
  });

  function sync() { mq.matches ? enable() : disable(); }
  if (mq.addEventListener) mq.addEventListener('change', sync); else mq.addListener(sync);
  sync();

  // deep links like #win-homelab open that window
  if (enabled && location.hash.indexOf('#win-') === 0) open(location.hash.slice(1));
})();

// photos open in a little viewer window instead of a new tab
(function () {
  var v = document.getElementById('viewer');
  if (!v || typeof v.showModal !== 'function') return;
  var img = v.querySelector('img'), title = document.getElementById('viewer-title');
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-zoom]');
    if (!a) return;
    e.preventDefault();
    var small = a.querySelector('img');
    img.src = a.getAttribute('href'); img.alt = small ? small.alt : '';
    title.textContent = a.getAttribute('href').split('/').pop();
    v.showModal();
  });
  v.querySelector('.close').addEventListener('click', function () { v.close(); });
  v.addEventListener('click', function (e) { if (e.target === v) v.close(); });
})();

// scrapbook filters
(function () {
  var bar = document.querySelector('.filters');
  if (!bar) return;
  var items = document.querySelectorAll('.scrap li');
  bar.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var f = b.dataset.filter;
    bar.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    items.forEach(function (li) { li.hidden = !!f && li.dataset.tags.indexOf(f) < 0; });
  });
})();
