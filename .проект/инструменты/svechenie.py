"""Подбирает цвет свечения для роликов на всех страницах (карточки работ, страницы кейсов, концепты). Запуск из корня проекта:

    python3 .проект/инструменты/svechenie.py

Для каждого <figure class="video …"> с обложкой берёт обложку assets/img/covers/<номер>.webp, находит её главный яркий цвет
и записывает в тег <figure> стиль style="--glow:R,G,B". CSS (style.css) рисует по нему тонкое свечение вокруг рамки ролика.
Безопасно запускать повторно (старые значения заменяются). Запускать после добавления или замены ролика, затем sborka.py.
Подробности: .проект/правила/ролики-портфолио.md"""
import colorsys, pathlib, re, sys
try:
    from PIL import Image
except ImportError:
    print('ОШИБКА: нет библиотеки Pillow: pip install pillow'); sys.exit(1)
root = pathlib.Path('.')
if not (root / 'index.html').exists(): print('ОШИБКА: запускайте из корня проекта (там, где index.html)'); sys.exit(1)

def glow(path):
    im = Image.open(path).convert('RGB').resize((48, 48))
    px = im.get_flattened_data() if hasattr(im, 'get_flattened_data') else im.getdata()
    sw = sr = sg = sb = 0.0
    for r, g, b in px:
        h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        w = (s * v) ** 2 if s > 0.2 and v > 0.25 else 0.0      # яркие насыщенные цвета важнее серых и тёмных
        sw += w; sr += w * r; sg += w * g; sb += w * b
    if sw == 0: r, g, b = 140, 162, 189                        # обложка почти серая — берём фирменный синий
    else: r, g, b = sr / sw, sg / sw, sb / sw
    h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
    s = min(max(s, 0.5), 0.9); v = min(max(v, 0.85), 1.0)      # свечение не должно быть ни блёклым, ни кричащим
    return ','.join(str(round(c * 255)) for c in colorsys.hsv_to_rgb(h, s, v))

n = 0
PAGES = [str(f) for f in sorted(root.glob('**/*.html')) if f.parts[0] not in ('da', '.git', 'материалы', '.проект') and f.name != '404.html']   # английские страницы, включая скрытые
for page in PAGES:
    p = root / page
    if not p.exists(): continue
    html = p.read_text(encoding='utf-8'); out = []; pos = 0
    for m in re.finditer(r'<figure((?: id="[^"]*")?) class="(video [^"]*)"((?: style="[^"]*")?)([^>]*)>', html):
        end = html.find('</figure>', m.end())
        cm = re.search(r'covers/([\w-]+)\.webp', html[m.end():end])
        if not cm or 'carousel-fig' in m.group(2): continue
        f = root / 'assets/img/covers' / f'{cm.group(1)}.webp'
        if not f.exists(): print('ВНИМАНИЕ: нет обложки', f); continue
        out.append(html[pos:m.start()]); out.append(f'<figure{m.group(1)} class="{m.group(2)}" style="--glow:{glow(f)}"{m.group(4)}>'); pos = m.end(); n += 1
    out.append(html[pos:]); p.write_text(''.join(out), encoding='utf-8')
print(f'Свечение записано для {n} роликов. Теперь: python3 .проект/инструменты/sborka.py')
