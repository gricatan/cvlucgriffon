/* Thème jour / nuit + orbe lumineuse — partagé par toutes les pages */
(function () {
  var root = document.documentElement;
  var btn = document.getElementById('themeToggle');
  var KEY = 'lg-theme';

  function systemTheme() {
    return window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'day' : 'night';
  }
  function apply(theme, save) {
    root.setAttribute('data-theme', theme);
    if (btn) btn.setAttribute('aria-checked', theme === 'day' ? 'true' : 'false');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'day' ? '#f1e8d9' : '#100f0d');
    if (save) { try { localStorage.setItem(KEY, theme); } catch (e) {} }
  }
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  apply(saved === 'day' || saved === 'night' ? saved : (root.getAttribute('data-theme') || systemTheme()), false);

  if (btn) btn.addEventListener('click', function () {
    apply(root.getAttribute('data-theme') === 'day' ? 'night' : 'day', true);
  });
  /* si le visiteur n'a rien choisi, on suit le réglage de son système */
  if (!saved && window.matchMedia) {
    matchMedia('(prefers-color-scheme: light)').addEventListener('change', function (e) {
      var s = null; try { s = localStorage.getItem(KEY); } catch (err) {}
      if (!s) apply(e.matches ? 'day' : 'night', false);
    });
  }

  /* ——— orbe : orbite continue + bascule jour/nuit + parallaxe ——— */
  var wrap = document.getElementById('orb-wrap');
  var pivot = document.querySelector('.orb-pivot');
  var orb = document.getElementById('orb');
  if (!wrap || !pivot || !orb) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NIGHT = 145, DAY = 12;
  var base = root.getAttribute('data-theme') === 'day' ? DAY : NIGHT, tx = 0, ty = 0, x = 0, y = 0;
  var t0 = performance.now();
  document.addEventListener('mousemove', function (e) {
    tx = (e.clientX / window.innerWidth - 0.5) * 40;
    ty = (e.clientY / window.innerHeight - 0.5) * 28;
  });
  (function loop(now) {
    x += (tx - x) * 0.06; y += (ty - y) * 0.06;
    wrap.style.setProperty('--pmx', x.toFixed(1) + 'px');
    wrap.style.setProperty('--pmy', y.toFixed(1) + 'px');
    var target = root.getAttribute('data-theme') === 'day' ? DAY : NIGHT;
    base += (target - base) * 0.02;
    var dt = reduce ? 0 : now - t0;
    var rot = base + Math.sin(dt / 6000) * 20;
    pivot.style.transform = 'rotate(' + rot.toFixed(2) + 'deg)';
    var scale = 1 + 0.05 * Math.sin(dt / 3200);
    orb.style.transform = 'rotate(' + (-rot).toFixed(2) + 'deg) scale(' + scale.toFixed(3) + ')';
    requestAnimationFrame(loop);
  })(performance.now());
})();
