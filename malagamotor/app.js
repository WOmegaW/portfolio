/* Málaga Motor — интерфейс и тексты RU/ES/EN. Контент — в data.js (window.MM). Концепт, компания вымышлена. */
(function(){
'use strict';
var D = window.MM, $ = function(s,r){return (r||document).querySelector(s)}, $$ = function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
var FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
var NOINTRO = /nointro/.test(location.search) || RM;
var hasGsap = !!window.gsap && !!window.ScrollTrigger;
if(hasGsap) gsap.registerPlugin(ScrollTrigger);
if(RM) document.documentElement.classList.add('rm');
if(FINE) document.documentElement.classList.add('fine');
var SD = navigator.connection && navigator.connection.saveData; if(SD) document.documentElement.classList.add('sd');
// живые фоны: анимация идёт только пока секция видна
(function(){ var els=document.querySelectorAll('[data-live]'); if(!('IntersectionObserver' in window)){ for(var i=0;i<els.length;i++) els[i].classList.add('live'); return; }
  var io=new IntersectionObserver(function(es){ es.forEach(function(e){ e.target.classList.toggle('live',e.isIntersecting); }); },{rootMargin:'80px'});
  for(var j=0;j<els.length;j++) io.observe(els[j]); })();

var T = {
ru:{ n_route:'Маршрут', n_fleet:'Автопарк', n_book:'Бронь', n_terms:'Условия', n_rev:'Отзывы',
 h1a:'Выезжай', h1b:'в кадр', h_scene:'СЦЕНА 01 · ПОБЕРЕЖЬЕ', h_scroll:'листайте', h_sub:'Аренда авто в Малаге и на Коста-дель-Соль. Без депозита. Машина ждёт у выхода из аэропорта — как реквизит ждёт актёра.', h_cta1:'Забронировать', h_cta2:'Смотреть автопарк', h_credit:'Режиссёр маршрута — вы<br>Оператор — солнце · В ролях — 8 машин',
 r_kick:'Сцена I · Маршрут', r_title:'Одна дорога, пять сцен', r_lead:'Листайте вниз — машина проедет всё побережье от аэропорта до Эстепоны. Каждая остановка — наш офис или точка выдачи.', r_scene:'Сцена', km:'км',
 f_kick:'Сцена II · Автопарк', f_title:'Восемь кадров', f_hint:'Листайте →', f_all:'Все', f_type:'Тип', f_price:'Цена', p_any:'Любая', p_60:'до 60 €', p_100:'до 100 €', p_100p:'от 100 €',
 ty_city:'Город', ty_suv:'SUV', ty_sedan:'Седан', ty_coupe:'Купе', ty_sport:'Спорт', hp:'л.с.', s100:'0–100', seats:'мест', perday:'/сутки', pick:'Выбрать', empty:'Нет машин с такими фильтрами', of:'из', frame:'Кадр',
 b_kick:'Сцена III · Бронирование', b_title:'Ваш дубль', b_lead:'Выберите даты и способ получения — цена считается сразу, до последнего евро. Форма демонстрационная, ничего не отправляется.',
 b_car:'Машина', b_dates:'Даты', b_from:'Получение', b_to:'Возврат', b_pickup:'Где получить', b_extras:'Дополнительно', b_you:'Контакты', b_name:'Имя',
 pk_airport:'Аэропорт AGP', pk_airport_s:'Встретим у выхода · бесплатно', pk_hotel:'Ваш отель', pk_hotel_s:'Подадим к двери', pk_office:'Наш офис', pk_office_s:'Шесть городов · бесплатно',
 pl_airport:'Номер рейса', pl_hotel:'Название отеля', pl_office:'Офис', ph_airport:'например, FR 8412', ph_hotel:'например, Hotel Marbella Club',
 ex_child:'Детское кресло', ex_driver:'Второй водитель', ex_cover:'Полная страховка', exs_cover:'без франшизы',
 b_ticket:'Билет', b_total:'Итого', b_send:'Забронировать', b_demo:'Демо: данные никуда не отправляются, сервер не подключён.', d_day:['сутки','суток','суток'], b_again:'Новая бронь',
 l_base:'Аренда', l_disc:'Скидка за срок', l_deliv:'Доставка в отель', l_free:'бесплатно', l_extra:'доп.', vat_in:'в т.ч. IVA 21 %:',
 e_dates:'Укажите даты: возврат — позже получения.', e_name:'Введите имя.', e_mail:'Проверьте email.',
 ok_t:'Снято!', ok_p:'Дубль принят. Это демо: заявка никуда не ушла и ничего не списано.', ok_code:'Код', ok_car:'Машина', ok_when:'Даты', ok_where:'Получение', ok_sum:'Итого',
 t_kick:'Сцена IV · Условия', t_title:'Всё простыми словами', t_lead:'Без звёздочек и мелкого шрифта. Что написано здесь — то и в договоре.',
 v_kick:'Титры', v_title:'В ролях — наши гости', ft_big:'Конец.<br>До встречи<br>на дороге', ft_where:'Офисы', ft_talk:'Связь', ft_back:'← К списку работ', ft_legal:'Концепт, компания вымышлена',
 end:'Конец', endsub:'Спасибо, что смотрели', tm_marq:['Без депозита','Доставка к рейсу','Полный—полный','Безлимит км']},
es:{ n_route:'Ruta', n_fleet:'Flota', n_book:'Reserva', n_terms:'Condiciones', n_rev:'Opiniones',
 h1a:'Entra', h1b:'en plano', h_scene:'ESCENA 01 · COSTA', h_scroll:'desliza', h_sub:'Alquiler de coches en Málaga y la Costa del Sol. Sin depósito. El coche te espera a la salida del aeropuerto, como el atrezo espera al actor.', h_cta1:'Reservar', h_cta2:'Ver la flota', h_credit:'Director de ruta — tú<br>Fotografía — el sol · Reparto — 8 coches',
 r_kick:'Escena I · Ruta', r_title:'Una carretera, cinco escenas', r_lead:'Desliza hacia abajo: el coche recorre toda la costa, del aeropuerto a Estepona. Cada parada es una oficina o un punto de entrega.', r_scene:'Escena', km:'km',
 f_kick:'Escena II · Flota', f_title:'Ocho planos', f_hint:'Desliza →', f_all:'Todos', f_type:'Tipo', f_price:'Precio', p_any:'Cualquiera', p_60:'hasta 60 €', p_100:'hasta 100 €', p_100p:'desde 100 €',
 ty_city:'Ciudad', ty_suv:'SUV', ty_sedan:'Berlina', ty_coupe:'Coupé', ty_sport:'Deportivo', hp:'CV', s100:'0–100', seats:'plazas', perday:'/día', pick:'Elegir', empty:'No hay coches con esos filtros', of:'de', frame:'Plano',
 b_kick:'Escena III · Reserva', b_title:'Tu toma', b_lead:'Elige fechas y recogida: el precio se calcula al instante, hasta el último euro. El formulario es una demo, no se envía nada.',
 b_car:'Coche', b_dates:'Fechas', b_from:'Recogida', b_to:'Devolución', b_pickup:'Dónde recogerlo', b_extras:'Extras', b_you:'Contacto', b_name:'Nombre',
 pk_airport:'Aeropuerto AGP', pk_airport_s:'Te esperamos a la salida · gratis', pk_hotel:'Tu hotel', pk_hotel_s:'Lo llevamos a la puerta', pk_office:'Nuestra oficina', pk_office_s:'Seis ciudades · gratis',
 pl_airport:'Número de vuelo', pl_hotel:'Nombre del hotel', pl_office:'Oficina', ph_airport:'p. ej. FR 8412', ph_hotel:'p. ej. Hotel Marbella Club',
 ex_child:'Silla infantil', ex_driver:'Segundo conductor', ex_cover:'Seguro a todo riesgo', exs_cover:'sin franquicia',
 b_ticket:'Billete', b_total:'Total', b_send:'Reservar', b_demo:'Demo: los datos no se envían a ningún sitio, sin servidor.', d_day:['día','días','días'], b_again:'Nueva reserva',
 l_base:'Alquiler', l_disc:'Descuento por duración', l_deliv:'Entrega en hotel', l_free:'gratis', l_extra:'extra', vat_in:'IVA 21 % incl.:',
 e_dates:'Indica fechas: la devolución, después de la recogida.', e_name:'Escribe tu nombre.', e_mail:'Revisa el email.',
 ok_t:'¡Corten!', ok_p:'Toma aceptada. Es una demo: no se ha enviado nada ni se ha cobrado.', ok_code:'Código', ok_car:'Coche', ok_when:'Fechas', ok_where:'Recogida', ok_sum:'Total',
 t_kick:'Escena IV · Condiciones', t_title:'Todo en cristiano', t_lead:'Sin asteriscos ni letra pequeña. Lo que lees aquí es lo que firmas.',
 v_kick:'Créditos', v_title:'Reparto — nuestros clientes', ft_big:'Fin.<br>Nos vemos<br>en la carretera', ft_where:'Oficinas', ft_talk:'Contacto', ft_back:'← Lista de trabajos', ft_legal:'Concepto, empresa ficticia',
 end:'Fin', endsub:'Gracias por mirar', tm_marq:['Sin depósito','Entrega a tu vuelo','Lleno-lleno','Km ilimitados']},
en:{ n_route:'Route', n_fleet:'Fleet', n_book:'Book', n_terms:'Terms', n_rev:'Reviews',
 h1a:'Drive', h1b:'into frame', h_scene:'SCENE 01 · SEAFRONT', h_scroll:'scroll', h_sub:'Car rental in Málaga and on the Costa del Sol. No deposit. Your car waits at the airport exit, like a prop waits for its actor.', h_cta1:'Book now', h_cta2:'See the fleet', h_credit:'Route director — you<br>Cinematography — the sun · Starring — 8 cars',
 r_kick:'Scene I · Route', r_title:'One road, five scenes', r_lead:'Scroll down and the car drives the whole coast, from the airport to Estepona. Every stop is an office or a handover point.', r_scene:'Scene', km:'km',
 f_kick:'Scene II · Fleet', f_title:'Eight frames', f_hint:'Swipe →', f_all:'All', f_type:'Type', f_price:'Price', p_any:'Any', p_60:'up to €60', p_100:'up to €100', p_100p:'€100+',
 ty_city:'City', ty_suv:'SUV', ty_sedan:'Sedan', ty_coupe:'Coupé', ty_sport:'Sport', hp:'hp', s100:'0–100', seats:'seats', perday:'/day', pick:'Choose', empty:'No cars match these filters', of:'of', frame:'Frame',
 b_kick:'Scene III · Booking', b_title:'Your take', b_lead:'Pick dates and pickup: the price updates instantly, to the last euro. This form is a demo, nothing is sent.',
 b_car:'Car', b_dates:'Dates', b_from:'Pickup', b_to:'Return', b_pickup:'Where to collect', b_extras:'Extras', b_you:'Contact', b_name:'Name',
 pk_airport:'AGP airport', pk_airport_s:'Meet you at the exit · free', pk_hotel:'Your hotel', pk_hotel_s:'Delivered to the door', pk_office:'Our office', pk_office_s:'Six towns · free',
 pl_airport:'Flight number', pl_hotel:'Hotel name', pl_office:'Office', ph_airport:'e.g. FR 8412', ph_hotel:'e.g. Hotel Marbella Club',
 ex_child:'Child seat', ex_driver:'Second driver', ex_cover:'Full insurance', exs_cover:'zero excess',
 b_ticket:'Ticket', b_total:'Total', b_send:'Book now', b_demo:'Demo: nothing is sent anywhere, no server attached.', d_day:['day','days','days'], b_again:'New booking',
 l_base:'Rental', l_disc:'Long-rental discount', l_deliv:'Hotel delivery', l_free:'free', l_extra:'extra', vat_in:'incl. 21% VAT:',
 e_dates:'Pick dates: return must be after pickup.', e_name:'Enter your name.', e_mail:'Check the email.',
 ok_t:'That’s a wrap!', ok_p:'Take accepted. This is a demo: nothing was sent and nothing was charged.', ok_code:'Code', ok_car:'Car', ok_when:'Dates', ok_where:'Pickup', ok_sum:'Total',
 t_kick:'Scene IV · Terms', t_title:'Plain words', t_lead:'No asterisks, no small print. What you read here is what you sign.',
 v_kick:'Credits', v_title:'Starring — our guests', ft_big:'The end.<br>See you<br>on the road', ft_where:'Offices', ft_talk:'Contact', ft_back:'← Back to the works', ft_legal:'Concept, fictional company',
 end:'The end', endsub:'Thanks for watching', tm_marq:['No deposit','Delivery to your flight','Full-to-full','Unlimited km']},
uk:{ n_route:'Маршрут', n_fleet:'Автопарк', n_book:'Бронь', n_terms:'Умови', n_rev:'Відгуки',
 h1a:'Виїжджай', h1b:'в кадр', h_scene:'СЦЕНА 01 · УЗБЕРЕЖЖЯ', h_scroll:'гортайте', h_sub:'Оренда авто в Малазі та на Коста-дель-Соль. Без застави. Авто чекає біля виходу з аеропорту — як реквізит чекає на актора.', h_cta1:'Забронювати', h_cta2:'Дивитися автопарк', h_credit:'Режисер маршруту — ви<br>Оператор — сонце · У ролях — 8 авто',
 r_kick:'Сцена I · Маршрут', r_title:'Одна дорога, п’ять сцен', r_lead:'Гортайте вниз — авто проїде все узбережжя від аеропорту до Естепони. Кожна зупинка — наш офіс або пункт видачі.', r_scene:'Сцена', km:'км',
 f_kick:'Сцена II · Автопарк', f_title:'Вісім кадрів', f_hint:'Гортайте →', f_all:'Усі', f_type:'Тип', f_price:'Ціна', p_any:'Будь-яка', p_60:'до 60 €', p_100:'до 100 €', p_100p:'від 100 €',
 ty_city:'Місто', ty_suv:'SUV', ty_sedan:'Седан', ty_coupe:'Купе', ty_sport:'Спорт', hp:'к.с.', s100:'0–100', seats:'місць', perday:'/добу', pick:'Обрати', empty:'Немає авто за такими фільтрами', of:'з', frame:'Кадр',
 b_kick:'Сцена III · Бронювання', b_title:'Ваш дубль', b_lead:'Оберіть дати та спосіб отримання — ціна рахується одразу, до останнього євро. Форма демонстраційна, нічого не надсилається.',
 b_car:'Авто', b_dates:'Дати', b_from:'Отримання', b_to:'Повернення', b_pickup:'Де отримати', b_extras:'Додатково', b_you:'Контакти', b_name:'Ім’я',
 pk_airport:'Аеропорт AGP', pk_airport_s:'Зустрінемо біля виходу · безкоштовно', pk_hotel:'Ваш готель', pk_hotel_s:'Подамо до дверей', pk_office:'Наш офіс', pk_office_s:'Шість міст · безкоштовно',
 pl_airport:'Номер рейсу', pl_hotel:'Назва готелю', pl_office:'Офіс', ph_airport:'наприклад, FR 8412', ph_hotel:'наприклад, Hotel Marbella Club',
 ex_child:'Дитяче крісло', ex_driver:'Другий водій', ex_cover:'Повне страхування', exs_cover:'без франшизи',
 b_ticket:'Квиток', b_total:'Разом', b_send:'Забронювати', b_demo:'Демо: дані нікуди не надсилаються, сервер не підключено.', d_day:['доба','доби','діб'], b_again:'Нова бронь',
 l_base:'Оренда', l_disc:'Знижка за термін', l_deliv:'Доставка в готель', l_free:'безкоштовно', l_extra:'дод.', vat_in:'у т.ч. IVA 21 %:',
 e_dates:'Вкажіть дати: повернення — пізніше за отримання.', e_name:'Введіть ім’я.', e_mail:'Перевірте email.',
 ok_t:'Знято!', ok_p:'Дубль прийнято. Це демо: заявка нікуди не пішла і нічого не списано.', ok_code:'Код', ok_car:'Авто', ok_when:'Дати', ok_where:'Отримання', ok_sum:'Разом',
 t_kick:'Сцена IV · Умови', t_title:'Все простими словами', t_lead:'Без зірочок і дрібного шрифту. Що написано тут — те й у договорі.',
 v_kick:'Титри', v_title:'У ролях — наші гості', ft_big:'Кінець.<br>До зустрічі<br>на дорозі', ft_where:'Офіси', ft_talk:'Зв’язок', ft_back:'← До списку робіт', ft_legal:'Концепт, компанія вигадана',
 end:'Кінець', endsub:'Дякуємо, що дивилися', tm_marq:['Без застави','Доставка до рейсу','Повний—повний','Безліміт км']}
};
var LOC = {ru:'ru-RU',es:'es-ES',en:'en-GB',uk:'uk-UA'};
var lang = 'ru';
try{ lang = localStorage.getItem('mm.lang') || (function(n){ n=(n||'').slice(0,2); return n==='es'?'es':n==='uk'?'uk':'ru'; })(navigator.language); }catch(e){}
if(!T[lang]) lang='ru';
var t = function(k){ return T[lang][k]; };
var money = function(n){ return new Intl.NumberFormat(LOC[lang],{maximumFractionDigits:2}).format(Math.round(n*100)/100)+' €'; };
var dayWord = function(n){ var w=t('d_day'); if(lang!=='ru'&&lang!=='uk') return n===1?w[0]:w[1]; var a=n%10,b=n%100; return (a===1&&b!==11)?w[0]:(a>=2&&a<=4&&(b<10||b>=20))?w[1]:w[2]; };
var L = function(o){ return o[lang]; };

/* ---------- state ---------- */
var S = { car:'suv1', pickup:'airport', pval:{airport:'',hotel:'',office:'agp'}, extras:{}, ftype:'all', fprice:'any', routeStop:0, done:null };
var today = new Date(); today.setHours(0,0,0,0);
var iso = function(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
var addDays = function(d,n){ var x=new Date(d); x.setDate(x.getDate()+n); return x; };
var carById = function(id){ return D.fleet.filter(function(c){return c.id===id})[0]; };

/* ---------- static i18n ---------- */
function applyStatic(){
  document.documentElement.lang = lang;
  $$('[data-i]').forEach(function(e){ var v=t(e.getAttribute('data-i')); if(v!==undefined) e.innerHTML=v; });
  $('#h1a').textContent=t('h1a'); $('#h1b').textContent=t('h1b');
  $$('.lang button').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.lang===lang); });
  document.title = {ru:'Málaga Motor — аренда авто на Коста-дель-Соль',es:'Málaga Motor — alquiler de coches en la Costa del Sol',en:'Málaga Motor — car rental on the Costa del Sol',uk:'Málaga Motor — оренда авто на Коста-дель-Соль'}[lang];
  var AR={ru:['Меню','Язык','Машина'],es:['Menú','Idioma','Coche'],en:['Menu','Language','Car'],uk:['Меню','Мова','Авто']}[lang];
  $('#nav').setAttribute('aria-label',AR[0]); $('#burger').setAttribute('aria-label',AR[0]); $('.lang').setAttribute('aria-label',AR[1]); $('#bcar').setAttribute('aria-label',AR[2]);
  var MD={ru:'Концепт: аренда авто в Малаге и на Коста-дель-Соль. Без депозита, доставка к рейсу. Компания вымышлена.',es:'Concepto: alquiler de coches en Málaga y la Costa del Sol. Sin depósito, entrega a tu vuelo. Empresa ficticia.',en:'Concept: car rental in Málaga and on the Costa del Sol. No deposit, delivery to your flight. Fictional company.',uk:'Концепт: оренда авто в Малазі та на Коста-дель-Соль. Без застави, доставка до рейсу. Компанія вигадана.'}[lang];
  var md=document.querySelector('meta[name=description]'); if(md) md.setAttribute('content',MD);
  $('#lskip').textContent = {ru:'Пропустить ▸',es:'Saltar ▸',en:'Skip ▸',uk:'Пропустити ▸'}[lang];
  var m=$('#ticker'); var items=D.route.map(function(r){return L(r.name).split('·').pop().trim().toUpperCase()}).concat(t('tm_marq').map(function(x){return x.toUpperCase()}));
  items=items.map(function(x){return x==='AGP AIRPORT'||x==='AEROPUERTO AGP'||x==='АЭРОПОРТ AGP'||x==='АЕРОПОРТ AGP'?'AGP':x});
  var h=items.map(function(x){return '<span>'+x+'</span>'}).join(''); m.innerHTML=h+h;
}

/* ---------- route ---------- */
var R = {stops:[], total:0, fr:[], cur:0, target:0, shown:-1, st:null, active:-1};
var COAST='M1000,160 C940,170 870,185 800,215 C740,240 700,236 650,262 C600,288 560,312 500,318 C440,324 400,360 330,392 C260,424 190,470 110,478 L0,500';
var ROAD ='M1000,100 C950,108 920,112 870,120 C800,150 760,180 690,190 S600,250 540,270 S420,320 350,350 S210,420 130,440 L0,460';
function buildMap(){
  var NS='http://www.w3.org/2000/svg';
  $('#sea').setAttribute('d', COAST+' L0,560 L1000,560 Z');
  var c=$('#contours'); c.innerHTML='';
  for(var k=1;k<=6;k++){ var p=document.createElementNS(NS,'path'); p.setAttribute('d',COAST); p.setAttribute('class','contour'); p.setAttribute('transform','translate(0,'+(k*24)+')'); p.setAttribute('opacity',String(1-k*.13)); c.appendChild(p); }
  var m=$('#mtn'); var pts=[[60,130],[150,95],[240,150],[320,90],[420,130],[500,80],[590,140],[700,90],[790,60],[880,40],[120,230],[220,260],[330,220],[430,250],[540,180]], s='';
  pts.forEach(function(q){ s+='<path d="M'+(q[0]-26)+','+(q[1]+16)+' L'+q[0]+','+q[1]+' L'+(q[0]+26)+','+(q[1]+16)+' M'+(q[0]-12)+','+(q[1]+7)+' L'+(q[0]+4)+','+(q[1]+20)+'"/>'; });
  m.innerHTML=s;
  var base=$('#rbase'); base.setAttribute('d',ROAD); $('#rdraw').setAttribute('d',ROAD);
  R.total=base.getTotalLength();
  $('#rdraw').style.strokeDasharray=R.total; 
  R.stops=D.route.map(function(r,i){
    var best=0,bd=1e9; for(var l=0;l<=R.total;l+=2){ var q=base.getPointAtLength(l), d=(q.x-r.mx)*(q.x-r.mx)+(q.y-r.my)*(q.y-r.my); if(d<bd){bd=d;best=l;} }
    var pt=base.getPointAtLength(best); return {len:best,x:pt.x,y:pt.y};
  });
  R.fr=R.stops.map(function(s){return s.len/R.total});
  renderStops();
  var pr=$('#rprog'); pr.innerHTML='';
  D.route.forEach(function(r,i){ var b=document.createElement('button'); b.type='button'; b.addEventListener('click',function(){ gotoStop(i); }); pr.appendChild(b); });
  var ph=$('#rphotos'); $$('img',ph).forEach(function(i){i.remove()});
  D.route.forEach(function(r,i){ var im=new Image(); im.src='img/'+r.img+'.webp'; im.srcset='img/'+r.img+'.webp 800w, img/'+r.img+'-l.webp 1600w'; im.sizes='(max-width:899px) 100vw, 40vw'; im.alt=''; im.decoding='async'; ph.appendChild(im); });
}
function renderStops(){
  var g=$('#stops'); g.innerHTML='';
  D.route.forEach(function(r,i){
    var s=R.stops[i], name=L(r.name).split('·')[0].trim(); var first=i===0;
    var a=document.createElementNS('http://www.w3.org/2000/svg','g'); a.setAttribute('class','stop'+(i<=R.active?' on':'')); 
    var dx = first?-24:24, anchor = first?'end':'start', dy=-18; if(i===1){dx=-24;anchor='end';dy=-26;}
    a.innerHTML='<circle cx="'+s.x+'" cy="'+s.y+'" r="13"/><text x="'+(s.x+dx)+'" y="'+(s.y+dy)+'" text-anchor="'+anchor+'">'+name+'</text><text class="km" x="'+(s.x+dx)+'" y="'+(s.y+dy+26)+'" text-anchor="'+anchor+'">'+r.km+' '+t('km')+'</text>';
    g.appendChild(a);
  });
}
function mapProgress(p){ // p 0..1 -> путь 0..1 с «остановками»
  var seg=p*(D.route.length-1), i=Math.min(D.route.length-2,Math.floor(seg)), u=seg-i;
  var e=Math.max(0,Math.min(1,(u-.18)/.64)); e=e*e*(3-2*e);
  return R.fr[i]+(R.fr[i+1]-R.fr[i])*e;
}
function renderRoute(p, force){
  if(!R.total) return;
  var f=mapProgress(p), len=f*R.total, base=$('#rbase');
  var a=base.getPointAtLength(len), b=base.getPointAtLength(Math.min(R.total,len+3)), ang=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
  $('#mcar').setAttribute('transform','translate('+a.x+','+a.y+') rotate('+ang+') scale(1.35)');
  $('#rdraw').style.strokeDashoffset=R.total*(1-f);
  var idx=Math.round(p*(D.route.length-1));
  if(idx!==R.active||force){ var first=R.active<0; R.active=idx; setScene(idx, first||force); }
}
function setScene(i, instant){
  var r=D.route[i];
  $$('#rphotos img').forEach(function(im,k){ im.classList.toggle('on',k===i); });
  $$('#stops .stop').forEach(function(s,k){ s.classList.toggle('on',k<=i); });
  $$('#rprog button').forEach(function(b,k){ b.classList.toggle('on',k<=i); b.setAttribute('aria-label',(k+1)+'. '+L(D.route[k].name)); });
  $('#rno').textContent=i+1; $('#rtime').textContent=r.time; $('#rkm').textContent=r.km+' '+t('km');
  var n=$('#rname'), x=$('#rtext'); n.textContent=L(r.name); x.textContent=L(r.text);
  if(hasGsap&&!RM&&!instant) gsap.fromTo([n,x],{y:18,opacity:0},{y:0,opacity:1,duration:.5,stagger:.06,overwrite:true});
}
function gotoStop(i){
  var p=i/(D.route.length-1);
  if(R.st){ var y=R.st.start+(R.st.end-R.st.start)*p; window.scrollTo({top:y,behavior:RM?'auto':'smooth'}); }
  else { R.cur=R.target=p; renderRoute(p,true); }
}

/* ---------- fleet ---------- */
var TYPES=['all','city','suv','sedan','coupe','sport'], PRICES=['any','60','100','100p'];
function fleetList(){
  return D.fleet.filter(function(c){
    if(S.ftype!=='all'&&c.type!==S.ftype) return false;
    if(S.fprice==='60'&&c.price>60) return false;
    if(S.fprice==='100'&&c.price>100) return false;
    if(S.fprice==='100p'&&c.price<100) return false;
    return true;
  });
}
function renderChips(){
  var a=$('#ftype'); a.innerHTML='<small>'+t('f_type')+'</small>';
  TYPES.forEach(function(k){ var b=document.createElement('button'); b.type='button'; b.className='chip'; b.dataset.k=k; b.textContent=k==='all'?t('f_all'):t('ty_'+k); b.setAttribute('aria-pressed',S.ftype===k); b.addEventListener('click',function(){S.ftype=k; fleetChanged();}); a.appendChild(b); });
  var p=$('#fprice'); p.innerHTML='<small>'+t('f_price')+'</small>';
  PRICES.forEach(function(k){ var b=document.createElement('button'); b.type='button'; b.className='chip'; b.dataset.k=k; b.textContent=k==='any'?t('p_any'):t('p_'+k); b.setAttribute('aria-pressed',S.fprice===k); b.addEventListener('click',function(){S.fprice=k; fleetChanged();}); p.appendChild(b); });
}
var cio=null;
function renderFleet(){
  var list=fleetList(), tr=$('#track'); tr.innerHTML='';
  $('#fcount').textContent=list.length+' '+t('of')+' '+D.fleet.length;
  if(!list.length){ tr.innerHTML='<div class="empty">'+t('empty')+'</div>'; return; }
  list.forEach(function(c,i){
    var f=document.createElement('article'); f.className='frame'; f.dataset.id=c.id;
    f.innerHTML='<div class="ph"><img src="img/'+c.img+'.webp" srcset="img/'+c.img+'.webp 800w, img/'+c.img+'-l.webp 1600w" sizes="(max-width:899px) 82vw, 30vw" alt="'+c.name+' — '+L(c.cls)+'" loading="lazy" decoding="async"><span class="no">'+t('frame')+' '+String(D.fleet.indexOf(c)+1).padStart(2,'0')+'</span><span class="pr"><span data-n="'+c.price+'">'+(RM?c.price:0)+'</span> €<small>'+t('perday')+'</small></span></div>'+
    '<div class="cap"><h3 class="disp">'+c.name+'</h3><div class="cls">'+L(c.cls)+'</div><p class="note">'+L(c.note)+'</p>'+
    '<div class="specs"><div><b data-n="'+c.hp+'">'+(RM?c.hp:0)+'</b><span>'+t('hp')+'</span></div><div><b data-n="'+c.s100+'" data-d="1">'+(RM?c.s100.toFixed(1):'0.0')+'</b><span>'+t('s100')+'</span></div><div><b>'+c.seats+'</b><span>'+t('seats')+'</span></div><div><b>'+c.gear+'</b><span>'+(lang==='ru'?'КПП':lang==='uk'?'КПП':lang==='es'?'caja':'gear')+'</span></div></div></div>'+
    '<button type="button" class="btn pick">'+t('pick')+' →</button>';
    $('.pick',f).addEventListener('click',function(){ S.car=c.id; syncCar(); navTo('book'); });
    tr.appendChild(f);
  });
  if(cio) cio.disconnect();
  if(!RM && 'IntersectionObserver' in window){
    cio=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ count(e.target); cio.unobserve(e.target); } }); },{threshold:.4});
    $$('.frame').forEach(function(f){cio.observe(f)});
  }
}
function count(f){
  $$('[data-n]',f).forEach(function(n){
    var to=parseFloat(n.dataset.n), d=n.dataset.d, o={v:0};
    if(!hasGsap){ n.textContent=d?to.toFixed(1):to; return; }
    gsap.to(o,{v:to,duration:1.3,ease:'power2.out',onUpdate:function(){ n.textContent=d?o.v.toFixed(1):Math.round(o.v); },onComplete:function(){ n.textContent=d?to.toFixed(1):to; }});
  });
}

/* ---------- booking ---------- */
function calc(){
  var car=carById(S.car), from=new Date($('#dfrom').value), to=new Date($('#dto').value);
  var days=Math.round((to-from)/864e5); var ok=isFinite(days)&&days>=1;
  if(!ok) days=0;
  var lines=[], base=car.price*days, total=base;
  lines.push([car.name+' × '+days+' '+dayWord(days)+' · '+money(car.price), money(base)]);
  var disc=0; for(var i=0;i<D.discounts.length;i++){ if(days>=D.discounts[i].days){ disc=D.discounts[i].pct; break; } }
  if(disc){ var dv=-Math.round(base*disc)/100; lines.push([t('l_disc')+' −'+disc+' %', money(dv),'dis']); total+=dv; }
  D.extras.forEach(function(e){ if(S.extras[e.id]&&days){ var v=e.per*days; if(e.cap) v=Math.min(v,e.cap); lines.push([t('ex_'+e.id), money(v)]); total+=v; } });
  if(S.pickup==='hotel'){ var free=days>=5; lines.push([t('l_deliv'), free?t('l_free'):money(D.hotelFee), free?'dis':'']); if(!free) total+=D.hotelFee; }
  return {car:car,days:days,ok:ok,lines:lines,total:Math.max(0,total)};
}
var shownTotal=0;
function renderTicket(){
  var c=calc(); $('#timg').src='img/'+c.car.img+'.webp'; $('#tname').textContent=c.car.name; $('#tcls').textContent=L(c.car.cls);
  $('#tdays').textContent=c.days+' '+dayWord(c.days);
  $('#tlines').innerHTML=c.lines.map(function(l){return '<div class="'+(l[2]||'')+'"><span>'+l[0]+'</span><span>'+l[1]+'</span></div>'}).join('');
  var tot=$('#ttotal'); var from=shownTotal; shownTotal=c.total;
  if(hasGsap&&!RM){ var o={v:from}; gsap.to(o,{v:c.total,duration:.45,ease:'power2.out',overwrite:'auto',onUpdate:function(){tot.textContent=money(o.v)},onComplete:function(){tot.textContent=money(c.total)}}); } else tot.textContent=money(c.total);
  $('#tvat').textContent=t('vat_in')+' '+money(c.total-c.total/(1+D.vat));
  return c;
}
function renderBookForm(){
  var s=$('#bcar'); s.innerHTML=D.fleet.map(function(c){return '<option value="'+c.id+'">'+c.name+' — '+L(c.cls)+' — '+c.price+' €</option>'}).join(''); s.value=S.car;
  var pk=$('#pickups'); pk.innerHTML=['airport','hotel','office'].map(function(k){ return '<label class="opt"><input type="radio" name="pickup" value="'+k+'"'+(S.pickup===k?' checked':'')+'><span><b>'+t('pk_'+k)+'</b><small>'+t('pk_'+k+'_s')+'</small></span></label>'; }).join('');
  $$('input',pk).forEach(function(i){ i.addEventListener('change',function(){ S.pickup=i.value; renderPickupField(); renderTicket(); }); });
  renderPickupField();
  $('#extras').innerHTML=D.extras.map(function(e){ return '<label class="opt"><input type="checkbox" data-x="'+e.id+'"'+(S.extras[e.id]?' checked':'')+'><span><b>'+t('ex_'+e.id)+(e.id==='cover'?' <small>'+t('exs_cover')+'</small>':'')+'</b><em>+'+money(e.per)+t('perday')+'</em></span></label>'; }).join('');
  $$('#extras input').forEach(function(i){ i.addEventListener('change',function(){ S.extras[i.dataset.x]=i.checked; renderTicket(); }); });
}
function renderPickupField(){
  var k=S.pickup, w=$('#pwrap'); $('#plab').textContent=t('pl_'+k);
  if(k==='office'){ w.innerHTML='<select id="pfield">'+D.offices.map(function(o){return '<option value="'+o.id+'">'+o.name+'</option>'}).join('')+'</select>'; }
  else w.innerHTML='<input id="pfield" placeholder="'+t('ph_'+k)+'" autocomplete="off">';
  var f=$('#pfield'); f.value=S.pval[k]||(k==='office'?'agp':''); f.addEventListener('input',function(){S.pval[k]=f.value}); f.addEventListener('change',function(){S.pval[k]=f.value});
}
function syncCar(){ $('#bcar').value=S.car; renderTicket(); }
function setDates(){
  var f=$('#dfrom'), tt=$('#dto'); f.min=iso(today);
  if(!f.value) f.value=iso(addDays(today,7)); if(!tt.value) tt.value=iso(addDays(today,14));
  tt.min=iso(addDays(new Date(f.value||today),1));
}
function onDates(e){
  var f=$('#dfrom'), tt=$('#dto'); 
  if(e&&e.target===f&&f.value&&(!tt.value||new Date(tt.value)<=new Date(f.value))) tt.value=iso(addDays(new Date(f.value),3));
  if(f.value) tt.min=iso(addDays(new Date(f.value),1));
  var c=calc(); $('#derr').textContent=c.ok?'':t('e_dates'); f.classList.toggle('bad',!c.ok); tt.classList.toggle('bad',!c.ok); renderTicket();
}
function submitBook(e){
  e.preventDefault();
  var c=calc(), ok=true, name=$('#uname').value.trim(), mail=$('#umail').value.trim(), msg=[];
  if(!c.ok){ $('#derr').textContent=t('e_dates'); ok=false; }
  $('#uname').classList.toggle('bad',!name); $('#umail').classList.toggle('bad',!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(mail));
  if(!name) msg.push(t('e_name')); if(!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(mail)) msg.push(t('e_mail'));
  $('#uerr').textContent=msg.join(' ');
  if(msg.length) ok=false;
  if(!ok){ var bad=$('.bad'); if(bad) bad.focus(); return; }
  S.done={code:'MM-'+(1000+Math.floor(Math.random()*9000)), car:c.car.name, f:$('#dfrom').value, t:$('#dto').value, where:t('pk_'+S.pickup)+(S.pval[S.pickup]&&S.pickup!=='office'?' · '+S.pval[S.pickup]:S.pickup==='office'?' · '+D.offices.filter(function(o){return o.id===$('#pfield').value})[0].name:''), sum:money(c.total)};
  renderDone();
}
function renderDone(){
  var d=S.done; $('#tmain').style.display=d?'none':''; $('#done').classList.toggle('show',!!d);
  if(!d) return;
  $('#dtitle').textContent=t('ok_t'); $('#dtext').textContent=t('ok_p');
  $('#ddl').innerHTML='<dt>'+t('ok_code')+'</dt><dd>'+d.code+'</dd><dt>'+t('ok_car')+'</dt><dd>'+d.car+'</dd><dt>'+t('ok_when')+'</dt><dd>'+d.f+' → '+d.t+'</dd><dt>'+t('ok_where')+'</dt><dd>'+d.where+'</dd><dt>'+t('ok_sum')+'</dt><dd>'+d.sum+'</dd>';
  if(!RM) $('#ticket').scrollIntoView({block:'center',behavior:'smooth'});
}

/* ---------- terms / credits ---------- */
function renderTerms(){
  $('#termsgrid').innerHTML=D.terms.map(function(x){ return '<div class="term"><div class="n">'+x.n+'</div><h3>'+L(x.t)+'</h3><p>'+L(x.d)+'</p></div>'; }).join('');
}
function renderCredits(){
  $('#credroll').innerHTML=D.reviews.map(function(r){ return '<div class="crow"><div class="role">'+L(r.role)+'</div><div class="who">'+r.who+'</div><div class="st" aria-label="'+r.stars+'/5">'+'★'.repeat(r.stars)+'<span style="opacity:.3">'+'★'.repeat(5-r.stars)+'</span></div><p>«'+L(r.q)+'»</p></div>'; }).join('')+
  '<div class="cred-end" id="credend">'+t('end')+'<small>'+t('endsub')+'</small></div>';
}

/* ---------- navigation ---------- */
var STS={};
function navTo(id){
  closeMenu();
  var st=STS[id], y;
  if(st) y=st.start-((id==='book'||id==='terms')?72:0); else { var e=document.getElementById(id); y=e.getBoundingClientRect().top+scrollY - (id==='hero'?0:0); }
  if(id==='book'||id==='terms'||id==='footer') y-= 0;
  window.scrollTo({top:Math.max(0,y),behavior:RM?'auto':'smooth'});
}
function closeMenu(){ document.body.classList.remove('menu-open'); $('#burger').setAttribute('aria-expanded','false'); if(!introRunning) document.body.classList.remove('lock'); }

/* ---------- scroll setup ---------- */
var ctx=null, wasDesk=null;
function setup(){
  if(!hasGsap) return;
  if(ctx) ctx.revert();
  STS={}; R.st=null;
  var desk=innerWidth>=900; wasDesk=desk;
  ctx=gsap.context(function(){
    var ST=ScrollTrigger;
    if(!RM){
      gsap.to('#herobg',{yPercent:14,ease:'none',scrollTrigger:{trigger:'#hero',start:'top top',end:'bottom top',scrub:true}});
      gsap.to('.hero-in',{y:-90,opacity:.2,ease:'none',scrollTrigger:{trigger:'#hero',start:'top top',end:'bottom top',scrub:true}});
      gsap.to('#sun',{y:260,scale:1.5,ease:'none',scrollTrigger:{trigger:'#hero',start:'top top',end:'bottom top',scrub:true}});
      gsap.fromTo('#wide img',{yPercent:-7},{yPercent:7,ease:'none',scrollTrigger:{trigger:'#wide',start:'top bottom',end:'bottom top',scrub:true}});
      // route
      STS.hero=ST.create({trigger:'#hero',start:'top top',end:'bottom top'});
      R.st=STS.route=ST.create({trigger:'#routepin',start:'top top',end:function(){return '+='+Math.round(innerHeight*(desk?2.8:2.6))},pin:true,anticipatePin:1,invalidateOnRefresh:true,
        onUpdate:function(s){ R.target=s.progress; }});
      // fleet
      var dist=function(){ var tr=$('#track'); return Math.max(0,tr.scrollWidth-innerWidth); };
      if(desk){
        var fa=gsap.to('#track',{x:function(){return -dist()},ease:'none'});
        STS.fleet=ST.create({trigger:'#fleetpin',start:'top top',end:function(){return '+='+Math.max(1,Math.round(dist()*.75))},pin:true,anticipatePin:1,scrub:.4,animation:fa,invalidateOnRefresh:true,
          onUpdate:function(s){ $('#fbar').style.transform='scaleX('+s.progress+')'; }});
      } else {
        STS.fleet=ST.create({trigger:'#fleet',start:'top top',end:'bottom top'});
        var strip=$('#strip'); strip.onscroll=function(){ var m=strip.scrollWidth-strip.clientWidth; $('#fbar').style.transform='scaleX('+(m>0?strip.scrollLeft/m:0)+')'; };
      }
      // credits
      var roll=$('#credroll');
      var yEnd=function(){ var e=$('#credend'); return innerHeight/2-(e.offsetTop+e.offsetHeight/2); };
      var yStart=function(){ var t=$('.cred-title'); return t.offsetTop+t.offsetHeight+24; };
      var ca=gsap.fromTo(roll,{y:yStart},{y:yEnd,ease:'none'});
      gsap.to('.cred-title',{opacity:0,y:-20,ease:'none',scrollTrigger:{trigger:'#credpin',start:'top top',end:'+=220',scrub:true}});
      STS.reviews=ST.create({trigger:'#credpin',start:'top top',end:function(){return '+='+Math.round((yStart()-yEnd())*.7)},pin:true,scrub:true,animation:ca,anticipatePin:1,invalidateOnRefresh:true});
      STS.book=ST.create({trigger:'#book',start:'top top',end:'bottom top'});
      STS.terms=ST.create({trigger:'#terms',start:'top top',end:'bottom top'});
    } else {
      ['hero','route','fleet','book','terms','reviews'].forEach(function(id){ STS[id]=null; });
    }
    ['hero','route','fleet','book','terms','reviews'].forEach(function(id){
      ST.create({trigger:'#'+id,start:'top 55%',end:'bottom 55%',onToggle:function(s){ if(s.isActive) $$('nav a').forEach(function(a){ a.classList.toggle('on',a.dataset.nav===id); }); }});
    });
  });
  if(R.st) R.st.update();
}
var introRunning=false;

/* ---------- misc ---------- */
function grain(){
  var cv=$('#grain'), g=cv.getContext('2d'), sc=innerWidth<900?3:2, w,h,img,buf;
  function size(){ w=cv.width=Math.ceil(innerWidth/sc); h=cv.height=Math.ceil(innerHeight/sc); img=g.createImageData(w,h); buf=new Uint32Array(img.data.buffer); }
  size();
  function frame(){ for(var i=0;i<buf.length;i++){ var v=(Math.random()*255)|0; buf[i]=0xFF000000|(v<<16)|(v<<8)|v; } g.putImageData(img,0,0); }
  frame(); addEventListener('resize',function(){size();frame();});
  if(RM) return;
  setInterval(function(){ if(!document.hidden) frame(); },90);
}
function timecode(){
  var el=$('#tc'), t0=performance.now();
  function p(n,l){return String(n).padStart(l||2,'0')}
  setInterval(function(){ var ms=performance.now()-t0+3600000*1.0, f=Math.floor(ms/1000*24)%24, s=Math.floor(ms/1000)%60, m=Math.floor(ms/60000)%60, h=Math.floor(ms/3600000); el.textContent=p(h)+':'+p(m)+':'+p(s)+':'+p(f); },80);
}
function cursor(){
  if(!FINE||!hasGsap) return;
  var c=$('.cur'), xt=gsap.quickTo(c,'x',{duration:.18,ease:'power3'}), yt=gsap.quickTo(c,'y',{duration:.18,ease:'power3'});
  addEventListener('pointermove',function(e){ xt(e.clientX); yt(e.clientY); },{passive:true});
  document.addEventListener('pointerover',function(e){ c.classList.toggle('big',!!e.target.closest('a,button,label,select,input')); });
}
function finishIntro(){
  if(!introRunning) return; introRunning=false;
  var ld=$('#leader'); ld.classList.add('gone'); document.body.classList.remove('lock');
  try{sessionStorage.setItem('mm.seen','1')}catch(e){}
  if(hasGsap&&!RM){
    var bars=$$('.bar'), h=parseFloat(getComputedStyle(bars[0]).height);
    gsap.fromTo(bars,{height:innerHeight*.3},{height:h,duration:1.4,ease:'power3.inOut',clearProps:'height'});
    gsap.from('#h1a',{yPercent:110,duration:1,ease:'power4.out',delay:.5});
    gsap.from('#h1b',{yPercent:110,duration:1,ease:'power4.out',delay:.65});
    gsap.from(['.hero-in .sub','.hero-cta','.tc','.scrollhint','.credit'],{opacity:0,y:20,duration:.8,stagger:.1,delay:.9,ease:'power2.out'});
    gsap.from('#herobg',{scale:1.15,duration:2.2,ease:'power2.out'});
  }
  setTimeout(function(){ ld.style.display='none'; if(hasGsap) ScrollTrigger.refresh(); },700);
}
function intro(){
  var seen=false; try{seen=sessionStorage.getItem('mm.seen')}catch(e){}
  if(NOINTRO||seen){ $('#leader').style.display='none'; document.body.classList.remove('lock'); return; }
  introRunning=true; var n=3, el=$('#lnum');
  function step(){ if(!introRunning) return; el.textContent=n; if(hasGsap) gsap.fromTo(el,{scale:1.25,opacity:.4},{scale:1,opacity:1,duration:.35,ease:'power2.out'}); if(n===0){ finishIntro(); return;} n--; setTimeout(step,720); }
  step();
  $('#lskip').addEventListener('click',finishIntro);
  $('#leader').addEventListener('click',finishIntro);
}

function setLang(l){
  lang=l; try{localStorage.setItem('mm.lang',l)}catch(e){}
  applyStatic(); renderChips(); renderFleet(); renderBookForm(); renderTerms(); renderCredits(); renderStops(); renderRoute(R.cur,true); renderTicket(); renderDone();
  if(hasGsap) requestAnimationFrame(function(){ ScrollTrigger.refresh(); });
}
function fleetChanged(){
  renderChips(); renderFleet(); setup(); ScrollTrigger&&ScrollTrigger.refresh();
  $('#strip').scrollLeft=0;
}

function init(){
  applyStatic(); buildMap();
  renderChips(); renderFleet(); renderBookForm(); renderTerms(); renderCredits(); setDates();
  $('#bcar').addEventListener('change',function(e){ S.car=e.target.value; renderTicket(); });
  $('#dfrom').addEventListener('change',onDates); $('#dto').addEventListener('change',onDates);
  $('#dfrom').addEventListener('input',onDates); $('#dto').addEventListener('input',onDates);
  $('#bform').addEventListener('submit',submitBook);
  $('#again').addEventListener('click',function(){ S.done=null; renderDone(); $('#uname').value=''; $('#umail').value=''; });
  $('#uname').addEventListener('input',function(){ $('#uname').classList.remove('bad'); });
  $('#umail').addEventListener('input',function(){ $('#umail').classList.remove('bad'); $('#uerr').textContent=''; });
  renderTicket(); renderStops(); renderRoute(0,true);
  $$('.lang button').forEach(function(b){ b.addEventListener('click',function(){ setLang(b.dataset.lang); }); });
  $$('[data-nav]').forEach(function(a){ a.addEventListener('click',function(e){ e.preventDefault(); navTo(a.dataset.nav); }); });
  $('#burger').addEventListener('click',function(){ var o=document.body.classList.toggle('menu-open'); document.body.classList.toggle('lock',o); this.setAttribute('aria-expanded',o); });
  addEventListener('keydown',function(e){ if(e.key==='Escape') closeMenu(); });
  addEventListener('scroll',function(){ $('#hdr').classList.toggle('solid',scrollY>innerHeight*.6); },{passive:true});
  setup();
  if(hasGsap&&!RM) gsap.ticker.add(function(){ var d=R.target-R.cur; if(Math.abs(d)>.0004){ R.cur+=d*.14; renderRoute(R.cur); } });
  var rw=innerWidth; var rt; addEventListener('resize',function(){ clearTimeout(rt); rt=setTimeout(function(){ if((innerWidth>=900)!==wasDesk){ setup(); ScrollTrigger.refresh(); } },250); });
  grain(); timecode(); cursor(); intro();
  window.__mm={S:S,calc:calc,R:R,STS:function(){return STS}};
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
