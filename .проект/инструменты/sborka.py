"""Сборка сайта. Запуск из корня проекта:  python3 .проект/инструменты/sborka.py

Что делает:
 1. В каждую английскую страницу (список PAGES ниже) подставляет общие шапку и подвал из .проект/страницы/
    (между метками SHAPKA:START/END и PODVAL:START/END), отмечает пункт меню текущей страницы и переключатель EN/DA.
 2. Из английских страниц и перевода assets/i18n/da.json делает датские страницы (папка da/).
 3. Скрытые страницы (HIDDEN, например koncepter/) переводит так же, но не включает в sitemap.xml.
 4. Пишет sitemap.xml и robots.txt.
Запускать после ЛЮБОЙ правки английской страницы, общей шапки/подвала или файла перевода.
Все адреса файлов на страницах пишутся от корня сайта (/assets/…), поэтому страница может лежать на любой глубине.
При смене адреса сайта: поменять BASE здесь и тот же адрес в <head> страниц.
Подробности: .проект/правила/структура-сайта.md"""
import json, pathlib, re, sys
from urllib.parse import quote

# ---------- НАСТРОЙКИ ----------
BASE = 'https://katjanorth.com/'    # адрес сайта, со слэшем в конце
LANG1, NAME1 = 'en', 'English'
LANG2, NAME2 = 'da', 'Dansk'
LOCALE2 = 'da_DK'
# Страницы: английский файл -> (адрес датской страницы внутри сайта, начало ключей заголовка и описания в da.json, пункт меню)
PAGES = {
    'index.html':                          ('da/',                       'meta',          'home'),
    'cases/index.html':                    ('da/cases/',                 'pm.cases',      'cases'),
    'cases/kitchens/index.html':           ('da/cases/kitchens/',        'pm.kitchens',   'cases'),
    'cases/ceramic-sale/index.html':       ('da/cases/ceramic-sale/',    'pm.ceramic',    'cases'),
    'cases/wear-your-strength/index.html': ('da/cases/wear-your-strength/', 'pm.wear',     'cases'),
    'cases/lego/index.html':               ('da/cases/lego/',            'pm.lego',       'cases'),
    'cases/carlsberg/index.html':          ('da/cases/carlsberg/',       'pm.carlsberg',  'cases'),
    'cases/nordhavn/index.html':           ('da/cases/nordhavn/',        'pm.nordhavn',   'cases'),
    'cases/200-years-of-dress/index.html': ('da/cases/200-years-of-dress/', 'pm.dress', 'cases'),
    'cases/iskrystal/index.html':          ('da/cases/iskrystal/',      'pm.iskrystal', 'cases'),
    '3d-studio/index.html':                ('da/3d-studio/',             'pm.studio',     'studio'),
    '3d-studio/pure-3d/index.html':        ('da/3d-studio/ren-3d/',      'pm.pure3d',     'studio'),
    'about/index.html':                    ('da/om-mig/',                'pm.about',      'about'),
    'contact/index.html':                  ('da/kontakt/',               'pm.contact',    'contact'),
    'privacy.html':                        ('da/privacy.html',           'privmeta',      None),
}
# Перенаправления: старые и короткие адреса (файл -> куда ведёт). Страницы создаются здесь, в sitemap их нет
REDIRECTS = {
    '3d-studio/homes/index.html': '/3d-studio/#homes',
    'da/3d-studio/bolig/index.html': '/da/3d-studio/#bolig',
    '3d-tur/index.html': '/cases/nordhavn/tour/?lang=da',     # короткий адрес для рекламы: тур на датском
    '3d-tour/index.html': '/cases/nordhavn/tour/?lang=en',    # на английском
}
ONLY_EN = ['404.html']              # страницы только на английском (шапка и подвал подставляются, датской копии нет, в sitemap нет)
# Скрытые страницы (на глубину папки ниже): переводятся, но НЕ попадают в sitemap.xml и в robots.txt не упоминаются
HIDDEN = {'koncepter/index.html': 'koncmeta'}
# --------------------------------
root = pathlib.Path('.')
da = json.loads((root / f'assets/i18n/{LANG2}.json').read_text(encoding='utf-8'))
esc = lambda t: t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
escq = lambda t: esc(t).replace('"', '&quot;')
problems, used, total = [], set(), 0
shapka = (root / '.проект/страницы/shapka.html').read_text(encoding='utf-8')
podval = (root / '.проект/страницы/podval.html').read_text(encoding='utf-8')

def url_of(f):                       # файл страницы -> адрес внутри сайта: 'cases/index.html' -> 'cases/'
    return '' if f == 'index.html' else (f[:-10] if f.endswith('/index.html') else f)
EN2DA = {'/' + url_of(f): '/' + d for f, (d, _, _) in PAGES.items()}
EN2DA.update({'/' + url_of(f): '/' + LANG2 + '/' + url_of(f) for f in HIDDEN})
EN2DA['/'] = '/' + LANG2 + '/'

def og_title(title):
    """Заголовок для превью в соцсетях: без хвоста «| Katja North» (и без начала «Katja North | »)."""
    return title.split(' | ', 1)[1] if title.startswith('Katja North | ') else title.split(' | ')[0]

def da_href(m):
    """Внутренние ссылки от корня (href="/cases/…") на датской странице ведут на датские страницы."""
    val = m.group(2)
    mm = re.match(r'(/[^?#]*)(.*)$', val, re.S)
    path, rest = mm.group(1), mm.group(2)
    new_path = EN2DA.get(path, path)
    if path == '/cases/iskrystal/experience/' and rest == '?lang=en': rest = '?lang=da'
    if path == '/cases/nordhavn/tour/' and rest == '?lang=en': rest = '?lang=da'      # тур один для обоих языков, язык задаёт параметр
    if new_path == '/da/3d-studio/' and rest == '#homes': rest = '#bolig'
    if new_path == '/da/om-mig/' and rest == '#process': rest = '#proces'      # на датской странице якорь называется #proces
    return m.group(1) + new_path + rest + m.group(3)

def lang_block(en_url, da_url, current):
    en_cur = ' aria-current="true"' if current == LANG1 else ''
    da_cur = ' aria-current="true"' if current == LANG2 else ''
    return (f'<!-- LANG:START -->\n      <a href="/{en_url}" lang="{LANG1}" hreflang="{LANG1}"{en_cur} aria-label="{NAME1}">{LANG1.upper()}</a>\n'
            f'      <a href="/{da_url}" lang="{LANG2}" hreflang="{LANG2}"{da_cur} aria-label="{NAME2}">{LANG2.upper()}</a>\n      <!-- LANG:END -->')

def inject(html, page, en_url, da_url, nav):
    """Подставляет общие шапку и подвал в английскую страницу и отмечает текущий пункт меню."""
    s = shapka
    s = re.sub(r'<!-- LANG:START -->.*?<!-- LANG:END -->', lambda m: lang_block(en_url, da_url, LANG1), s, flags=re.S)
    if nav:
        s = re.sub(r'(<a href="[^"]*" data-nav="' + nav + r'")', r'\1 aria-current="page"', s)
    s = re.sub(r' data-nav="\w+"', '', s)
    new, n1 = re.subn(r'<!-- SHAPKA:START -->.*?<!-- SHAPKA:END -->', lambda m: '<!-- SHAPKA:START -->\n' + s.rstrip() + '\n<!-- SHAPKA:END -->', html, flags=re.S)
    new, n2 = re.subn(r'<!-- PODVAL:START -->.*?<!-- PODVAL:END -->', lambda m: '<!-- PODVAL:START -->\n' + podval.rstrip() + '\n<!-- PODVAL:END -->', new, flags=re.S)
    if n1 != 1 or n2 != 1: problems.append(f'{page}: нет меток SHAPKA или PODVAL (по одной паре на страницу)')
    return new

def swap_titles(out, page):
    """Названия роликов: окно видео и читалки экрана (data-k), подписи картинок alt (data-i18n-alt), aria-label (data-i18n-aria) — на датском."""
    def swap_t(m):
        key = m.group(1); used.add(key)
        if key not in da: problems.append(f'{page}: нет перевода для ключа «{key}»'); return m.group(0)
        tt = escq(da[key])
        return f'data-title="{tt}" aria-label="{da["ui.play"]}{tt}"'
    out = re.sub(r'data-title="[^"]*" aria-label="Play video: [^"]*" data-k="([\w.]+)"', swap_t, out)
    def swap_attr(name):
        def f(m):
            key = m.group(2); used.add(key)
            if key not in da: problems.append(f'{page}: нет перевода для ключа «{key}»'); return m.group(0)
            return f'{name}="' + escq(da[key]) + '"' + m.group(1)
        return f
    out = re.sub(r'alt="[^"]*"(\s+data-i18n-alt="([\w.]+)")', swap_attr('alt'), out)
    out = re.sub(r'aria-label="[^"]*"(\s+data-i18n-aria="([\w.]+)")', swap_attr('aria-label'), out)
    return out

def translate_texts(html, page):
    keys = re.findall(r'data-i18n="([\w.]+)"', html)
    used.update(keys)
    def swap(m):
        key = m.group(3)
        if key not in da:
            problems.append(f'{page}: нет перевода для ключа «{key}»'); return m.group(0)
        return m.group(1) + esc(da[key]) + m.group(5)
    out = re.sub(r'(<(\w+)\b[^>]*\bdata-i18n="([\w.]+)"[^>]*>)(.*?)(</\2>)', swap, html, flags=re.S)
    def swap_ph(m):
        key = m.group(2); used.add(key)
        if key not in da: problems.append(f'{page}: нет перевода для ключа «{key}»'); return m.group(0)
        return 'placeholder="' + escq(da[key]) + '"' + m.group(1)
    out = re.sub(r'placeholder="[^"]*"(\s+data-i18n-ph="([\w.]+)")', swap_ph, out)
    return out, len(keys)

def sub(pattern, repl, text, page, required=True):
    new, n = re.subn(pattern, repl, text, count=1, flags=re.S)
    if n == 0 and required: problems.append(f'{page}: не найдено {pattern[:50]}')
    return new

# ---------- 1–2. обычные страницы ----------
for page, (da_url, meta, nav) in PAGES.items():
    html = (root / page).read_text(encoding='utf-8')
    en_url = url_of(page)
    html = inject(html, page, en_url, da_url, nav)
    (root / page).write_text(html, encoding='utf-8')            # английская страница с актуальными шапкой и подвалом
    out, n = translate_texts(html, page); total += n
    out = swap_titles(out, page)
    out = out.replace('iskrystal/cover-film.webp', 'iskrystal/cover-film-da.webp').replace('iskrystal/cover-reel.webp', 'iskrystal/cover-reel-da.webp')
    out = out.replace('covers/U9ZX_11K3Z4.webp', 'covers/U9ZX_11K3Z4-da.webp')     # обложка с датским текстом
    out = out.replace('covers/skiCRepiLbw.webp', 'covers/skiCRepiLbw-da.webp')     # обложка рилса о рекламе с датским текстом
    out = out.replace('EA4EBKUyPYM', 'BNsLKbaZcRA')                                 # туториал ISKRYSTAL: датское видео и обложка
    out = out.replace('zbLbqFWc2ok', 'QLLfDwQqn8o')                                 # making-of Carlsberg: датское видео и обложка
    out = out.replace('4DWWkZtSAsU', 'AWWbxc8jkUA')                                 # туториал о тигре: датское видео и обложка
    out = out.replace('covers/3-GZnMbAYVY.webp', 'covers/3-GZnMbAYVY-da.webp').replace('og/pure-3d.jpg', 'og/pure-3d-da.jpg')
    out = out.replace('Jekaterina_Rogaten_CV.pdf', 'Jekaterina_Rogaten_CV_DA.pdf')     # на датской странице — датское CV
    out = out.replace('aria-label="Play video: ', f'aria-label="{da["ui.play"]}')
    out = re.sub(r'(href=")(/[^"]*)(")', da_href, out)
    if page == 'about/index.html':          # датский якорь #proces; старый #process тоже работает
        out = out.replace('<section class="section" id="process">', '<span id="process"></span>\n  <section class="section" id="proces">')                                  # внутренние ссылки -> датские
    out = out.replace('proces-poster-en.jpg', 'proces-poster-da.jpg').replace('nordhavn/proces-en.', 'nordhavn/proces-da.')   # датское видео о процессе
    if page == '3d-studio/index.html':      # датский якорь #bolig
        out = out.replace('<section class="section" id="homes">', '<span id="homes"></span>\n  <section class="section" id="bolig">')
    title, descr = da[meta + '.title'], da[meta + '.description']
    for k in (meta + '.title', meta + '.description'): used.add(k)
    def ld_video(m):                        # разметка VideoObject на датской странице: название, описание, адрес и язык
        d = json.loads(m.group(2)); d.update(name=og_title(title), description=descr, url=BASE + da_url, inLanguage=LANG2)
        return m.group(1) + json.dumps(d, ensure_ascii=False) + m.group(3)
    out = re.sub(r'(<script type="application/ld\+json" data-video>)(.*?)(</script>)', ld_video, out, flags=re.S)
    out = sub(r'<html lang="' + LANG1 + '">', f'<html lang="{LANG2}">', out, page)
    out = sub(r'<title>.*?</title>', f'<title>{esc(title)}</title>', out, page)
    out = sub(r'(<meta name="description" content=")[^"]*', r'\g<1>' + escq(descr), out, page)
    out = sub(r'(<link rel="canonical" href=")[^"]*', r'\g<1>' + BASE + da_url, out, page)
    og = page != 'privacy.html'                              # превью для соцсетей есть у всех, кроме политики
    out = sub(r'(<meta property="og:title" content=")[^"]*', r'\g<1>' + escq(og_title(title)), out, page, og)
    out = sub(r'(<meta property="og:description" content=")[^"]*', r'\g<1>' + escq(descr), out, page, og)
    out = sub(r'(<meta property="og:locale" content=")[^"]*', r'\g<1>' + LOCALE2, out, page, og)
    out = sub(r'(<meta property="og:url" content=")[^"]*', r'\g<1>' + BASE + da_url, out, page, og)
    out = re.sub(r'<!-- LANG:START -->.*?<!-- LANG:END -->', lambda m: lang_block(en_url, da_url, LANG2), out, flags=re.S)
    if BASE not in html: problems.append(f'{page}: адрес BASE не совпадает с адресом в <head>')
    (root / da_url if da_url.endswith('.html') else root / da_url / 'index.html').parent.mkdir(parents=True, exist_ok=True)
    (root / da_url if da_url.endswith('.html') else root / da_url / 'index.html').write_text(out, encoding='utf-8')

# ---------- только английские страницы ----------
for page in ONLY_EN:
    html = (root / page).read_text(encoding='utf-8')
    html = inject(html, page, '', LANG2 + '/', None)
    (root / page).write_text(html, encoding='utf-8')

# ---------- 3. скрытые страницы ----------
for page, meta in HIDDEN.items():
    html = (root / page).read_text(encoding='utf-8')
    folder = page.rsplit('/', 1)[0] + '/'                   # koncepter/
    out, n = translate_texts(html, page); total += n
    out = swap_titles(out, page)
    out = out.replace('aria-label="Play video: ', f'aria-label="{da["ui.play"]}')
    title, descr = da[meta + '.title'], da[meta + '.description']
    out = re.sub(r'<html lang="' + LANG1 + '">', f'<html lang="{LANG2}">', out, count=1)
    out = re.sub(r'<title>.*?</title>', f'<title>{esc(title)}</title>', out, count=1, flags=re.S)
    out = re.sub(r'(<meta name="description" content=")[^"]*', r'\g<1>' + descr, out, count=1)
    out = re.sub(r'<!-- LANG:START -->.*?<!-- LANG:END -->',
                 f'<!-- LANG:START -->\n      <a href="../../{folder}" lang="{LANG1}" hreflang="{LANG1}" aria-label="{NAME1}">{LANG1.upper()}</a>\n'
                 f'      <a href="./" lang="{LANG2}" hreflang="{LANG2}" aria-current="true" aria-label="{NAME2}">{LANG2.upper()}</a>\n      <!-- LANG:END -->', out, count=1, flags=re.S)
    out = out.replace('"../assets/', '"../../assets/').replace('href="../"', 'href="../../"')
    out = re.sub(r'(href=")(/[^"]*)(")', da_href, out)
    if 'noindex' not in html: problems.append(f'{page}: нет <meta name="robots" content="noindex, nofollow">')
    (root / LANG2 / folder).mkdir(parents=True, exist_ok=True)
    (root / LANG2 / page).write_text(out, encoding='utf-8')

for k in da:
    if k not in used and not k.startswith(('meta.', 'privmeta.', 'koncmeta.', 'ui.', 'pm.')):
        problems.append(f'ключ «{k}» есть в {LANG2}.json, но не используется на страницах')
for k in used:
    pass

# ---------- перенаправления ----------
for page, target in REDIRECTS.items():
    lang = LANG2 if page.startswith(LANG2 + '/') or 'lang=' + LANG2 in target else LANG1
    (root / page).parent.mkdir(parents=True, exist_ok=True)
    (root / page).write_text(
        f'<!doctype html>\n<html lang="{lang}">\n<head>\n<meta charset="utf-8">\n<meta name="robots" content="noindex">\n'
        f'<title>Katja North</title>\n<script>location.replace("{target}");</script>\n'
        f'<meta http-equiv="refresh" content="0; url={target}">\n</head>\n<body><p><a href="{target}">Katja North →</a></p></body>\n</html>\n', encoding='utf-8')

# ---------- 4. sitemap и robots ----------
locs = [BASE + url_of(f) for f in PAGES] + [BASE + d for f, (d, _, _) in PAGES.items()]
(root / 'sitemap.xml').write_text(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + ''.join(f'  <url><loc>{u}</loc></url>\n' for u in locs) + '</urlset>\n', encoding='utf-8')
(root / 'robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {BASE}sitemap.xml\n', encoding='utf-8')

if problems:
    print('ЕСТЬ ЗАМЕЧАНИЯ:'); [print(' -', p) for p in problems]; sys.exit(1)
print(f'Готово: {len(PAGES)} страниц на каждом языке ({total} текстов), sitemap.xml ({len(locs)} адресов), robots.txt')
