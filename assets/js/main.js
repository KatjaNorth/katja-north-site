// Меню, ролики YouTube по нажатию, ролик главного экрана, карточки работ и фильтр, форма обратной связи.
// Тексты: английский — на самих страницах, датский — в assets/i18n/da.json (папка da/ собирается командой сборки).
(function () {
  'use strict';

  var UI = {
    en: { play: 'Play video: ', caseMore: 'Details', caseLess: 'Hide details', close: 'Close video', carLabel: 'Maria in Wonderland: New Year project, slides', prev: 'Previous slide', next: 'Next slide', slide: 'Slide ', of: ' of ', carPlay: '\u25B6 Play', more: 'Read more', less: 'Show less', heroPlay: '\u25B6 Play', heroLabel: 'Play the showreel', menu: 'Menu', sending: 'Sending…', ask: 'I\u2019m interested in: ',
          ok: 'Thank you — your message has been sent.',
          err: 'Something went wrong. Please try again or write to me on LinkedIn.',
          req: 'Please fill in your name, a valid e-mail and a message.' },
    da: { play: 'Afspil video: ', caseMore: 'Detaljer', caseLess: 'Skjul detaljer', close: 'Luk video', carLabel: 'Maria in Wonderland: nytårsprojekt, slides', prev: 'Forrige slide', next: 'Næste slide', slide: 'Slide ', of: ' af ', carPlay: '\u25B6 Afspil', more: 'Læs mere', less: 'Vis mindre', heroPlay: '\u25B6 Afspil', heroLabel: 'Afspil showreel', menu: 'Menu', sending: 'Sender…', ask: 'Jeg er interesseret i: ',
          ok: 'Tak – din besked er sendt.',
          err: 'Noget gik galt. Prøv igen, eller skriv til mig på LinkedIn.',
          req: 'Udfyld venligst navn, en gyldig e-mail og en besked.' }
  };

  // Язык страницы берётся из <html lang="…">; если для него нет строк выше — используется первый язык в списке.
  var lang = UI[document.documentElement.lang] ? document.documentElement.lang : Object.keys(UI)[0];

  /* ---------- Меню ---------- */
  var btn = document.getElementById('menu-btn');
  var nav = document.getElementById('site-nav');
  function setOpen(open) {
    if (!nav || !btn) return;                                  // на скрытых страницах без меню
    nav.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (btn) btn.addEventListener('click', function () { setOpen(btn.getAttribute('aria-expanded') !== 'true'); });
  if (nav) nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  document.addEventListener('click', function (e) { if (!e.target.closest('.site-header')) setOpen(false); });
  var lastW = window.innerWidth;
  window.addEventListener('resize', function () {
    if (window.innerWidth !== lastW) { lastW = window.innerWidth; setOpen(false); }
  });

  var links = {};
  if (nav) nav.querySelectorAll('a[href^="#"]').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  if (nav && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        Object.keys(links).forEach(function (id) { links[id].classList.toggle('is-active', id === en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* ---------- Ролики: плеер YouTube загружается только по нажатию (в окне поверх страницы, см. ниже) ---------- */
  function buildPlayer(ytId, title) {
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + ytId + '?autoplay=1&rel=0&playsinline=1&cc_load_policy=0&enablejsapi=1&origin=' + encodeURIComponent(location.origin);
    f.title = title;
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    // Плеер сам включал субтитры YouTube поверх вшитых в ролик: просим выключить (кнопка «CC» остаётся, зритель может включить сам)
    var captionsOff = function () {
      try { f.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'setOption', args: ['captions', 'track', {}], id: 1, channel: 'widget' }), '*'); } catch (err) {}
    };
    f.addEventListener('load', function () {
      try { f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), '*'); } catch (err) {}
      [300, 1200, 3000, 6000].forEach(function (ms) { setTimeout(captionsOff, ms); });
    });
    return f;
  }
  document.addEventListener('click', function (e) {          // кадр любого ролика (Work, Process) открывает его в окне поверх страницы
    var b = e.target.closest('.play-btn');
    if (!b) return;
    openLightbox(b, b);
  });

  /* ---------- Услуги: пример открывается поверх страницы, закрывается крестиком; человек остаётся в разделе ---------- */
  var lb = null, lbOpener = null, lbCar = null;
  function closeLightbox() {
    if (!lb) return;
    lb.parentNode.removeChild(lb); lb = null; lbCar = null;     // вместе с окном удаляются плеер и видео — они останавливаются
    document.documentElement.classList.remove('lb-open');
    document.removeEventListener('keydown', lbKeys);
    if (lbOpener && lbOpener.focus) lbOpener.focus();
    lbOpener = null;
  }
  function lbKeys(e) {
    if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
    else if (lbCar && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); lbCar.go(lbCar.cur() + (e.key === 'ArrowRight' ? 1 : -1)); }
    else if (e.key === 'Tab' && lb) {                           // Tab ходит только по элементам окна
      var items = [].filter.call(lb.querySelectorAll('button:not([disabled]), .car-track'), function (el) { return el.offsetParent !== null; });
      if (!items.length) return;
      var i = items.indexOf(document.activeElement);
      e.preventDefault(); items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus();
    }
  }
  function showLightbox(content, label, opener) {
    closeLightbox();
    lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', label);
    var x = document.createElement('button'); x.type = 'button'; x.className = 'lb-close';
    x.setAttribute('aria-label', UI[lang].close); x.textContent = '\u00D7';
    lb.appendChild(content); lb.appendChild(x);
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target === x) closeLightbox(); });
    document.body.appendChild(lb);
    document.documentElement.classList.add('lb-open');
    document.addEventListener('keydown', lbKeys);
    lbOpener = opener; x.focus();
  }
  function openLightbox(btn, opener) {
    var tall = !!btn.closest('.video.tall');
    var title = btn.getAttribute('data-title');
    var frame = document.createElement('div'); frame.className = 'lb-frame ' + (tall ? 'tall' : 'wide');
    var cover = btn.querySelector('img');               // пока плеер грузится, вместо чёрного — обложка ролика
    if (cover) frame.style.background = '#000 url("' + cover.getAttribute('src') + '") center/cover no-repeat';
    var player = buildPlayer(btn.getAttribute('data-yt'), title);
    frame.classList.add('is-loading');                 // индикатор загрузки, пока плеер не готов
    var ready = function () { frame.classList.remove('is-loading'); };
    player.addEventListener('load', ready);
    setTimeout(ready, 8000);                           // на случай, если событие не придёт
    frame.appendChild(player);
    showLightbox(frame, title, opener);
  }
  function openCarouselLightbox(opener) {
    var src = document.querySelector('.carousel');
    if (!src) return;
    [].forEach.call(src.querySelectorAll('video'), function (v) { v.pause(); });
    var clone = src.cloneNode(true);                    // копия карусели из страницы; видео в ней грузятся заново
    [].forEach.call(clone.querySelectorAll('.car-play'), function (el) { el.parentNode.removeChild(el); });
    [].forEach.call(clone.querySelectorAll('video'), function (v) { v.removeAttribute('src'); });
    var box = document.createElement('div'); box.className = 'lb-carousel';
    var dots = document.createElement('div'); dots.className = 'car-dots';
    box.appendChild(clone); box.appendChild(dots);
    var cap = document.querySelector('#carousel figcaption strong');
    showLightbox(box, cap ? cap.textContent : '', opener);
    lbCar = initCarousel(clone, dots, true);
  }

  /* ---------- Ролик главного экрана: автозапуск без звука, 16:9 или 9:16 по положению экрана ---------- */
  var loop = document.querySelector('.hero-loop');
  if (loop) {
    var vid = loop.querySelector('video');
    var conn = navigator.connection || {};
    // экономия трафика или «меньше движения»: видео не грузим, пока человек сам не нажмёт «Play»
    var still = (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || conn.saveData === true;
    var started = !still;                      // true — видео можно грузить и запускать
    var portrait = window.matchMedia('(orientation: portrait)');
    var btn = document.createElement('button'); // «▶ Play»: показывается вместо автозапуска
    btn.type = 'button'; btn.className = 'hero-play'; btn.hidden = true;
    btn.textContent = UI[lang].heroPlay; btn.setAttribute('aria-label', UI[lang].heroLabel);
    loop.appendChild(btn);
    var run = function () {
      var p = vid.play();
      if (p && p.catch) p.catch(function () { btn.hidden = false; lift(true); });   // телефон запретил автозапуск (энергосбережение): кнопка Play и сразу текст
    };
    var pick = function () {
      var kind = portrait.matches ? 'tall' : 'wide';
      if (loop.getAttribute('data-kind') === kind) return;
      loop.setAttribute('data-kind', kind);
      vid.poster = loop.getAttribute('data-poster-' + kind);   // пока грузится — виден первый кадр
      if (!started) { btn.hidden = false; return; }
      vid.src = loop.getAttribute('data-' + kind);              // грузится только один файл
      run();
    };
    btn.addEventListener('click', function () {
      started = true; btn.hidden = true;
      if (!vid.getAttribute('src')) vid.src = loop.getAttribute('data-' + loop.getAttribute('data-kind'));
      run();
    });
    vid.addEventListener('playing', function () { btn.hidden = true; });
    // через 4 с после старта ролика (или сразу при экономии/«меньше движения») затемняем низ и показываем текст
    var heroEl = loop.closest('.hero');
    var lift = function (quick) { if (quick === true) heroEl.classList.add('quick'); heroEl.classList.remove('intro'); };   // quick — без плавного появления
    if (still) lift(true);
    else {
      vid.addEventListener('playing', function () { setTimeout(lift, 1500); }, { once: true });   // 1,5 с: пока идёт первый кадр шоурила (орёл)
      setTimeout(lift, 4000);                  // запасной вариант: ролик не запустился (медленная связь)
    }
    pick();
    if (portrait.addEventListener) portrait.addEventListener('change', pick);
    else if (portrait.addListener) portrait.addListener(pick);
  }

  /* ---------- «Ask about this»: ведёт на страницу Contact и готовит сообщение; на самой странице Contact заполняет форму ---------- */
  var lastAsk = '';
  function prefill(title) {
    var msg = document.getElementById('f-message'), subj = document.getElementById('f-subject');
    if (!msg) return false;
    var line = UI[lang].ask + title + '.\n';
    if (msg.value.trim() === '' || msg.value === lastAsk) { msg.value = line; lastAsk = line; }
    if (subj) subj.value = 'Project';
    return true;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-ask]');
    if (!a) return;
    var h = a.closest('li, article'); h = h && h.querySelector('h3');
    if (!h) return;
    var title = h.textContent.trim();
    if (prefill(title)) return;                                        // форма на этой же странице
    e.preventDefault();
    location.href = a.getAttribute('href') + '?ask=' + encodeURIComponent(title);   // без JS ссылка просто открывает Contact
  });
  (function () {                                                       // страница Contact, открытая по «Ask about this»
    var m = /[?&]ask=([^&#]*)/.exec(location.search);
    if (!m) return;
    var t = ''; try { t = decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (err) {}
    t = t.replace(/[\r\n]+/g, ' ').slice(0, 120).trim();
    if (t) prefill(t);
  })();

  /* ---------- Карточки работ: кликабельна вся карточка (кадр, название, подпись) ---------- */
  document.addEventListener('click', function (e) {
    var fig = e.target.closest('figure.work-card');
    if (!fig || e.target.closest('a, button')) return;
    var go = fig.querySelector('.case-go');
    if (go) { go.click(); return; }
    var pb = fig.querySelector('.play-btn');
    if (pb) pb.click();
  });

  /* ---------- Страница Cases: фильтр по категориям (адрес /cases/?cat=… сохраняется, без JS видны все работы) ---------- */
  (function () {
    var grid = document.getElementById('work-grid');
    var chips = [].slice.call(document.querySelectorAll('.filters .chip'));
    if (!grid || !chips.length) return;
    var cards = [].slice.call(grid.querySelectorAll('.work-card'));
    var car = document.getElementById('carousel');
    var known = chips.map(function (c) { return c.getAttribute('data-cat'); });
    function apply(cat) {
      if (known.indexOf(cat) < 0) cat = 'all';
      cards.forEach(function (c) {
        c.hidden = !(cat === 'all' || (' ' + c.getAttribute('data-cats') + ' ').indexOf(' ' + cat + ' ') >= 0);
      });
      if (car) car.hidden = !(cat === 'all' || cat === 'animation');       // карусель Maria in Wonderland — в «All» и «Animation»
      chips.forEach(function (c) {
        if (c.getAttribute('data-cat') === cat) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current');
      });
      return cat;
    }
    var m = /[?&]cat=([\w-]+)/.exec(location.search);
    apply(m ? m[1] : 'all');
    chips.forEach(function (c) {
      c.addEventListener('click', function (e) {
        e.preventDefault();
        var cat = apply(c.getAttribute('data-cat'));
        if (history.replaceState) history.replaceState(null, '', cat === 'all' ? location.pathname : location.pathname + '?cat=' + cat);
      });
    });
    if (location.hash === '#carousel' && car) car.hidden = false;
  })();

  /* ---------- Client work: описание кейса раскрывается кнопкой «Details» (без JS описания видны сразу) ---------- */
  (function () {
    var panels = [].slice.call(document.querySelectorAll('.case-panel'));
    if (!panels.length) return;
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var btns = panels.map(function (p) {
      var fig = p.parentNode.querySelector('.video');
      var b = document.createElement('button'); b.type = 'button'; b.className = 'case-toggle';
      b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', p.id); b.textContent = UI[lang].caseMore;
      fig.appendChild(b); p.hidden = true; return b;
    });
    panels.forEach(function (p, i) {
      btns[i].addEventListener('click', function () {
        var open = p.hidden;
        panels.forEach(function (q, k) { q.hidden = true; btns[k].setAttribute('aria-expanded', 'false'); btns[k].textContent = UI[lang].caseMore; });
        if (open) {
          p.hidden = false; btns[i].setAttribute('aria-expanded', 'true'); btns[i].textContent = UI[lang].caseLess;
          p.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
        }
      });
    });
  })();

  /* ---------- «Обо мне»: на узком экране середина текста сворачивается ---------- */
  var about = document.querySelector('.about');
  var toggle = document.getElementById('about-toggle');
  if (about && toggle) {
    about.classList.add('is-collapsible');
    toggle.hidden = false;
    toggle.textContent = UI[lang].more;
    toggle.addEventListener('click', function () {
      var open = about.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.textContent = open ? UI[lang].less : UI[lang].more;
    });
  }

  /* ---------- Карусель: слайды 4:5, видео играют только на видимом слайде ---------- */
  function initCarousel(car, dotsBox, always) {      // always — карусель в окне: она на виду сразу, наблюдатель не нужен
    var track = car.querySelector('.car-track'), slidesEl = [].slice.call(track.children);
    var prev = car.querySelector('.car-prev'), next = car.querySelector('.car-next');
    var dots = [];
    var cinfo = navigator.connection || {};
    var cstill = (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || cinfo.saveData === true;
    var cur = 0, inView = false, total = slidesEl.length;
    car.setAttribute('aria-label', UI[lang].carLabel + ' ' + total);
    prev.setAttribute('aria-label', UI[lang].prev); next.setAttribute('aria-label', UI[lang].next);
    slidesEl.forEach(function (s, i) {
      s.setAttribute('aria-label', UI[lang].slide + (i + 1) + UI[lang].of + total);
      var d = document.createElement('button'); d.type = 'button'; d.className = 'car-dot';
      d.setAttribute('aria-label', UI[lang].slide + (i + 1)); dotsBox.appendChild(d); dots.push(d);
      d.addEventListener('click', function () { go(i); });
      var v = s.querySelector('video');
      if (v) {
        var pb = document.createElement('button'); pb.type = 'button'; pb.className = 'car-play';
        pb.textContent = UI[lang].carPlay; pb.hidden = true; s.appendChild(pb);
        pb.addEventListener('click', function () { cstill = false; load(i); play(i); });
        v.addEventListener('playing', function () { pb.hidden = true; });
      }
    });
    function vid(i) { return slidesEl[i] ? slidesEl[i].querySelector('video') : null; }
    function load(i) { var v = vid(i); if (v && !v.getAttribute('src')) { v.src = v.getAttribute('data-src'); } }
    function play(i) {
      var v = vid(i); if (!v) return;
      var p = v.play(); if (p && p.catch) p.catch(function () { slidesEl[i].querySelector('.car-play').hidden = false; });
    }
    function show(i) {                                  // обновляет кнопки, точки и запускает видео нужного слайда
      cur = i;
      prev.disabled = i === 0; next.disabled = i === total - 1;
      dots.forEach(function (d, k) { d.setAttribute('aria-current', k === i ? 'true' : 'false'); });
      slidesEl.forEach(function (s, k) { var v = vid(k); if (v && k !== i) v.pause(); });
      if (!inView) return;
      load(i); load(i + 1);
      var cv = vid(i);
      if (cv) { if (cstill) slidesEl[i].querySelector('.car-play').hidden = false; else play(i); }
    }
    function go(i) {
      i = Math.max(0, Math.min(total - 1, i));
      track.scrollTo({ left: i * track.clientWidth, behavior: cstill ? 'auto' : 'smooth' });
    }
    var raf = 0;
    track.addEventListener('scroll', function () {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0; var i = Math.round(track.scrollLeft / track.clientWidth);
        if (i !== cur) show(i);
      });
    }, { passive: true });
    prev.addEventListener('click', function () { go(cur - 1); });
    next.addEventListener('click', function () { go(cur + 1); });
    if (always || !('IntersectionObserver' in window)) { inView = true; }
    else {
      new IntersectionObserver(function (en) {
        inView = en[0].isIntersecting; show(cur);
        if (!inView) slidesEl.forEach(function (s, k) { var v = vid(k); if (v) v.pause(); });
      }, { threshold: 0.4 }).observe(car);
    }
    show(0);
    return { go: go, cur: function () { return cur; } };
  }
  var mainCar = document.querySelector('.carousel');
  if (mainCar) initCarousel(mainCar, document.querySelector('.car-dots'), false);


  /* ---------- Плавное появление блоков при прокрутке (только прозрачность и сдвиг; без JS, при экономии и «меньше движения» всё видно сразу) ---------- */
  (function () {
    var cinfo2 = navigator.connection || {};
    var calm = (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || cinfo2.saveData === true;
    if (calm || !('IntersectionObserver' in window)) return;
    var sel = '.section .eyebrow, .section h2, .section .group-title, .section .lead, .services article, .section .video, .steps li, .do-list li, .bg-list li, .facts-2 > div, .process-lang, .process-note, .about-photo, .about-text > *, .socials li, .form';
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    var vh = window.innerHeight;
    [].forEach.call(document.querySelectorAll(sel), function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.92) return;                           // уже на экране или выше (страница открыта с якорем) — не прячем
      var idx = [].indexOf.call(el.parentNode.children, el);
      el.style.setProperty('--d', ((idx % 3) * 90) + 'ms');    // соседи в ряду появляются по очереди
      el.classList.add('reveal');
      io.observe(el);
    });
  })();

  /* ---------- Форма ---------- */
  var form = document.getElementById('contact-form');
  var status = document.getElementById('form-status');
  var send = document.getElementById('f-send');
  function say(kind, text) { if (!status) return; status.className = 'form-status ' + kind; status.textContent = text; }
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = false;
    ['f-name', 'f-email', 'f-message'].forEach(function (id) {
      var el = document.getElementById(id);
      var ok = el.value.trim() !== '' && el.checkValidity();
      el.classList.toggle('invalid', !ok);
      if (!ok) bad = true;
    });
    if (bad) { say('err', UI[lang].req); return; }
    send.disabled = true;
    say('', UI[lang].sending);
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        form.reset();
        say('ok', UI[lang].ok);
      })
      .catch(function (err) {
        // Сеть или блокировщик не дали отправить в фоне — отправляем обычным способом (откроется страница Formspree).
        if (err instanceof TypeError) { try { HTMLFormElement.prototype.submit.call(form); return; } catch (e) {} }
        say('err', UI[lang].err);
      })
      .then(function () { send.disabled = false; });
  });

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
