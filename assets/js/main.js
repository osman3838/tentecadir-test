(function () {
  'use strict';
  var WHATSAPP = '905467815078';

  // Mobil menü
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('menu');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'Kapat' : 'Menü';
  }
  if (btn && nav) {
    btn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); btn.focus(); }
    });
  }

  // Kaydırınca üst alan küçülür
  var header = document.querySelector('.site-header');
  if (header && 'IntersectionObserver' in window) {
    var mark = document.createElement('div');
    mark.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:140px;pointer-events:none';
    document.body.prepend(mark);
    new IntersectionObserver(function (en) { header.classList.toggle('scrolled', !en[0].isIntersecting); }).observe(mark);
  }

  // Galeri filtreleri
  var filters = document.querySelectorAll('.filters button');
  filters.forEach(function (b) {
    b.addEventListener('click', function () {
      var cat = b.dataset.filter;
      filters.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      document.querySelectorAll('.gallery li').forEach(function (li) {
        li.hidden = cat !== 'all' && li.dataset.cat !== cat;
      });
    });
  });

  // Fotoğraf büyütme
  var links = document.querySelectorAll('.gallery a');
  if (links.length && typeof HTMLDialogElement === 'function') {
    var dlg = document.createElement('dialog');
    dlg.className = 'lb';
    dlg.setAttribute('aria-label', 'Büyütülmüş proje fotoğrafı');
    dlg.innerHTML = '<div class="lb-in"><button type="button" class="close">Kapat ✕</button>' +
      '<img alt="" width="427" height="570"><p aria-live="polite"></p>' +
      '<nav aria-label="Fotoğraflar arasında gezin"><button type="button" class="prev" aria-label="Önceki fotoğraf">←</button>' +
      '<span class="count"></span><button type="button" class="next" aria-label="Sonraki fotoğraf">→</button></nav></div>';
    document.body.appendChild(dlg);
    var img = dlg.querySelector('img'), text = dlg.querySelector('p'), count = dlg.querySelector('.count');
    var list = [], i = 0;
    var show = function (n) {
      i = (n + list.length) % list.length;
      var alt = list[i].querySelector('img').alt;
      img.src = list[i].href;
      img.alt = alt;
      text.textContent = alt;
      count.textContent = (i + 1) + ' / ' + list.length;
    };
    links.forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        list = Array.prototype.filter.call(links, function (x) { return !x.parentElement.hidden; });
        show(list.indexOf(a));
        dlg.showModal();
        document.documentElement.style.overflow = 'hidden';
      });
    });
    dlg.querySelector('.close').addEventListener('click', function () { dlg.close(); });
    dlg.querySelector('.prev').addEventListener('click', function () { show(i - 1); });
    dlg.querySelector('.next').addEventListener('click', function () { show(i + 1); });
    dlg.addEventListener('click', function (e) { if (e.target.classList.contains('lb-in')) dlg.close(); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(i - 1);
      if (e.key === 'ArrowRight') show(i + 1);
    });
    dlg.addEventListener('close', function () { document.documentElement.style.overflow = ''; });
    var x0 = null;
    dlg.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    dlg.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }

  // Teklif formu: bilgiler sunucuya gönderilmez, WhatsApp'ta hazır mesaj açılır
  var form = document.querySelector('form.quote');
  if (!form) return;
  var product = form.elements.urun;
  var wanted = new URLSearchParams(location.search).get('urun');
  if (wanted) {
    Array.prototype.forEach.call(product.options, function (o) {
      if (o.dataset.slug === wanted) product.value = o.value;
    });
  }

  function message() {
    var v = function (n) { return form.elements[n].value.trim(); };
    var lines = ['Merhaba, web sitenizden teklif almak istiyorum.', '',
      'Ürün tipi: ' + v('urun'), 'İlçe: ' + v('ilce')];
    if (v('en')) lines.push('Yaklaşık genişlik: ' + v('en') + ' m');
    if (v('boy')) lines.push('Yaklaşık derinlik / açılım: ' + v('boy') + ' m');
    if (v('ad')) lines.push('Adım: ' + v('ad'));
    if (v('not')) lines.push('Not: ' + v('not'));
    return lines.join('\n');
  }

  function check(el) {
    var bad = !el.value;
    el.setAttribute('aria-invalid', String(bad));
    var err = document.getElementById(el.id + '-err');
    if (err) err.hidden = !bad;
    return !bad;
  }
  ['urun', 'ilce'].forEach(function (n) {
    form.elements[n].addEventListener('change', function () { check(form.elements[n]); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var a = check(product), b = check(form.elements.ilce);
    if (!a || !b) { (a ? form.elements.ilce : product).focus(); return; }
    var url = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(message());
    var fallback = form.querySelector('.fallback');
    fallback.querySelector('a').href = url;
    fallback.hidden = false;
    var w = window.open(url, '_blank');
    if (w) w.opener = null;
  });
})();
