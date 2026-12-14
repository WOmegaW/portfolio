/* AIR//GAP — пособие для новичка: пошаговая подсветка частей страницы.
 * Показывается сам при первом заходе; снова — кнопкой «?» в шапке. Тексты RU/ES/UK/EN. */
(function () {
  'use strict';
  const KEY = 'air.tour';
  const q = s => document.querySelector(s);
  const store = {
    seen() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } },
    done() { try { localStorage.setItem(KEY, '1'); } catch (e) { /* приватный режим */ } }
  };

  // sel — что подсветить (null — карточка по центру), tab — какую вкладку открыть перед шагом
  const STEPS = [
    { sel: null, k: 'hi' },
    { sel: '#band', k: 'band' },
    { sel: '#speed', k: 'speed' },
    { sel: '#listen', k: 'listen' },
    { sel: '.scope', k: 'scope' },
    { sel: '.tabs', k: 'tabs', tab: 'chat' },
    { sel: '#chatF', k: 'send', tab: 'chat' },
    { sel: '#fileBox', k: 'file' },
    { sel: null, k: 'go' }
  ];
  const T = {
    ru: {
      next: 'Далее', back: 'Назад', skip: 'Пропустить', end: 'Начать', help: 'Как пользоваться',
      hi: ['Привет! Это AIR//GAP', 'Страница передаёт сообщения <b>звуком</b>: один телефон или ноутбук «пищит», другой слушает микрофоном и показывает текст. Без Wi-Fi, Bluetooth и интернета. За минуту покажу, что здесь где.'],
      band: ['Диапазон — как звучит', '<b>Слышимый</b> — похоже на модем, работает надёжнее всего, особенно с iPhone.<br><b>Почти неслышный</b> — тонкий писк или тишина; лучше между ноутбуками. Принимающему выбирать не нужно — он слышит оба.'],
      speed: ['Скорость', '<b>Надёжно</b> — медленно, зато дальше всего: несколько метров, пробивает шум и эхо.<br><b>Быстро</b> — для коротких расстояний в тишине.<br>Если сообщения не доходят — выберите «Надёжно».'],
      listen: ['Слушать эфир — чтобы принимать', 'Включает микрофон. Нажмите на <b>обоих</b> устройствах и разрешите доступ к микрофону. Отправлять можно и без этого.'],
      scope: ['Эфир — что слышит микрофон', '<b>Спектр</b> и <b>водопад</b>: при передаче бегут яркие полоски. Ниже — уровень сигнала, синхронизация, ход приёма и передачи, а в строке «$» — что происходит сейчас.'],
      tabs: ['Что отправить', '<b>Чат</b> — обычные сообщения.<br><b>JSON</b> — данные для программ.<br><b>Криптоключ</b> — случайный ключ шифрования; отпечаток на двух экранах должен совпасть.'],
      send: ['Написать и отправить', 'Напишите текст и нажмите <b>«Отправить»</b> — динамик проиграет сообщение. Дошло — появится <b>✓✓</b>. Если пришло битым, устройство само попросит повторить; можно и вручную — <b>«Попросить повторить»</b>.'],
      file: ['Если устройства далеко', '<b>«Сделать MP3»</b> сохраняет сообщение в аудиофайл — отправьте его в Telegram или WhatsApp <b>как файл</b>. Получатель нажимает <b>«Открыть аудиофайл»</b> и читает сообщение без микрофона.'],
      go: ['Попробуйте вдвоём', '1. Откройте эту страницу на втором устройстве.<br>2. На обоих нажмите «Слушать эфир».<br>3. Положите их рядом и отправьте «Привет».<br><br>Это пособие всегда можно открыть снова — кнопка <b>?</b> вверху.']
    },
    es: {
      next: 'Siguiente', back: 'Atrás', skip: 'Saltar', end: 'Empezar', help: 'Cómo se usa',
      hi: ['¡Hola! Esto es AIR//GAP', 'La página envía mensajes <b>con sonido</b>: un móvil o portátil «pita» y el otro escucha con el micrófono y muestra el texto. Sin wifi, Bluetooth ni internet. En un minuto te enseño qué es cada cosa.'],
      band: ['Banda: cómo suena', '<b>Audible</b> — suena como un módem; es lo más fiable, sobre todo con iPhone.<br><b>Casi inaudible</b> — un pitido fino o nada; mejor entre portátiles. Quien recibe no tiene que elegir: oye las dos.'],
      speed: ['Velocidad', '<b>Fiable</b> — lenta, pero llega más lejos: varios metros, supera ruido y eco.<br><b>Rápida</b> — para distancias cortas y en silencio.<br>Si los mensajes no llegan, elige «Fiable».'],
      listen: ['Escuchar — para recibir', 'Activa el micrófono. Púlsalo en <b>ambos</b> dispositivos y permite el acceso al micrófono. Para enviar no hace falta.'],
      scope: ['Señal: lo que oye el micrófono', '<b>Espectro</b> y <b>cascada</b>: al transmitir aparecen rayas brillantes. Debajo: nivel, sincronización, progreso de recepción y envío; en la línea «$», lo que pasa ahora.'],
      tabs: ['Qué enviar', '<b>Chat</b> — mensajes normales.<br><b>JSON</b> — datos para programas.<br><b>Clave</b> — una clave de cifrado aleatoria; la huella debe coincidir en las dos pantallas.'],
      send: ['Escribir y enviar', 'Escribe y pulsa <b>«Enviar»</b>: el altavoz reproduce el mensaje. Si llega, verás <b>✓✓</b>. Si llega dañado, el otro dispositivo pide repetir solo; también puedes pulsar <b>«Pedir que repita»</b>.'],
      file: ['Si los dispositivos están lejos', '<b>«Crear MP3»</b> guarda el mensaje en un archivo de audio: envíalo por Telegram o WhatsApp <b>como archivo</b>. Quien lo recibe pulsa <b>«Abrir archivo de audio»</b> y lo lee sin micrófono.'],
      go: ['Pruébalo con dos dispositivos', '1. Abre esta página en el segundo dispositivo.<br>2. En ambos pulsa «Escuchar».<br>3. Ponlos cerca y envía «Hola».<br><br>Esta guía se abre de nuevo con el botón <b>?</b> de arriba.']
    },
    uk: {
      next: 'Далі', back: 'Назад', skip: 'Пропустити', end: 'Почати', help: 'Як користуватися',
      hi: ['Привіт! Це AIR//GAP', 'Сторінка передає повідомлення <b>звуком</b>: один телефон чи ноутбук «пищить», інший слухає мікрофоном і показує текст. Без Wi-Fi, Bluetooth та інтернету. За хвилину покажу, що тут до чого.'],
      band: ['Діапазон — як звучить', '<b>Чутний</b> — схоже на модем, працює найнадійніше, особливо з iPhone.<br><b>Майже нечутний</b> — тонкий писк або нічого; найкраще між ноутбуками. Отримувачу вибирати не треба — він чує обидва.'],
      speed: ['Швидкість', '<b>Надійно</b> — повільно, зате найдалі: кілька метрів, пробиває шум і відлуння.<br><b>Швидко</b> — для малих відстаней у тиші.<br>Якщо повідомлення не доходять — виберіть «Надійно».'],
      listen: ['Слухати ефір — щоб приймати', 'Вмикає мікрофон. Натисніть на <b>обох</b> пристроях і дозвольте доступ до мікрофона. Надсилати можна й без цього.'],
      scope: ['Ефір — що чує мікрофон', '<b>Спектр</b> і <b>водоспад</b>: під час передавання біжать яскраві смужки. Нижче — рівень сигналу, синхронізація, перебіг приймання й передавання, а в рядку «$» — що відбувається зараз.'],
      tabs: ['Що надсилати', '<b>Чат</b> — звичайні повідомлення.<br><b>JSON</b> — дані для програм.<br><b>Криптоключ</b> — випадковий ключ шифрування; відбиток на двох екранах має збігтися.'],
      send: ['Написати й надіслати', 'Напишіть текст і натисніть <b>«Надіслати»</b> — динамік програє повідомлення. Дійшло — з’явиться <b>✓✓</b>. Якщо прийшло побитим, пристрій сам попросить повторити; можна й вручну — <b>«Попросити повторити»</b>.'],
      file: ['Якщо пристрої далеко', '<b>«Зробити MP3»</b> зберігає повідомлення в аудіофайл — надішліть його в Telegram або WhatsApp <b>як файл</b>. Отримувач натискає <b>«Відкрити аудіофайл»</b> і читає повідомлення без мікрофона.'],
      go: ['Спробуйте вдвох', '1. Відкрийте цю сторінку на другому пристрої.<br>2. На обох натисніть «Слухати ефір».<br>3. Покладіть їх поруч і надішліть «Привіт».<br><br>Цей посібник завжди можна відкрити знову — кнопка <b>?</b> угорі.']
    },
    en: {
      next: 'Next', back: 'Back', skip: 'Skip', end: 'Start', help: 'How to use',
      hi: ['Hi! This is AIR//GAP', 'This page sends messages <b>as sound</b>: one phone or laptop “beeps”, the other listens with its microphone and shows the text. No Wi-Fi, Bluetooth or internet. In a minute I’ll show you what’s where.'],
      band: ['Band — how it sounds', '<b>Audible</b> — sounds like a modem; the most reliable, especially with an iPhone.<br><b>Near-inaudible</b> — a faint whine or nothing; best between laptops. The receiver doesn’t need to choose — it hears both.'],
      speed: ['Speed', '<b>Robust</b> — slow, but reaches furthest: several metres, beats noise and echo.<br><b>Fast</b> — for short distances in a quiet room.<br>If messages don’t arrive, choose “Robust”.'],
      listen: ['Listen — to receive', 'Turns the microphone on. Tap it on <b>both</b> devices and allow microphone access. Sending works without it.'],
      scope: ['Air — what the mic hears', '<b>Spectrum</b> and <b>waterfall</b>: bright stripes run during a transmission. Below: signal level, sync, receive and send progress, and the “$” line says what’s happening now.'],
      tabs: ['What to send', '<b>Chat</b> — normal messages.<br><b>JSON</b> — data for programs.<br><b>Crypto key</b> — a random encryption key; its fingerprint must match on both screens.'],
      send: ['Write and send', 'Type and tap <b>“Send”</b> — the speaker plays the message. Delivered shows <b>✓✓</b>. If it arrives damaged, the other device asks to repeat by itself; you can also tap <b>“Ask to repeat”</b>.'],
      file: ['When devices are far apart', '<b>“Make MP3”</b> saves the message as an audio file — send it via Telegram or WhatsApp <b>as a file</b>. The recipient taps <b>“Open audio file”</b> and reads it without a microphone.'],
      go: ['Try it with two devices', '1. Open this page on a second device.<br>2. Tap “Listen” on both.<br>3. Put them close and send “Hello”.<br><br>You can reopen this guide any time with the <b>?</b> button at the top.']
    }
  };
  const L = () => T[document.documentElement.lang] || T.ru;

  let i = -1, root, hole, card, target = null, raf = 0;

  function build() {
    root = document.createElement('div');
    root.className = 'tour';
    root.innerHTML = '<div class="tour-hole"></div><div class="tour-card" role="dialog" aria-modal="true" aria-labelledby="tourT">' +
      '<div class="tour-top"><span class="tour-n"></span><button class="tour-x" type="button" data-a="skip"></button></div>' +
      '<h3 id="tourT"></h3><p class="tour-p"></p><div class="tour-dots"></div>' +
      '<div class="tour-btns"><button class="vbtn" type="button" data-a="back"></button><button class="btn" type="button" data-a="next"></button></div></div>';
    document.body.appendChild(root);
    hole = root.querySelector('.tour-hole'); card = root.querySelector('.tour-card');
    root.addEventListener('click', e => {
      const a = e.target.closest('[data-a]');
      if (a) { e.preventDefault(); act(a.dataset.a); }
    });
    root.querySelector('.tour-dots').innerHTML = STEPS.map(() => '<i></i>').join('');
  }
  function act(a) {
    if (a === 'skip') close();
    else if (a === 'back') go(i - 1);
    else if (i >= STEPS.length - 1) close();
    else go(i + 1);
  }
  function render() {
    const t = L(), s = STEPS[i], [h, p] = t[s.k], last = i === STEPS.length - 1;
    root.querySelector('.tour-n').textContent = `${i + 1} / ${STEPS.length}`;
    root.querySelector('.tour-x').textContent = t.skip;
    root.querySelector('#tourT').textContent = h;
    root.querySelector('.tour-p').innerHTML = p; // тексты — константы этого файла
    const back = root.querySelector('[data-a="back"]');
    back.textContent = t.back; back.style.visibility = i ? 'visible' : 'hidden';
    root.querySelector('[data-a="next"]').textContent = last ? t.end : t.next;
    root.querySelectorAll('.tour-dots i').forEach((d, k) => d.classList.toggle('on', k === i));
  }
  function go(n) {
    if (n < 0 || n >= STEPS.length) return;
    i = n;
    const s = STEPS[i];
    if (s.tab) { const b = q(`.tabs button[data-tab="${s.tab}"]`); if (b && b.getAttribute('aria-selected') !== 'true') b.click(); }
    target = s.sel ? q(s.sel) : null;
    render();
    if (target) {
      const r = target.getBoundingClientRect(), mobile = innerWidth < 700;
      const y = mobile ? r.top + scrollY - 72 : r.top + scrollY - Math.max(72, (innerHeight - r.height) / 2 - 80);
      scrollTo({ top: Math.max(0, y), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    place();
    card.querySelector('[data-a="next"]').focus({ preventScroll: true });
  }
  function place() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const vw = innerWidth, vh = innerHeight, mobile = vw < 700;
      card.classList.toggle('sheet', mobile && !!target);
      card.classList.toggle('mid', !target);
      if (!target) { hole.style.cssText = 'left:50%;top:50%;width:0;height:0'; card.style.cssText = ''; return; }
      const r = target.getBoundingClientRect(), pad = 8;
      hole.style.cssText = `left:${r.left - pad}px;top:${r.top - pad}px;width:${r.width + pad * 2}px;height:${r.height + pad * 2}px`;
      if (mobile) {
        // карточка снизу; если цель внизу экрана — сверху
        const below = r.top + r.height / 2 < vh * 0.55;
        card.style.cssText = below ? 'top:auto;bottom:12px' : 'top:12px;bottom:auto';
        return;
      }
      const cw = card.offsetWidth, ch = card.offsetHeight;
      let top = r.bottom + 16;
      if (top + ch > vh - 12) top = r.top - ch - 16;
      if (top < 12) top = Math.min(vh - ch - 12, Math.max(12, r.top + 12));
      let left = r.left + r.width / 2 - cw / 2;
      left = Math.max(12, Math.min(vw - cw - 12, left));
      if (r.width > vw * 0.45 && r.height > vh * 0.45) { left = r.right + 16 + cw < vw ? r.right + 16 : Math.max(12, r.left - cw - 16); top = Math.max(12, Math.min(vh - ch - 12, r.top + 20)); }
      card.style.cssText = `left:${left}px;top:${top}px`;
    });
  }
  function keys(e) {
    if (!root || root.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') act('next');
    else if (e.key === 'ArrowLeft') act('back');
  }
  function open() {
    if (!root) build();
    root.hidden = false;
    document.documentElement.classList.add('touring');
    go(0);
  }
  function close() {
    store.done();
    if (!root) return;
    root.hidden = true;
    document.documentElement.classList.remove('touring');
    const h = q('#helpB'); if (h) h.focus({ preventScroll: true });
  }

  function init() {
    const btn = q('#helpB');
    const label = () => { if (btn) { btn.setAttribute('aria-label', L().help); btn.title = L().help; } if (root && !root.hidden) render(); };
    if (btn) btn.addEventListener('click', open);
    document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => setTimeout(label, 0)));
    label();
    addEventListener('resize', () => { if (root && !root.hidden) place(); });
    addEventListener('scroll', () => { if (root && !root.hidden) place(); }, { passive: true });
    document.addEventListener('keydown', keys);
    if (!store.seen() && !/[?&]notour\b/.test(location.search)) setTimeout(open, 600);
  }
  window.AirTour = { open, close };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
