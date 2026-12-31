'use strict';
const by=id=>document.getElementById(id);
const copy={
caseback:['← Case','← Casen'],
dismiss:["Close","Luk","Закрыть окно"],duoCaption:["Bottle and presentation case","Flakon og æske","Флакон и коробка"],
formats:["Digital campaign","Digital kampagne","Цифровая кампания"],formatsTitle:["One identity, many formats","Én identitet, mange formater","Одна айдентика, разные форматы"],formatsBody:["Six banner layouts and three mobile stories. Designed as a coherent digital fragrance campaign.","Seks bannerformater og tre mobilstories. Udviklet som en sammenhængende digital duftkampagne.","Шесть форматов баннеров и три мобильных Stories. Единая визуальная концепция аромата."],
whiteStudio:['White studio','Hvidt studie','Белый студийный фон'],midnight:['Nordic Midnight','Nordisk midnat','Северная полночь'],crystalLight:['Crystal reflections','Krystalreflekser','Отражения кристалла'],presentationStudio:['Presentation studio','Præsentationsstudie','Презентационная съёмка'],
campaign:['Campaign','Kampagne','Кампания'],concept:['Independent fragrance concept / V5','Selvstændigt duftkoncept / V5','Авторский концепт аромата / V5'],campaignTitle:['The Essence of the North','Kulden har en duft','У холода есть аромат'],campaignBody:['A study of contrast: the cold clarity of ice and the warmth of skin. One locked 3D product, carried into two independent campaign visuals. This is a visual fragrance concept, not a perfume available for sale.','Et studie i kontraster: isens klare kulde og hudens varme. Én fast 3D-model i to selvstændige kampagnebilleder. Det er et visuelt duftkoncept, ikke en parfume til salg.','Контраст прозрачного льда и тепла кожи. Одна неизменная 3D-модель в двух рекламных образах. Это визуальная концепция, не аромат в продаже.'],iceCaption:['Glacial ice / 3D product composited into an AI-assisted environment','Gletsjeris / 3D-produkt i et AI-assisteret miljø','Лёд / 3D-флакон в AI-среде'],fashionCaption:['Cold crystal, warm skin / AI-assisted editorial with the same 3D product','Kold krystal, varm hud / AI-assisteret kampagnebillede med samme 3D-produkt','Холод кристалла, тепло кожи / AI-портрет с тем же 3D-флаконом'],commercial:['Commercial assets','Kommercielle materialer','Коммерческие материалы'],packTitle:['One product, every angle','Ét produkt, flere vinkler','Один продукт, разные ракурсы'],packBody:['White-background and alpha cutouts, 1800 × 1800 pixels. The front engraving is visible in reverse through the glass from the back; no second engraving is added.','Packshots på hvid baggrund og udklip med gennemsigtighed, 1800 × 1800 px. Den forreste gravering ses spejlvendt gennem glasset bagfra; der er ingen ekstra gravering.','Packshot на белом фоне и PNG с альфа-каналом, 1800 × 1800. Сзади передняя гравировка видна зеркально сквозь стекло; второй гравировки нет.'],rear:['Rear view','Bagfra','Вид сзади'],six:['6-second cut','6 sekunders version','Версия 6 секунд'],
stitch:['KN embroidery','KN-broderi','Вышивка KN'],
study:['Motion study  /  50 ml','Bevægelsesstudie  /  50 ml','Тест жидкости  /  50 мл'],
gravity:['One turn, two rhythms','Én vending, to rytmer','Два ритма одного поворота'],
flow:['The glass stops first. The liquid continues towards the neck. This separate FLIP test shows the turn at half speed over 56 frames.','Glasset standser først. Væsken fortsætter mod halsen. Denne separate FLIP-test viser bevægelsen i halv hastighed over 56 billeder.','Стекло уже остановилось, а жидкость ещё движется к горлышку. В этом отдельном тесте FLIP поворот показан с двукратным замедлением за 56 кадров.'],
macrofilm:['Glass and silver · 10 s','Glas og sølv · 10 sek.','Стекло и серебро · 10 с'],
insert:['Fitted tray','Indlæg','Ложемент'],
playbox:['Unboxing · 15 s','Udpakning · 15 sek.','Распаковка · 15 с'],
makingof:['Making of · 24 s','Bag om filmen · 24 sek.','Как это сделано · 24 с'],
short:['Reel · 15 s','Reel · 15 sek.','Рилс · 15 с'],
book:['Case study · PDF','Præsentation · PDF (EN)','Презентация · PDF (EN)'],
bottle:['Bottle','Flakon','Флакон'],light:['Light','Lys','Свет'],process:['Process','Proces','Процесс'],tag:['A northern light, held in glass.','Nordisk lys i glas.','Северный свет в стекле.'],watch:['Play film','Se filmen','Смотреть фильм'],enter:['Explore the bottle','Udforsk flakonen','Рассмотреть флакон'],
cut:['Cut like ice','Slebet som is','Огранка льда'],body:['A sharp shoulder on the left. A long diagonal across the base. As the bottle turns, midnight blue gives way to clear glass.','En skarp skulder til venstre. Et langt, skråt snit hen over bunden. Når flakonen drejer, glider midnatsblåt over i klart glas.','Острая грань на левом плече. Длинная диагональ у основания. При повороте флакона густая синева уступает место прозрачному стеклу.'],
drag:['Drag to turn the bottle. Open the 3D model and use Tilt or Flip bottle to watch the liquid settle. Lift the cap to try the spray.','Træk for at dreje flakonen. Åbn 3D-modellen, vip flakonen med skyderen, eller vend den på hovedet. Tag låget af for at prøve sprayen.','Проведи пальцем, чтобы повернуть флакон. Открой 3D-модель. Двигай ползунок «Наклон» или нажми «Перевернуть». Чтобы распылить аромат, сними крышку.'],
play:['Rotate','Drej','Вращать'],stop:['Pause','Pause','Пауза'],try:['Open 3D model','Åbn 3D-modellen','Открыть 3D-модель'],
lights:['Four northern moods','Fire stemninger fra nord','Четыре настроения Севера'],pair:['Show with box','Vis med æske','Показать с коробкой'],solo:['Bottle only','Kun flakon','Только флакон'],
pyramid:['Fragrance concept','Duftkoncept','Концепция аромата'],notes:['From frost to skin','Fra frost til hud','От инея к теплу кожи'],top:['Opening','Topnoter','Верхние ноты'],heart:['Heart','Hjertenoter','Сердце'],end:['Drydown','Bundnoter','База'],berg:['Bergamot, juniper','Bergamot, enebær','Бергамот, можжевельник'],iris:['Iris, white tea','Iris, hvid te','Ирис, белый чай'],wood:['Cedar, soft musk','Cedertræ, blød moskus','Кедр, мягкий мускус'],
box:['Presentation case','Indpakning','Упаковка'],unbox:['A first glimpse','Det første glimt','Первый взгляд'],card:['Slide to lift the cover. The bottle rests in midnight-blue velvet. On the silver satin loop, the KN monogram is stitched in navy thread.','Træk i skyderen for at løfte låget. Flakonen hviler i midnatsblåt fløjl. KN er broderet med mørkeblå tråd på den sølvfarvede satinstrop.','Передвинь ползунок, чтобы поднять крышку. Флакон стоит в тёмно-синем бархате. На серебристой атласной петельке синей нитью вышита монограмма KN.'],open:['Open box','Åbn æsken','Открыть'],close:['Close box','Luk æsken','Закрыть'],photo:['View studio image','Se studiebillede','Студийный кадр'],
same:['One shape, two views','Samme form, to visninger','Одна форма, два вида'],mesh:['The interactive model and the Blender render share 50 facets on the bottle and 31 on the cap. A 50 ml liquid volume sits inside a separate glass cavity.','Modellen og billedet fra Blender har de samme 50 facetter på flakonen og 31 på låget. Væsken er modelleret som et særskilt volumen på 50 ml.','У интерактивной модели и рендера Blender совпадают 50 граней корпуса и 31 грань крышки. Внутри стекла отдельным объёмом смоделированы 50 мл жидкости.'],
compare:['Slide across to compare the original model and the studio render. Switch on the facet lines to follow each cut.','Træk skyderen for at sammenligne modellen med studiebilledet. Vis kanterne for at følge hvert snit.','Передвигай ползунок, чтобы сравнить исходную модель и студийный рендер. Включи линии огранки и проследи за каждым ребром.'],front:['Front view','Forfra','Спереди'],angle:['Angled view','Skrå vinkel','Под углом'],wire:['Show facets','Vis facetter','Показать грани'],hide:['Hide facets','Skjul facetter','Скрыть грани'],
credits:['Independent fragrance concept by Katja North. Art direction, 3D product design and digital campaign.','Selvstændigt duftkoncept af Katja North. Art direction, produktdesign i 3D og digital kampagne.','Авторская концепция Katja North. Арт-дирекшн, 3D-дизайн продукта и цифровая кампания.'],back:['Back to top','Til toppen','Наверх']};
let lang=['en','da'].indexOf(new URLSearchParams(location.search).get('lang')||'en'),rotating=false,paired=false,lit=1,front=false,wire=false,timer,opening=0;
const words=k=>copy[k][Math.max(0,lang)],langs=[...document.querySelectorAll('.langs button')];
function labels(){by('rotate').textContent=words(rotating?'stop':'play');by('pack').textContent=words(paired?'solo':'pair');by('front').textContent=words(front?'angle':'front');by('wire').textContent=words(wire?'hide':'wire');by('unbox').textContent=words(opening? 'stop':+by('lid').value>=25?'close':'open')}
function translate(i){
 lang=Math.max(0,i);document.documentElement.lang=['en','da'][lang];langs.forEach((b,j)=>{b.classList.toggle('on',j===lang);b.setAttribute('aria-pressed',j===lang)});
 document.querySelectorAll('[data-t]').forEach(b=>b.textContent=words(b.dataset.t));labels();by('back-case').href=lang?'/da/cases/iskrystal/':'/cases/iskrystal/'
 by('lid').setAttribute('aria-label',words('playbox'));
 by('open').alt=words('box')+' · ISKRYSTAL 50 ml';
 by('close').setAttribute('aria-label',words('dismiss'));
}
langs.forEach((b,j)=>b.onclick=()=>translate(j));translate(lang);
const motionOK=!matchMedia('(prefers-reduced-motion: reduce)').matches;
const numbers=n=>String(n).padStart(2,'0');
function series(img,scrub,folder,count,repeat){
 const cache=[];let active=0,load=false;
 function preload(){
  if(load)return;load=true;let next=1;
  function one(){if(next>=count)return;const i=next++,p=cache[i]=new Image();p.onload=p.onerror=one;p.src=folder+'/'+numbers(i)+'.webp'}
  for(let i=0;i<5;i++)one()
 }
 if('IntersectionObserver' in window)new IntersectionObserver(e=>{if(e[0].isIntersecting)preload()},{rootMargin:'500px'}).observe(img);
 function set(n){
  preload();
  active=repeat?(Math.round(n)%count+count)%count:Math.max(0,Math.min(count-1,Math.round(n)));scrub.value=active;img.src=folder+'/'+numbers(active)+'.webp';
  if(repeat)by('deg').textContent=Math.round(active*360/count)+'°';else labels()
 }
 const freeze=()=>{if(repeat)stop();else {clearInterval(opening);opening=0;labels()}};
 let drag=null;
 img.onpointerdown=e=>{freeze();drag=[e.clientX,active];img.setPointerCapture(e.pointerId)};
 img.onpointermove=e=>{if(drag)set(drag[1]+(e.clientX-drag[0])*count/img.offsetWidth*(repeat?.73:1.3))};
 img.onpointerup=img.onpointercancel=img.onlostpointercapture=()=>drag=null;
 scrub.oninput=()=>{freeze();set(+scrub.value)};set.ready=i=>{preload();return i===0||!!cache[i]?.complete};return set;
}
const turn=series(by('turn'),by('wheel'),'spin',96,true),unbox=series(by('open'),by('lid'),'unveil',50,false);
function stop(){clearInterval(timer);rotating=false;labels()}
by('rotate').onclick=()=>{if(rotating)return stop();rotating=true;labels();timer=setInterval(()=>turn(+by('wheel').value+1),82)};
by('unbox').onclick=()=>{if(opening){clearInterval(opening);opening=0;labels();return}
 let direction=+by('lid').value>=25?-1:1;
 if(!motionOK)return unbox(direction===1?49:0);
 opening=setInterval(()=>{let i=+by('lid').value+direction;if(!unbox.ready(i))return;if(i<=0||i>=49){clearInterval(opening);opening=0}unbox(i)},98);labels()
 by('lid').setAttribute('aria-label',words('playbox'));
 by('open').alt=words('box')+' · ISKRYSTAL 50 ml';
 by('close').setAttribute('aria-label',words('dismiss'));
};
const opts=[...document.querySelectorAll('#options button')];function change(n){lit=n;opts.forEach((b,i)=>{b.classList.toggle('on',i===lit);b.setAttribute('aria-pressed',i===lit)});by('still').src='img/L'+numbers(1+2*lit+Number(paired))+'.webp';by('still').alt=opts[lit].textContent;labels()}
opts.forEach((b,i)=>b.onclick=()=>change(i));by('pack').onclick=()=>{paired=!paired;change(lit)};change(1);
by('wipe').oninput=e=>by('proof').style.setProperty('--split',e.target.value+'%');
by('front').onclick=()=>{front=!front;by('real').src=front?'img/Front.webp':'img/Studio.webp';paintStudy(front,wire);labels()};
by('wire').onclick=()=>{wire=!wire;paintStudy(front,wire);labels()};
const yt=id=>'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0&playsinline=1';
const modal=by('modal'),content=by('content');
function show(tag,src){clearInterval(opening);opening=0;stop();document.querySelector('#fluid video').pause();let el=document.createElement(tag);if(tag==='video'){el.setAttribute('controlsList','nodownload');el.setAttribute('disablePictureInPicture','');el.setAttribute('oncontextmenu','return false');el.controls=true;el.playsInline=true;el.autoplay=true}
 if(tag==='iframe'){el.title='ISKRYSTAL 3D';el.allowFullscreen=true;el.allow='autoplay; fullscreen; encrypted-media; picture-in-picture'}el.src=src;content.replaceChildren(el);modal.showModal()}
by('watch').onclick=()=>show('iframe',yt('cllUrSwf7Ds'));by('try').onclick=()=>show('iframe','explore-'+document.documentElement.lang+'.html?v=23');
by('viewPair').onclick=()=>show('img','img/Duo41.webp');
by('close').onclick=()=>modal.close();modal.onclose=()=>content.replaceChildren();
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInterval(opening);opening=0;stop()}});
if(motionOK){let pending=false;const hero=by('hero');function move(){pending=false;let r=Math.min(1,window.scrollY/hero.clientHeight);hero.querySelector('picture').style.transform='scale('+(1+.056*r)+')'}addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(move)}},{passive:true})}

by('moviebox').onclick=()=>show('video','Unveil_15.mp4');
by('bts').onclick=()=>show('video','Process_24.mp4');
by('reel').onclick=()=>show('iframe',yt('StHUzlwyrOU'));by('sixsec').onclick=()=>show('video','ISKRYSTAL_6s.mp4');

by('detailfilm').onclick=()=>show('video','ISKRYSTAL_Macro_10.mp4');by('insert').onclick=()=>show('img','img/Tray04.webp');

by('tabKN').onclick=()=>show('img','img/Satin04.webp');

for(const b of document.querySelectorAll(".digital-view")){b.onclick=()=>show("img",b.dataset.picture)}
