// Меню, ролики YouTube по нажатию, ролик главного экрана, карточки работ и фильтр, кнопка почты и нижняя полоса на телефоне.
// Тексты: английский — на самих страницах, датский — в assets/i18n/da.json (папка da/ собирается командой сборки).
(function () {
  'use strict';

  var UI = {
    en: { play: 'Play video: ', caseMore: 'Details', caseLess: 'Hide details', close: 'Close video', closeImg: 'Close', carLabel: 'Maria in Wonderland: New Year project, slides', prev: 'Previous slide', next: 'Next slide', slide: 'Slide ', of: ' of ', carPlay: '\u25B6 Play', more: 'Read more', less: 'Show less', heroPlay: '\u25B6 Play', heroLabel: 'Play the showreel', menu: 'Menu', copied: 'Copied', bgPause: 'Pause background video', bgPlay: 'Play background video', imgPrev: 'Previous image', imgNext: 'Next image', pdf: 'Download PDF' },
    da: { play: 'Afspil video: ', caseMore: 'Detaljer', caseLess: 'Skjul detaljer', close: 'Luk video', closeImg: 'Luk', carLabel: 'Maria in Wonderland: nytårsprojekt, slides', prev: 'Forrige slide', next: 'Næste slide', slide: 'Slide ', of: ' af ', carPlay: '\u25B6 Afspil', more: 'Læs mere', less: 'Vis mindre', heroPlay: '\u25B6 Afspil', heroLabel: 'Afspil showreel', menu: 'Menu', copied: 'Kopieret', bgPause: 'Sæt baggrundsvideo på pause', bgPlay: 'Afspil baggrundsvideo', imgPrev: 'Forrige billede', imgNext: 'Næste billede', pdf: 'Hent PDF' }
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
  /* Ролик играет прямо в карточке. Одновременно играет только один */
  function ytSay(f, data) { try { f.contentWindow.postMessage(JSON.stringify(data), '*'); } catch (err) {} }
  function pauseInline(except) {
    [].forEach.call(document.querySelectorAll('.inline-player, video[controls]'), function (p) {
      if (p === except) return;
      if (p.tagName === 'VIDEO') p.pause();
      else { p.setAttribute('data-wait', ''); ytSay(p, { event: 'command', func: 'pauseVideo', args: [], id: 1, channel: 'widget' }); }
    });
  }
  document.addEventListener('play', function (e) {           // свои mp4: запустили один — остальные на паузу
    if (e.target.tagName === 'VIDEO' && e.target.controls) pauseInline(e.target);
  }, true);
  window.addEventListener('message', function (e) {          // YouTube сообщает, что начал играть
    if (!/youtube(-nocookie)?\.com$/.test(e.origin)) return;
    var d; try { d = JSON.parse(e.data); } catch (err) { return; }
    if (!d || !d.info || d.info.playerState !== 1) return;
    [].forEach.call(document.querySelectorAll('iframe.inline-player'), function (f) {
      if (f.contentWindow !== e.source) return;
      // ещё не успел запуститься, а человек уже включил другой ролик — этот сразу на паузу
      if (f.hasAttribute('data-new') && f.hasAttribute('data-wait')) ytSay(f, { event: 'command', func: 'pauseVideo', args: [], id: 1, channel: 'widget' });
      else pauseInline(f);
      f.removeAttribute('data-new');
    });
  });
  // свои ролики (mp4): без кнопки «скачать», без картинки в картинке и без меню по правой кнопке
  function guardVideo(v) {
    v.setAttribute('controlsList', 'nodownload');
    v.setAttribute('disablePictureInPicture', '');
    v.setAttribute('oncontextmenu', 'return false');
    return v;
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.inline-play');
    if (!b) return;
    var box = b.parentNode, mp4 = b.getAttribute('data-mp4'), title = b.getAttribute('data-title'), img = b.querySelector('img'), p;
    if (mp4) {
      p = guardVideo(document.createElement('video'));
      p.controls = true; p.preload = 'none'; p.setAttribute('playsinline', ''); p.poster = img.getAttribute('src'); p.src = mp4;
    } else {
      p = buildPlayer(b.getAttribute('data-yt'), title);
      p.setAttribute('data-new', '');
    }
    p.classList.add('inline-player');
    var card = b.closest('.work-card');
    if (card) {
      card.classList.add('is-playing');
      if (b.getAttribute('data-yt') && img.getAttribute('height') > +img.getAttribute('width')) card.classList.add('is-vertical');
    }
    pauseInline(p);
    box.replaceChild(p, b);
    if (mp4) p.play().catch(function () {});
    p.focus({ preventScroll: true });
    var whole = card || box, r = whole.getBoundingClientRect();   // в кадре должны быть и ролик, и название с кнопкой
    if (r.top < 70 || r.bottom > window.innerHeight - 60) whole.scrollIntoView({ block: 'center' });
  });
  document.addEventListener('click', function (e) {          // кадр любого ролика (Work, Process) открывает его в окне поверх страницы
    var b = e.target.closest('.play-btn');
    if (!b || b.classList.contains('inline-play')) return;
    openLightbox(b, b);
  });

  /* ---------- Услуги: пример открывается поверх страницы, закрывается крестиком; человек остаётся в разделе ---------- */
  var lb = null, lbOpener = null, lbCar = null;
  // кнопка «назад» на телефоне закрывает окно, а не уводит со страницы: при открытии добавляем шаг в историю
  var lbPushed = false, lbSkipPop = false;
  window.addEventListener('popstate', function () {
    if (lbSkipPop) { lbSkipPop = false; return; }                // это наш собственный history.back() после закрытия
    if (lb) { lbPushed = false; closeLightbox(); }
  });
  function closeLightbox(keepHistory) {
    if (!lb) return;
    lb.parentNode.removeChild(lb); lb = null; lbCar = null;     // вместе с окном удаляются плеер и видео — они останавливаются
    document.documentElement.classList.remove('lb-open');
    document.removeEventListener('keydown', lbKeys);
    if (lbOpener && lbOpener.focus) lbOpener.focus();
    lbOpener = null;
    if (lbPushed && keepHistory !== true) { lbPushed = false; lbSkipPop = true; history.back(); }
  }
  function lbKeys(e) {
    if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
    else if (lbCar && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); lbCar.go(lbCar.cur() + (e.key === 'ArrowRight' ? 1 : -1)); }
    else if (e.key === 'Tab' && lb) {                           // Tab ходит только по элементам окна
      var items = [].filter.call(lb.querySelectorAll('button:not([disabled]), a[href], .car-track'), function (el) { return el.offsetParent !== null; });
      if (!items.length) return;
      var i = items.indexOf(document.activeElement);
      e.preventDefault(); items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus();
    }
  }
  function showLightbox(content, label, opener) {
    pauseInline();
    closeLightbox(true);
    lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', label);
    var x = document.createElement('button'); x.type = 'button'; x.className = 'lb-close';
    x.setAttribute('aria-label', UI[lang].close); x.textContent = '\u00D7';
    lb.appendChild(content); lb.appendChild(x);
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target === x) closeLightbox(); });
    document.body.appendChild(lb);
    if (!lbPushed) { history.pushState({ lb: 1 }, ''); lbPushed = true; }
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
    var mp4 = btn.getAttribute('data-mp4');            // свой файл (кейс Nordhavn): обычный плеер браузера; YouTube — через iframe
    var player;
    if (mp4) {
      player = guardVideo(document.createElement('video'));
      player.controls = true; player.autoplay = true; player.preload = 'metadata'; player.setAttribute('playsinline', '');
      if (cover) player.poster = cover.getAttribute('src');
      player.src = mp4;
      player.setAttribute('aria-label', title);
    } else { player = buildPlayer(btn.getAttribute('data-yt'), title); }
    frame.classList.add('is-loading');                 // индикатор загрузки, пока плеер не готов
    var ready = function () { frame.classList.remove('is-loading'); };
    player.addEventListener(mp4 ? 'loadeddata' : 'load', ready);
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
      if (p && p.catch) p.catch(function () { btn.hidden = false; });   // телефон запретил автозапуск (энергосбережение): кнопка Play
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
    var note = loop.querySelector('.hero-note');     // ссылка «3D project»: видна, пока на экране сцена Nordhavn (начало, конец склейки и обложка)
    if (note) {
      var mark = function () {
        var t = vid.currentTime || 0, d = vid.duration || 0;
        note.classList.toggle('is-off', !(t < +note.getAttribute('data-until-' + loop.getAttribute('data-kind')) || (d && t > d - 0.35)));
      };
      var tick = function () { mark(); if (!vid.paused) requestAnimationFrame(tick); };   // каждый кадр: плашка гаснет ровно со сменой сцены
      vid.addEventListener('playing', function () { requestAnimationFrame(tick); });
      ['timeupdate', 'seeked', 'emptied', 'loadedmetadata'].forEach(function (ev) { vid.addEventListener(ev, mark); });
      setTimeout(mark, 0);
    }
    pick();
    if (portrait.addEventListener) portrait.addEventListener('change', pick);
    else if (portrait.addListener) portrait.addListener(pick);
  }

  /* ---------- Карточки работ: нажатие на кадр запускает ролик ---------- */
  document.addEventListener('click', function (e) {
    var fig = e.target.closest('figure.work-card, .dir-film');
    if (!fig || e.target.closest('a, button, video, figcaption')) return;     // подпись карточки никуда не ведёт: на кейс — только кнопка
    var pb = fig.querySelector('.play-btn');
    if (pb) pb.click();
  });

  /* ---------- Карточки с видео: ряды одной высоты. Горизонтальное 16:9 + два вертикальных, три вертикальных или одно на всю ширину ---------- */
  var cardGrids = [].slice.call(document.querySelectorAll('.work-grid')), laidWidth = 0;
  // ширина к высоте: карусель 4:5, вертикальное 9:16, горизонтальное 16:9
  var isCar = function (c) { return !!c && c.classList.contains('carousel-card'); };
  var ratio = function (c) { return isCar(c) ? 4 / 5 : c.classList.contains('tall') ? 9 / 16 : 16 / 9; };
  // Cases на компьютере: карточки по порядку делятся на ряды одной высоты так, чтобы пустого места было меньше всего
  function justify(list, C, gap, put, tall) {                             // правило сетки: .проект/правила/сетка-видео.md
    // обычная высота — как в ряду «16:9 + два 9:16»; выше неё видео не растёт, даже если оно в ряду одно
    var max = Math.min(window.innerHeight * 0.6, window.innerHeight - 280, (C - 2 * gap) / (16 / 9 + 9 / 8));
    var best = [], next = [], n = list.length;
    var row = function (i, j) {
      var r = 0; for (var k = i; k < j; k++) r += ratio(list[k]);
      var h = Math.min(max, (C - gap * (j - i - 1)) / r);
      return { h: h, free: C - h * r - gap * (j - i - 1) };
    };
    best[n] = 0;
    for (var i = n - 1; i >= 0; i--) {
      best[i] = Infinity;
      for (var j = i + 1; j <= Math.min(n, i + 4); j++) {
        var four = j - i === 4;                                        // четыре в ряд — только вертикальные
        if (four && !list.slice(i, j).every(tall)) continue;
        if (list.slice(i, j).some(isCar) && list.slice(i, j).some(function (c) { return ratio(c) > 1; })) continue;   // карусель не делит ряд с горизонтальным: ряд стал бы ниже обычного
        var w = row(i, j), narrow = list.slice(i, j).some(function (c) { return ratio(c) < 1; });   // ряд только из горизонтальных можно сделать чуть ниже
        if (j > i + 1 && w.h < Math.min(narrow ? 290 : 250, max)) continue;
        // сначала как можно меньше неполных рядов, потом как можно меньше одиночных видео
        var cost = (w.free > 2 && !four ? 1e7 + (j === i + 1 ? 1e6 : 0) + w.free * w.free : 0) + best[j];
        if (cost <= best[i] + 1) { best[i] = cost; next[i] = j; }   // при равенстве длинный ряд идёт первым
      }
    }
    for (var a = 0; a < n; a = next[a]) {
      var cards = list.slice(a, next[a]), h = row(a, next[a]).h;
      put(cards, cards.map(function (c) { return h * ratio(c); }));   // неполный ряд стоит слева
      if (cards.length === 4) {                                       // четыре вертикальных: крайние по краям, просветы равные
        var free = Math.max(0, row(a, next[a]).free - 1);
        cards.forEach(function (c, i) { c.style.marginRight = i < 3 ? free / 3 + 'px' : '0'; });
      }
    }
  }
  function layoutCards() {
    cardGrids.forEach(function (grid) {
      var C = grid.clientWidth, desk = window.innerWidth >= 1024, gap = window.innerWidth >= 768 ? 24 : 16;
      if (!C) return;
      var vmax = window.innerHeight * (window.innerWidth <= 760 ? 0.6 : 0.75);
      var list = [].filter.call(grid.children, function (c) { return !c.hidden; });
      var tall = function (c) { return !!c && c.classList.contains('tall'); };
      var cols = desk ? 3 : 2;
      var tw = Math.min((C - (cols - 1) * gap) / cols, vmax * 9 / 16);   // ширина колонки вертикального ролика
      var put = function (row, widths) {
        var used = gap * (row.length - 1);
        row.forEach(function (c, i) {
          var w = Math.floor(widths[i] * 100) / 100; used += w;
          c.style.flex = '0 0 ' + w + 'px'; c.style.maxWidth = 'none'; c.style.marginRight = '0';
          c.classList.toggle('is-narrow', w < 250);
        });
        row[row.length - 1].style.marginRight = Math.max(0, C - used - 0.5) + 'px';   // следующая карточка начинает новый ряд
      };
      var center = function (row) {                                      // остаток ширины делим пополам
        var last = row[row.length - 1], free = parseFloat(last.style.marginRight) || 0;
        last.style.marginRight = free / 2 + 'px'; row[0].style.marginLeft = free / 2 + 'px';
      };
      list.forEach(function (c) { c.style.marginLeft = ''; });
      if (grid.id === 'work-grid' && window.innerWidth < 768) {          // Cases на телефоне: карточки друг под другом
        list.forEach(function (c) { put([c], [ratio(c) < 1 ? Math.min(C, vmax * ratio(c)) : C]); center([c]); });
        grid.classList.add('is-rows'); return;
      }
      if (grid.id === 'work-grid' && desk) { justify(list, C, gap, put, tall); grid.classList.add('is-rows'); return; }
      for (var i = 0; i < list.length;) {
        var three = list.slice(i, i + 3), talls = three.filter(tall).length;
        if (desk && three.length === 3 && talls === 2) {                 // 16:9 + 9:16 + 9:16: высота 144u у всех
          var u = Math.min((C - 2 * gap) / 418, vmax / 144);
          put(three, three.map(function (c) { return (tall(c) ? 81 : 256) * u; }));
          i += 3;
        } else if (ratio(list[i]) > 1) {
          put([list[i]], [C]); i += 1;
        } else {
          var row = [list[i]];
          while (row.length < cols && list[i + row.length] && ratio(list[i + row.length]) < 1) row.push(list[i + row.length]);
          var sum = row.reduce(function (a, c) { return a + ratio(c); }, 0);
          var rh = Math.min(tw * 16 / 9, (C - gap * (row.length - 1)) / sum);   // общая высота ряда
          put(row, row.map(function (c) { return row.length === 1 ? Math.min(rh * ratio(c), tw) : rh * ratio(c); }));   // одна в ряду — не шире обычной колонки
          i += row.length;
        }
      }
      grid.classList.add('is-rows');
    });
    laidWidth = window.innerWidth;
  }
  layoutCards();
  var laidHeight = window.innerHeight;
  window.addEventListener('resize', function () { if (window.innerWidth !== laidWidth || (window.innerWidth >= 1024 && window.innerHeight !== laidHeight)) { laidHeight = window.innerHeight; layoutCards(); } });   // на телефоне прячущаяся адресная строка ряды не дёргает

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
        c.hidden = !(cat === 'all' ? c.getAttribute('data-all') !== 'off' : (' ' + c.getAttribute('data-cats') + ' ').indexOf(' ' + cat + ' ') >= 0);
      });
      layoutCards();
      pauseInline();                                     // при смене фильтра ролик не должен играть «из-за кулис»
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
    toggle.textContent = UI[lang].more + ' ↓';
    toggle.addEventListener('click', function () {
      var open = about.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.textContent = open ? UI[lang].less + ' ↑' : UI[lang].more + ' ↓';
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
  // карточка-карусель: нажатие на слайд (или Enter) открывает её крупно поверх страницы
  var carCard = document.querySelector('.carousel-card .car-track');
  if (carCard) {
    var big = function (e) { if (!e.target.closest('button')) openCarouselLightbox(carCard); };
    carCard.addEventListener('click', big);
    carCard.addEventListener('keydown', function (e) { if (e.key === 'Enter') big(e); });
  }


  /* ---------- Плавное появление блоков при прокрутке (только прозрачность и сдвиг; без JS, при экономии и «меньше движения» всё видно сразу) ---------- */
  (function () {
    var cinfo2 = navigator.connection || {};
    var calm = (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || cinfo2.saveData === true;
    if (calm || !('IntersectionObserver' in window)) return;
    var sel = '.section .eyebrow, .section h2, .section .group-title, .section .lead, .services article, .get-grid li, .section .video, .steps li, .do-list li, .bg-list li, .facts-2 > div, .process-lang, .process-note, .about-photo, .about-text > *, .socials li, .form';
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px 15% 0px', threshold: 0 });   // появление начинается чуть ниже края экрана: при быстрой прокрутке нет пустот
    var vh = window.innerHeight;
    [].forEach.call(document.querySelectorAll(sel), function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < vh) return;                           // уже на экране или выше (страница открыта с якорем) — не прячем
      var idx = [].indexOf.call(el.parentNode.children, el);
      el.style.setProperty('--d', ((idx % 3) * 40) + 'ms');    // соседи в ряду появляются по очереди
      el.classList.add('reveal');
      io.observe(el);
    });
  })();

  /* ---------- Почта: нажатие открывает письмо (mailto) и копирует адрес; нижняя полоса на телефоне (Write to me / CV) ---------- */
  var toastEl, toastT;
  function toast(text) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'copy-toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite'); document.body.appendChild(toastEl); }
    toastEl.textContent = text; toastEl.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 1800);
  }
  function copyText(s) {
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(s).catch(function () {}); return true; } } catch (e) {}
    try {
      var ta = document.createElement('textarea'); ta.value = s; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.appendChild(ta); ta.select(); var ok = document.execCommand('copy'); document.body.removeChild(ta); return ok;
    } catch (e) { return false; }
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-copy]');
    if (!a) return;
    if (copyText(a.getAttribute('data-copy'))) toast(UI[lang].copied);      // письмо откроется само: ссылка mailto не отменяется
  });

  /* ---------- Кнопка, которая открывает ролик на странице (data-trigger="#id") ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-trigger]');
    if (!t) return;
    var b = document.querySelector(t.getAttribute('data-trigger') + ' .play-btn');
    if (b) openLightbox(b, t);
  });

  /* ---------- Галерея: картинка по нажатию открывается в окне со стрелками; без скрипта ссылка ведёт на саму картинку ---------- */
  function openZoom(a) {
    var g = a.getAttribute('data-zoom');
    var list = [].slice.call(document.querySelectorAll('a.zoom[data-zoom="' + g + '"]'));
    var n = list.indexOf(a);
    var box = document.createElement('div'); box.className = 'lb-zoom';
    var img = document.createElement('img'); img.className = 'lb-zoom-img'; img.alt = '';
    var cap = document.createElement('p'); cap.className = 'lb-cap';
    var count = document.createElement('p'); count.className = 'lb-count';
    box.appendChild(img); box.appendChild(cap);
    if (list.length > 1) box.appendChild(count);
    var pdf = a.getAttribute('data-pdf');              // под слайдами презентации — кнопка скачивания
    if (pdf) {
      var dl = document.createElement('a'); dl.className = 'btn btn-grad'; dl.href = pdf; dl.setAttribute('download', ''); dl.textContent = UI[lang].pdf;
      box.appendChild(dl);
    }
    // клик мимо картинки закрывает окно; на телефоне картинки листаются пальцем
    box.addEventListener('click', function (ev) { if (ev.target === box) closeLightbox(); });
    var x0 = null, y0 = 0;
    box.addEventListener('touchstart', function (ev) { x0 = ev.touches.length === 1 ? ev.touches[0].clientX : null; y0 = ev.touches[0].clientY; }, { passive: true });
    box.addEventListener('touchend', function (ev) {
      if (x0 === null || list.length < 2) return;
      var dx = ev.changedTouches[0].clientX - x0, dy = ev.changedTouches[0].clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(n + (dx < 0 ? 1 : -1));
    }, { passive: true });
    function show(k) {
      n = (k + list.length) % list.length;
      var el = list[n], im = el.querySelector('img'), txt = im ? im.getAttribute('alt') || '' : '';
      img.src = el.getAttribute('href'); img.alt = txt; cap.textContent = txt; count.textContent = (n + 1) + ' / ' + list.length;
    }
    function arrow(cls, label, glyph, d) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'lb-arrow ' + cls;
      b.setAttribute('aria-label', label); b.textContent = glyph;
      b.addEventListener('click', function (ev) { ev.stopPropagation(); show(n + d); });
      box.appendChild(b);
    }
    if (list.length > 1) { arrow('lb-prev', UI[lang].imgPrev, '\u2039', -1); arrow('lb-next', UI[lang].imgNext, '\u203A', 1); }
    var first = a.querySelector('img');
    showLightbox(box, first ? first.getAttribute('alt') || '' : '', a);
    lb.querySelector('.lb-close').setAttribute('aria-label', UI[lang].closeImg);
    lbCar = list.length > 1 ? { go: show, cur: function () { return n; } } : null;     // стрелки клавиатуры листают картинки
    show(n);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a.zoom');
    if (!a) return;
    e.preventDefault(); openZoom(a);
  });

  /* ---------- Фильм и Reel в одном окне с переключателем (карточка на 3D studio); без скрипта ссылка открывает файл фильма ---------- */
  function openFilm(a) {
    var box = document.createElement('div'); box.className = 'lb-film';
    var tabs = document.createElement('div'); tabs.className = 'lb-tabs';
    var frame = document.createElement('div');
    var video = guardVideo(document.createElement('video'));
    video.controls = true; video.autoplay = true; video.setAttribute('playsinline', '');
    frame.appendChild(video);
    var buttons = [['film', 'Film 16:9', 'wide'], ['reel', 'Reel 9:16', 'tall']].map(function (k) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = k[1];
      b.addEventListener('click', function () { pick(k); });
      tabs.appendChild(b); return b;
    });
    function pick(k) {
      frame.className = 'lb-frame ' + k[2];
      video.poster = a.getAttribute('data-' + k[0] + '-poster');
      video.src = a.getAttribute('data-' + k[0]);
      video.setAttribute('aria-label', k[1]);
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', b.textContent === k[1] ? 'true' : 'false'); });
      var p = video.play(); if (p && p.catch) p.catch(function () {});
    }
    box.appendChild(tabs); box.appendChild(frame);
    box.addEventListener('click', function (e) { if (e.target === box) closeLightbox(); });
    showLightbox(box, 'Nordhavn Residence', a);
    pick(['film', 'Film 16:9', 'wide']);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-film]');
    if (!a) return;
    e.preventDefault(); openFilm(a);
  });

  /* ---------- Короткие ролики-фон (3D studio): без звука, по кругу, только пока видны; при «меньше движения» или экономии трафика — только картинка ---------- */
  (function () {
    var vids = document.querySelectorAll('.loop-video');
    if (!vids.length) return;
    var conn = navigator.connection || {};
    var still = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '');
    if (still) return;                                   // остаётся постер, кнопки паузы не нужно
    [].forEach.call(vids, function (v) {
      var host = v.parentNode, userPaused = false, inView = true, loaded = false;
      var tg = document.createElement('button'); tg.type = 'button'; tg.className = 'loop-toggle';
      function label() { var on = !v.paused; tg.setAttribute('aria-label', on ? UI[lang].bgPause : UI[lang].bgPlay); tg.setAttribute('aria-pressed', on ? 'false' : 'true'); tg.classList.toggle('is-paused', !on); }
      function start() {
        if (!loaded) { v.src = v.getAttribute('data-src'); loaded = true; }
        var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); label();
      }
      tg.addEventListener('click', function () { if (v.paused) { userPaused = false; start(); } else { userPaused = true; v.pause(); label(); } });
      host.appendChild(tg); label();
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (en) {
          inView = en[0].isIntersecting;
          if (inView && !userPaused) start(); else if (!inView) { v.pause(); label(); }
        }, { threshold: 0.15 }).observe(host);
      } else { start(); }
    });
  })();

  /* ---------- Живое фото (главная и About): грузится, когда подходит к экрану; при «меньше движения» или экономии трафика — только постер ---------- */
  (function () {
    var vids = document.querySelectorAll('.about-live');
    if (!vids.length) return;
    var calmLive = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || (navigator.connection || {}).saveData === true;
    if (calmLive) return;
    function start(v) {
      v.muted = true;                             // без этого телефон может запретить автозапуск
      if (!v.getAttribute('src')) v.src = v.getAttribute('data-src');
      var p = v.play(); if (p && p.catch) p.catch(function () {});        // запрещён (энергосбережение) — виден постер
    }
    [].forEach.call(vids, function (v) {
      if (!('IntersectionObserver' in window)) { start(v); return; }
      new IntersectionObserver(function (en) { if (en[0].isIntersecting) start(v); else v.pause(); }, { rootMargin: '200px 0px' }).observe(v);
    });
  })();

  /* ---------- Слайдер «до / после» ---------- */
  [].forEach.call(document.querySelectorAll('.ba'), function (ba) {
    var r = ba.querySelector('.ba-range');
    if (!r) return;
    function set() { ba.style.setProperty('--pos', r.value + '%'); }
    r.addEventListener('input', set); set();
  });

  /* ---------- 3D-тур: если браузер не умеет WebGL 2, предупредить заранее (ссылка остаётся рабочей) ---------- */
  var warn = document.getElementById('tour-warn');
  if (warn) {
    var ok = false;
    try { ok = !!document.createElement('canvas').getContext('webgl2'); } catch (err) {}
    if (!ok) warn.hidden = false;
  }

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
