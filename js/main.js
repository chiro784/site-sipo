// Sipo : petites interactions. Tout se passe dans la page, aucun envoi de données.
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fmt = function (n) { return Math.round(n).toLocaleString('fr-FR'); };

  // 1. Apparition au défilement + compteurs (une seule fois)
  function countUp(el) {
    var target = Number(el.dataset.count);
    var start = null;
    el.textContent = '0';
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / 1200, 1);
      el.textContent = fmt(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = fmt(target);
    }
    requestAnimationFrame(step);
  }

  var animated = document.querySelectorAll('.reveal, [data-count]');
  if (reduce || !('IntersectionObserver' in window)) {
    animated.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        if (el.hasAttribute('data-count')) countUp(el);
        else el.classList.add('is-visible');
        io.unobserve(el);
      });
    }, { threshold: 0.2 });
    animated.forEach(function (el) { io.observe(el); });
  }

  // 2. Calculatrices de bénéfice : objectif ÷ marge
  document.querySelectorAll('.calc').forEach(function (box) {
    var marge = Number(box.dataset.marge);
    var parts = box.dataset.unit.split('|');
    var input = box.querySelector('input');
    var out = box.querySelector('.calc-result');
    function update() {
      var obj = Number(input.value);
      if (input.value === '' || !(obj > 0)) {
        out.textContent = 'Tape un objectif supérieur à 0 € pour voir le résultat.';
        return;
      }
      var n = Math.ceil(obj / marge);
      out.textContent = 'Il faut vendre ' + fmt(n) + ' ' + (n > 1 ? parts[1] : parts[0]) +
        ' pour gagner ' + fmt(obj) + ' €.';
    }
    input.addEventListener('input', update);
    update();
  });

  // 3. Galerie : clic = agrandir (dialog), repli sur l'ouverture normale de l'image
  var dlg = document.getElementById('lightbox');
  if (dlg && typeof dlg.showModal === 'function') {
    var dlgImg = dlg.querySelector('img');
    document.querySelectorAll('a.zoom').forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        var src = link.querySelector('img');
        dlgImg.src = link.getAttribute('href');
        dlgImg.alt = src.alt;
        dlg.showModal();
      });
    });
    dlg.querySelector('.lightbox-close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  }

  // 4. Lien actif dans la barre de navigation
  var links = document.querySelectorAll('.nav-links a');
  if ('IntersectionObserver' in window && links.length) {
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var nav = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var a = byId[entry.target.id];
        if (!a) return;
        if (entry.isIntersecting) {
          links.forEach(function (l) { l.removeAttribute('aria-current'); });
          a.setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { nav.observe(s); });
  }
})();
