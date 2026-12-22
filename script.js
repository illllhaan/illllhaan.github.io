(function () {
  var paket = document.getElementById('paket');
  var sonuc = document.getElementById('sonuc');
  var butonlar = document.querySelectorAll('.ping button');
  var az = window.matchMedia('(prefers-reduced-motion: reduce)');
  var kare = 0;
  var hedefler = {
    60: { ok: true, yazi: 'Ulaştı. Öğrenci ağının web sunucusuna erişimi açık.' },
    20: { ok: false, yazi: 'Engellendi. Switch üzerindeki ACL, öğrenci ağından idari ağa geçişe izin vermiyor.' }
  };

  function yerlestir(yol, oran) {
    var p = yol.getPointAtLength(yol.getTotalLength() * oran);
    paket.setAttribute('cx', p.x);
    paket.setAttribute('cy', p.y);
  }
  function temizle() {
    cancelAnimationFrame(kare);
    paket.setAttribute('class', '');
    document.querySelectorAll('.vlans li').forEach(function (li) { li.className = ''; });
  }

  butonlar.forEach(function (b) {
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () {
      var id = b.dataset.to, h = hedefler[id];
      var cikis = document.getElementById('c40'), varis = document.getElementById('c' + id);
      temizle();
      butonlar.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      document.getElementById('v40').className = 'kaynak';
      sonuc.textContent = 'Paket yolda…';

      function bitir() {
        if (h.ok) yerlestir(varis, 1); else { yerlestir(cikis, 0); paket.setAttribute('class', 'red'); }
        document.getElementById('v' + id).className = h.ok ? 'ok' : 'red';
        sonuc.textContent = h.yazi;
      }
      if (az.matches) { bitir(); return; }

      var bas = null;
      (function adim(t) {
        if (t === undefined) { kare = requestAnimationFrame(adim); return; }
        if (bas === null) bas = t;
        var s = (t - bas) / 650;
        if (s < 1) yerlestir(cikis, 1 - s);
        else if (h.ok && s < 2) yerlestir(varis, s - 1);
        else { bitir(); return; }
        kare = requestAnimationFrame(adim);
      })();
    });
  });
})();

/* Laboratuvar mini sürümü */
(function () {
  var $ = function (i) { return document.getElementById(i); };
  var ad = function (n) { return 'PC-' + (n < 10 ? '0' : '') + n; };
  var turler = ['Monitör', 'Klavye', 'İnternet / Ağ', 'Yazılım'];
  var pc = {}, secili = 18, harita = $('harita');
  for (var i = 1; i <= 40; i++) pc[i] = { d: 'O' };
  pc[7] = { d: 'F', t: 'Monitör' }; pc[18] = { d: 'F', t: 'İnternet / Ağ' }; pc[29] = { d: 'F', t: 'Klavye' };
  pc[12] = { d: 'M' }; pc[36] = { d: 'M' };
  var kayit = ['PC-18 arıza bildirdi: İnternet / Ağ', 'PC-05 çözüldü: Klavye', 'PC-12 bakıma alındı'];
  var isim = { O: 'Sorunsuz', F: 'Arızalı', M: 'Bakımda' };

  function dugme(yazi, sinif, is) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = yazi; if (sinif) b.className = sinif;
    b.addEventListener('click', is); return b;
  }
  function yaz(m) { kayit.unshift(m); kayit.length = 3; }
  function zipla(el) { if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) gsap.fromTo(el, { scale: .9 }, { scale: 1, duration: .6, ease: 'back.out(3)' }); }

  for (i = 1; i <= 40; i++) (function (n) {
    var b = dugme(String(n), '', function () { secili = n; ciz(); });
    b.dataset.n = n;
    b.innerHTML = '<span class="pc"><svg viewBox="0 0 56 48" aria-hidden="true"><path class="ay" d="M24 36h8l2 7h5a2 2 0 0 1 0 4H17a2 2 0 0 1 0-4h5z"/><rect class="ay" width="56" height="38" rx="5"/><rect class="ek" x="4" y="4" width="48" height="30" rx="2"/><text x="28" y="24.5">' + n + '</text></svg></span>';
    harita.appendChild(b);
  })(i);

  function ciz() {
    var s = { O: 0, F: 0, M: 0 };
    harita.childNodes.forEach(function (b) {
      var n = +b.dataset.n, p = pc[n]; s[p.d]++;
      b.dataset.d = p.d; b.setAttribute('aria-pressed', String(n === secili));
      b.setAttribute('aria-label', ad(n) + ', ' + isim[p.d]);
    });
    $('sO').textContent = s.O; $('sF').textContent = s.F; $('sM').textContent = s.M;
    var p = pc[secili], d = $('detay'); d.textContent = '';
    var baslik = document.createElement('strong'); baslik.textContent = ad(secili); d.appendChild(baslik);
    var bilgi = document.createElement('p'), c = document.createElement('div'); c.className = 'cip';
    if (p.d === 'O') {
      bilgi.textContent = 'Sorunsuz çalışıyor. Arıza bildirmek için türünü seç:';
      turler.forEach(function (t) { c.appendChild(dugme(t, '', function () {
        pc[secili] = { d: 'F', t: t }; yaz(ad(secili) + ' arıza bildirdi: ' + t);
        $('ucA').textContent = ad(secili) + ', ' + t; zipla('.ucan-a'); ciz();
      })); });
    } else if (p.d === 'F') {
      bilgi.textContent = 'Arızalı: ' + p.t + '. Tekniker olarak ne yaparsın?';
      c.appendChild(dugme('Çözüldü', 'dolu', function () {
        yaz(ad(secili) + ' çözüldü: ' + p.t); $('ucB').textContent = ad(secili) + ', ' + p.t; zipla('.ucan-b'); pc[secili] = { d: 'O' }; ciz();
      }));
      c.appendChild(dugme('Bakıma al', '', function () { pc[secili] = { d: 'M' }; yaz(ad(secili) + ' bakıma alındı'); ciz(); }));
    } else {
      bilgi.textContent = 'Bakımda.';
      c.appendChild(dugme('Bakımı bitir', 'dolu', function () { pc[secili] = { d: 'O' }; yaz(ad(secili) + ' bakımdan çıktı'); ciz(); }));
    }
    d.appendChild(bilgi); d.appendChild(c);
    var g = $('gunluk'); g.textContent = '';
    kayit.forEach(function (k) { var li = document.createElement('li'); li.textContent = k; g.appendChild(li); });
  }
  ciz();
})();

/* Proje sahneleri */
(function () {
  var podyum = document.querySelector('.podyum');
  var bloklar = [].slice.call(document.querySelectorAll('.blok'));
  var ekranlar = bloklar.map(function (b) { return b.querySelector('.ekran'); });
  var genis = matchMedia('(min-width: 961px)');

  function kalp(k) {
    var en = 0, c = document.querySelectorAll('.cubuk');
    c.forEach(function (x) { en = Math.max(en, +x.dataset[k]); });
    c.forEach(function (x) {
      x.classList.toggle('en', +x.dataset[k] === en);
      x.querySelector('b').textContent = x.dataset[k].replace('.', ',');
      x.querySelector('i').style.width = x.dataset[k] * 100 + '%';
    });
  }
  document.querySelectorAll('.sec button').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.sec button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      kalp(b.dataset.k);
    });
  });
  kalp('cv');

  function yerles() {
    ekranlar.forEach(function (e, i) { (genis.matches ? podyum : bloklar[i]).appendChild(e); e.classList.toggle('on', genis.matches && i === 0); });
  }
  genis.addEventListener('change', yerles); yerles();
  var orta = new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (genis.matches && x.isIntersecting) { var n = bloklar.indexOf(x.target); ekranlar.forEach(function (e, i) { e.classList.toggle('on', i === n); }); } });
  }, { rootMargin: '-49% 0px -49% 0px' });
  bloklar.forEach(function (b) { orta.observe(b); });
  var dar = new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (!genis.matches && x.isIntersecting) x.target.classList.add('on'); });
  }, { threshold: .3 });
  ekranlar.forEach(function (e) { dar.observe(e); });

  var alt = document.querySelector('footer');
  alt.addEventListener('pointermove', function (e) {
    var r = alt.getBoundingClientRect();
    alt.style.setProperty('--x', e.clientX - r.left + 'px'); alt.style.setProperty('--y', e.clientY - r.top + 'px');
  });
})();

/* Kaydırma hareketleri */
(function () {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  var m = gsap.matchMedia();
  m.add('(prefers-reduced-motion: no-preference)', function () {
    gsap.to('.ilerleme', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });
    gsap.from('.maske > span', { yPercent: 115, duration: 1.1, ease: 'power4.out', stagger: .12 });
    gsap.from('.hakkimda p, .hero .wrap > .eylem', { opacity: 0, duration: .8, delay: .45, stagger: .12 });
    gsap.fromTo('.cerceve', { rotateX: 26, scale: .93 }, { rotateX: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '.sahne3d', start: 'top 92%', end: 'top 22%', scrub: .5 } });
    /* Bilgisayarlar dört yandan uçup yerine oturur */
    var W = Math.min(innerWidth, 1400), yonler = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    gsap.from('.pc', {
      x: function (i) { return yonler[i % 4][0] * W * .75 + gsap.utils.random(-160, 160); },
      y: function (i) { return yonler[i % 4][1] * 620 + gsap.utils.random(-160, 160); },
      rotation: function () { return gsap.utils.random(-200, 200); },
      scale: 1.7, opacity: 0, duration: .75, ease: 'back.out(1.15)',
      stagger: { each: .022, from: 'random' },
      scrollTrigger: { trigger: '#harita', start: 'top 66%', toggleActions: 'play none none reset' }
    });
    gsap.from('.gercek-gor', { x: 120, rotate: 9, ease: 'none', scrollTrigger: { trigger: '.gercek', start: 'top 95%', end: 'top 35%', scrub: .5 } });
    gsap.fromTo('.ucan-a', { y: 50 }, { y: -30, ease: 'none', scrollTrigger: { trigger: '.sahne3d', start: 'top bottom', end: 'bottom top', scrub: .8 } });
    gsap.fromTo('.ucan-b', { y: 60 }, { y: -40, ease: 'none', scrollTrigger: { trigger: '.sahne3d', start: 'top bottom', end: 'bottom top', scrub: 1.2 } });

    var p = document.querySelector('.murekkep'), metin = p.textContent;
    p.innerHTML = metin.split(' ').map(function (k) { return '<span>' + k + '</span>'; }).join(' ');
    gsap.fromTo(p.children, { opacity: .16 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 78%', end: 'bottom 48%', scrub: true } });

    document.querySelectorAll('[data-say]').forEach(function (e) {
      var o = { v: +e.dataset.say > 1000 ? 2024 : 0 };
      gsap.to(o, { v: +e.dataset.say, duration: 1.4, ease: 'power2.out', onUpdate: function () { e.textContent = Math.round(o.v); }, scrollTrigger: { trigger: e, start: 'top 88%' } });
    });
    gsap.from('.sayilar div', { '--c': 0, clipPath: 'inset(0 100% 0 0)', duration: 1.1, ease: 'power3.inOut', stagger: .12, scrollTrigger: { trigger: '.sayilar', start: 'top 88%' } });

    document.querySelectorAll('.cables path').forEach(function (y) {
      var u = y.getTotalLength();
      gsap.fromTo(y, { strokeDasharray: u, strokeDashoffset: u }, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut', delay: Math.random() * .3, scrollTrigger: { trigger: '.net', start: 'top 72%' } });
    });
    gsap.from('.vlans li', { opacity: 0, x: 24, duration: .6, delay: .7, stagger: .08, clearProps: 'all', scrollTrigger: { trigger: '.net', start: 'top 72%' } });

    gsap.fromTo('.otel-k', { clipPath: 'inset(12% 14% 12% 14% round 36px)' }, { clipPath: 'inset(0% 0% 0% 0% round 36px)', ease: 'none', scrollTrigger: { trigger: '.otel-k', start: 'top 95%', end: 'top 20%', scrub: .4 } });
    gsap.fromTo('.otel-k img', { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.otel-k', start: 'top bottom', end: 'bottom top', scrub: true } });

    /* Sertifikalar ortadaki desteden yerlerine dağılır */
    var deste = document.querySelector('.kartlar'), kart = gsap.utils.toArray('.kartlar li');
    gsap.from(kart, {
      x: function (i, k) { return deste.offsetWidth / 2 - k.offsetLeft + deste.offsetLeft - k.offsetWidth / 2; },
      y: function (i, k) { return Math.min(deste.offsetHeight / 2, 330) - k.offsetTop + deste.offsetTop - k.offsetHeight / 2; },
      rotation: function (i) { return (i - 4.5) * 5; }, scale: .8, duration: .85, ease: 'back.out(1.1)', stagger: { each: .06, from: 'end' },
      scrollTrigger: { trigger: deste, start: 'top 62%', toggleActions: 'play none none reset' }
    });

    var dev = document.querySelector('.dev-yazi');
    dev.innerHTML = Array.from(dev.textContent).map(function (h) { return '<span>' + h + '</span>'; }).join('');
    gsap.from(dev.children, { yPercent: 105, duration: .9, ease: 'power3.out', stagger: .045, scrollTrigger: { trigger: dev, start: 'top 96%' } });
  });
  if (document.fonts) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
