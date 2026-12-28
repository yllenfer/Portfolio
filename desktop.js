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
    var width = Math.min(+w.dataset.w || 480, W - 160);
    var x = Math.round((+w.dataset.x || 0.1) * W);
    x = Math.max(12, Math.min(x, W - width - 140));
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

  // dragging by the title bar
  var drag = null;
  desk.addEventListener('pointerdown', function (e) {
    if (!enabled) return;
    var bar = e.target.closest('.titlebar');
    if (!bar || e.target.closest('button')) return;
    var w = bar.parentElement;
    drag = { w: w, dx: e.clientX - w.offsetLeft, dy: e.clientY - w.offsetTop };
    w.classList.add('dragging'); bar.setPointerCapture(e.pointerId);
  });
  desk.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var W = desk.clientWidth, H = desk.clientHeight, w = drag.w;
    var x = Math.max(-w.offsetWidth + 80, Math.min(e.clientX - drag.dx, W - 80));
    var y = Math.max(0, Math.min(e.clientY - drag.dy, H - 40));
    w.style.left = x + 'px'; w.style.top = y + 'px';
    w.style.maxHeight = Math.max(200, H - y - 20) + 'px';
  });
  function stop() { if (drag) { drag.w.classList.remove('dragging'); drag = null; } }
  desk.addEventListener('pointerup', stop);
  desk.addEventListener('pointercancel', stop);

  // Escape closes the front window
  document.addEventListener('keydown', function (e) {
    if (!enabled || e.key !== 'Escape') return;
    var f = document.querySelector('.window.front:not([hidden])'); if (f) f.hidden = true;
  });

  function sync() { mq.matches ? enable() : disable(); }
  if (mq.addEventListener) mq.addEventListener('change', sync); else mq.addListener(sync);
  sync();

  // deep links like #win-homelab open that window
  if (enabled && location.hash.indexOf('#win-') === 0) open(location.hash.slice(1));
})();
