/* AIR//GAP — интерфейс: микрофон, передача, визуализация, чат/JSON/ключ, языки RU/ES/UK/EN. */
(function () {
  'use strict';
  const M = window.AirModem;
  const $ = (s, r) => (r || document).querySelector(s);
  const $all = (s, r) => Array.from((r || document).querySelectorAll(s));
  const store = {
    get(k, d) { try { const v = localStorage.getItem('air.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('air.' + k, JSON.stringify(v)); } catch (e) { /* приватный режим */ } }
  };

  // ───────────────────────── Тексты ─────────────────────────
  const T = {
    ru: {
      'nav.tests': 'Самопроверка', 'nav.how': 'Как устроено',
      'hero.k': 'акустический модем', 'hero.h': 'Данные <em>по воздуху</em> — звуком',
      'hero.lead': 'Одно устройство передаёт текст, JSON или криптоключ через динамик, второе ловит микрофоном и декодирует в реальном времени. Работает прямо в браузере.',
      'hero.net': 'интернет', 'hero.pair': 'сопряжение',
      'scope.t': 'Эфир · спектр и водопад', 'scope.zoomBand': 'вся полоса', 'scope.zoomFull': 'только канал',
      'm.level': 'Уровень в полосе', 'm.sync': 'Синхронизация', 'm.rx': 'Приём', 'm.tx': 'Передача',
      'c.band': 'Диапазон', 'c.ultra': 'Почти неслышный', 'c.audible': 'Слышимый', 'c.speed': 'Скорость',
      'c.slow': 'Надёжно', 'c.normal': 'Нормально', 'c.fast': 'Быстро', 'c.vol': 'Громкость',
      'c.auto': 'Авто «принято» / «повторите»', 'c.listen': 'Слушать эфир', 'c.stop': 'Остановить приём',
      'bps': 'бит/с',
      't.chat': 'Чат', 't.key': 'Криптоключ',
      'chat.empty': 'Здесь появятся сообщения. Откройте эту страницу на втором устройстве и нажмите там «Слушать эфир».',
      'chat.ph': 'Сообщение…', 'chat.ask': 'Попросить повторить', 'send': 'Отправить', 'copy': 'Копировать', 'copied': 'Скопировано',
      'json.fmt': 'Форматировать', 'json.got': 'Принятый JSON', 'json.bad': 'Это не JSON: ', 'none': 'Пока ничего не принято.',
      'key.mine': 'Ключ для отправки · AES-256', 'key.gen0': 'Нажмите «Сгенерировать» — ключ создаётся в этом браузере (crypto.getRandomValues).',
      'key.fp': 'Отпечаток', 'key.gen': 'Сгенерировать', 'key.got': 'Принятый ключ',
      'key.cmp': 'Сравните отпечатки на обоих экранах: совпали — ключ дошёл бит в бит.',
      'est': (b, s) => `${b} Б · ≈ ${s} с в эфире`, 'tooLong': 'слишком длинно: максимум 512 байт',
      'st.idle': 'Нажмите «Слушать эфир», чтобы принимать. Отправлять можно и без микрофона.',
      'st.listen': 'Слушаю оба диапазона: 17–19 кГц и 1–5 кГц…', 'st.sync': p => `Поймал начало кадра (корреляция ${p})…`,
      'st.got': 'Принято ✓', 'st.bad': 'Пакет повреждён — запрошен повтор', 'st.badNo': 'Пакет повреждён — нажмите «Попросить повторить»',
      'st.tx': 'Передаю…', 'st.txDone': 'Передано. Жду ответа…', 'st.micErr': 'Нет доступа к микрофону: ',
      'st.noMic': 'Этот браузер не даёт доступ к микрофону. Нужен https (GitHub Pages) и Safari/Chrome.',
      'st.hidden': 'Страница ушла в фон — приём на iPhone при этом останавливается.',
      'hint.ios': 'iPhone: выключите «Без звука» сбоку и держите экран включённым. Выше 17 кГц динамик и микрофон iPhone слабые — надёжнее «Слышимый».',
      'hint.mac': 'Для «почти неслышного» режима громкость ставьте на максимум: на 17–19 кГц большинство людей слышат лишь лёгкий писк или ничего.',
      'sys.ask': 'Отправлен запрос «повторите»', 'sys.rep': 'Собеседник просит повторить — отправляю ещё раз',
      'sys.fail': 'Не дошло после 3 попыток: подойдите ближе или выберите «Надёжно» / «Слышимый»',
      'sys.bad': 'Пакет повреждён (шум или эхо) — запрошен повтор', 'sys.badNo': 'Пакет повреждён — нажмите «Попросить повторить»',
      'sys.json': 'Принят JSON → вкладка JSON', 'sys.key': 'Принят криптоключ → вкладка «Криптоключ»',
      'm.sending': 'отправляется…', 'm.sent': 'отправлено', 'm.ok': 'доставлено ✓✓', 'm.retry': n => `повтор ${n}…`, 'm.lost': 'не доставлено',
      'm.fixed': n => n ? `исправлено байт: ${n}` : 'без ошибок',
      'band.ultra': '17–19 кГц', 'band.audible': '1–5 кГц',
      'how.t': 'Как устроено', 'how.sub': 'Каждое сообщение — это короткий «кадр» звука. Приёмник постоянно слушает оба диапазона, ловит начало кадра и разбирает его по символам по мере поступления.',
      'f.ch': 'ЧИРП', 'f.chS': 'свип по полосе, 0,12 с — синхронизация', 'f.hd': 'ЗАГОЛОВОК', 'f.hdS': 'тип · номер · длина + RS(6)',
      'f.dt': 'ДАННЫЕ', 'f.dtS': 'текст, JSON или ключ, до 512 байт', 'f.crcS': 'контроль', 'f.rsS': '+16 байт на блок, перемежение',
      'k1.t': 'Один тон за раз — 4 бита', 'k1.p': '16 частот = 16 значений. Выбрали MFSK, а не OFDM: у телефона крошечный динамик и сильное эхо в комнате. Один чистый тон выжимает из динамика максимум громкости, а приёмнику достаточно найти самую громкую частоту — без точной подстройки фазы и выравнивания канала, которых требует OFDM.',
      'k2.t': 'Два банка частот', 'k2.p': 'Чётные символы звучат на «чётных» частотах, нечётные — на «нечётных». Эхо предыдущего символа ещё висит в комнате, но попадает в чужой банк и не путает приёмник. Плюс защитный интервал перед каждым окном анализа.',
      'k3.t': 'Чирп и согласованный фильтр', 'k3.p': 'Кадр начинается со свипа по всей полосе. Приёмник сравнивает с ним звук через БПФ-корреляцию и находит начало с точностью до отсчёта, даже когда шум громче сигнала.',
      'k4.t': 'Исправление и «повторите»', 'k4.p': 'Рид–Соломон исправляет до 8 испорченных байт на блок, неуверенно услышанные байты помечаются «стёртыми» — так исправляется до 16. CRC-32 ловит остальное: если пакет не спасти, приёмник звуком просит «повторите», и передатчик сам отправляет ещё раз.',
      's.mod': 'модуляция, 2 банка × 16 тонов', 's.rate': 'бит/с «в эфире» по скоростям', 's.key': 'ключ AES-256 на «быстрой»',
      's.ultra': 'почти неслышный диапазон', 's.aud': 'слышимый диапазон', 's.tests': 'автотестов кодера и декодера',
      'try.t': 'Проверка на двух устройствах', 'try.sub': 'Например, ноутбук и iPhone. Понадобится около двух минут.',
      'st.1': 'Откройте эту страницу <b>на обоих устройствах</b>. На iPhone — в Safari; переключатель «Без звука» сбоку выключите, громкость — на максимум.',
      'st.2': 'На обоих нажмите <b>«Слушать эфир»</b> и разрешите микрофон. Индикатор в шапке загорится зелёным.',
      'st.3': 'Для начала выберите <b>«Слышимый»</b> и <b>«Нормально»</b>. Положите устройства рядом, в 20–50 см, динамиком к микрофону.',
      'st.4': 'На ноутбуке напишите в чат «Привет» и нажмите <b>«Отправить»</b>. На водопаде побегут полоски, а на iPhone появится сообщение. Ноутбук получит звуковое «принято» и отметит ✓✓.',
      'st.5': 'Теперь попробуйте <b>«Почти неслышный»</b>: лучше всего работает между двумя ноутбуками или с ноутбука на iPhone. Если не доходит — поднесите ближе или вернитесь к «Слышимому».',
      'st.6': 'Вкладка <b>«Криптоключ»</b>: «Сгенерировать» → «Отправить». Сравните отпечатки на обоих экранах — должны совпасть. Вкладка <b>JSON</b> работает так же.',
      'st.7': 'Через интернет: на ноутбуке напишите сообщение и нажмите <b>«Сделать MP3»</b> → «Скачать» и отправьте файл в Telegram <b>как файл</b>. На iPhone сохраните его в «Файлы», откройте эту страницу и нажмите <b>«Открыть аудиофайл»</b>.',
      'lim.t': 'Ограничения — честно',
      'l1.t': 'Скорость', 'l1.p': 'Это модем, а не Wi-Fi: 25 байт в секунду на «быстрой» и около 5 на «надёжной». Короткое сообщение или ключ — от 2 до 12 секунд; максимум 512 байт за раз.',
      'l2.t': 'Дальность', 'l2.p': 'Дальше всего — «Надёжно» в «Слышимом»: несколько метров в комнате (в симуляции с эхом — до 6–8 м). «Нормально» — 1–2 м, «Быстро» — почти вплотную. Помогают громкость на максимум и динамик, направленный на микрофон; мешают шум, ткань и ладонь на микрофоне.',
      'l3.t': 'iPhone', 'l3.p': 'Динамик и микрофон iPhone почти не работают выше 17 кГц — для iPhone надёжнее «Слышимый». Микрофон включается только по нажатию кнопки, экран не должен гаснуть, страница должна быть открыта (не в фоне).',
      'foot': 'Концепт для портфолио. Это демонстрация технологии: звук слышит любой микрофон рядом, поэтому настоящие секреты так не передавайте.',
      'foot.back': '← Все работы',
      'band.file': 'из файла', 'm.file': 'сохранено в MP3',
      'file.t': 'Через интернет — MP3-файлом', 'file.make': '⤓ Сделать MP3', 'file.open': '⤒ Открыть аудиофайл',
      'file.hint': 'Когда устройства далеко: сохраните сообщение из открытой вкладки как MP3 — в выбранном выше диапазоне, слышимом или почти неслышном — и отправьте его как файл (Telegram, WhatsApp, почта). Файл всегда «надёжный»: его можно открыть здесь или проиграть вслух рядом с телефоном, который слушает эфир.',
      'file.empty': { chat: 'Сначала напишите сообщение в поле чата.', json: 'В поле JSON ошибка — исправьте её.', key: '' },
      'file.making': 'Готовлю MP3…', 'file.ultra': 'Почти неслышный файл почти тихий для уха — это нормально. Он хрупче: пересылайте только как файл. Если у получателя не откроется — сделайте MP3 в «Слышимом».', 'file.ready': (n, kb, s, b) => `Готово: ${n} · ${b} · ${kb} КБ · ${s} с. Отправьте его как файл — не голосовым сообщением и не записью экрана: так звук портится.`,
      'file.share': 'Поделиться…', 'file.save': 'Скачать', 'file.reading': 'Читаю файл…', 'file.decoding': p => `Ищу сообщение в звуке… ${p}%`,
      'file.found': n => `✓ Принято из файла: ${n}. Смотрите в чате` + (n > 1 ? ' и вкладках.' : '.'),
      'file.bad': 'Файл повреждён: звук пережат или записан через микрофон. Попросите отправителя прислать MP3 ещё раз — именно файлом.',
      'file.none': 'Сообщение в файле не найдено: файл повреждён или это не MP3 из AIR//GAP. Попросите прислать его ещё раз — файлом.',
      'file.cant': 'Не получилось открыть файл: ', 'file.ask': 'Попросить прислать заново', 'file.askText': 'Файл AIR//GAP не открылся. Пришли, пожалуйста, MP3 ещё раз — файлом, не голосовым сообщением.',
      'file.copied': 'Текст просьбы скопирован — вставьте его в чат отправителю.', 'file.noLame': 'Модуль MP3 ещё загружается — нажмите через секунду.',
      'a.help': 'Как пользоваться', 'a.lang': 'Язык', 'a.scope': 'Эфир', 'a.spec': 'Спектр', 'a.fall': 'Водопад', 'a.frame': 'Структура кадра',
      'scope.nosig': '— нет сигнала —',
      'doc.title': 'AIR//GAP — передача данных звуком',
      'doc.desc': 'Акустический модем в браузере: текст, JSON и криптоключи передаются звуком от динамика к микрофону — без Wi-Fi, Bluetooth и интернета.'
    },
    es: {
      'nav.tests': 'Autotest', 'nav.how': 'Cómo funciona',
      'hero.k': 'módem acústico', 'hero.h': 'Datos <em>por el aire</em>, con sonido',
      'hero.lead': 'Un dispositivo envía texto, JSON o una clave criptográfica por el altavoz; el otro la capta con el micrófono y la decodifica en tiempo real. Directamente en el navegador.',
      'hero.net': 'internet', 'hero.pair': 'emparejamiento',
      'scope.t': 'Señal · espectro y cascada', 'scope.zoomBand': 'todo el rango', 'scope.zoomFull': 'solo el canal',
      'm.level': 'Nivel en banda', 'm.sync': 'Sincronización', 'm.rx': 'Recepción', 'm.tx': 'Transmisión',
      'c.band': 'Banda', 'c.ultra': 'Casi inaudible', 'c.audible': 'Audible', 'c.speed': 'Velocidad',
      'c.slow': 'Fiable', 'c.normal': 'Normal', 'c.fast': 'Rápida', 'c.vol': 'Volumen',
      'c.auto': 'Auto «recibido» / «repite»', 'c.listen': 'Escuchar', 'c.stop': 'Dejar de escuchar',
      'bps': 'bit/s',
      't.chat': 'Chat', 't.key': 'Clave',
      'chat.empty': 'Aquí aparecerán los mensajes. Abre esta página en el segundo dispositivo y pulsa «Escuchar».',
      'chat.ph': 'Mensaje…', 'chat.ask': 'Pedir que repita', 'send': 'Enviar', 'copy': 'Copiar', 'copied': 'Copiado',
      'json.fmt': 'Formatear', 'json.got': 'JSON recibido', 'json.bad': 'No es JSON: ', 'none': 'Aún no se ha recibido nada.',
      'key.mine': 'Clave a enviar · AES-256', 'key.gen0': 'Pulsa «Generar»: la clave se crea en este navegador (crypto.getRandomValues).',
      'key.fp': 'Huella', 'key.gen': 'Generar', 'key.got': 'Clave recibida',
      'key.cmp': 'Compara las huellas en ambas pantallas: si coinciden, la clave llegó bit a bit.',
      'est': (b, s) => `${b} B · ≈ ${s} s de emisión`, 'tooLong': 'demasiado largo: máximo 512 bytes',
      'st.idle': 'Pulsa «Escuchar» para recibir. Para enviar no hace falta micrófono.',
      'st.listen': 'Escuchando ambas bandas: 17–19 kHz y 1–5 kHz…', 'st.sync': p => `Inicio de trama detectado (correlación ${p})…`,
      'st.got': 'Recibido ✓', 'st.bad': 'Paquete dañado: se ha pedido repetir', 'st.badNo': 'Paquete dañado: pulsa «Pedir que repita»',
      'st.tx': 'Transmitiendo…', 'st.txDone': 'Enviado. Esperando respuesta…', 'st.micErr': 'Sin acceso al micrófono: ',
      'st.noMic': 'Este navegador no da acceso al micrófono. Hace falta https (GitHub Pages) y Safari/Chrome.',
      'st.hidden': 'La página pasó a segundo plano: en iPhone la recepción se detiene.',
      'hint.ios': 'iPhone: desactiva el modo silencio (interruptor lateral) y mantén la pantalla encendida. Por encima de 17 kHz el altavoz y el micrófono del iPhone son débiles: mejor «Audible».',
      'hint.mac': 'Para el modo «casi inaudible», volumen al máximo: a 17–19 kHz la mayoría oye solo un leve pitido o nada.',
      'sys.ask': 'Enviada petición «repite»', 'sys.rep': 'El otro pide repetir: reenviando',
      'sys.fail': 'No llegó tras 3 intentos: acerca los dispositivos o elige «Fiable» / «Audible»',
      'sys.bad': 'Paquete dañado (ruido o eco): se ha pedido repetir', 'sys.badNo': 'Paquete dañado: pulsa «Pedir que repita»',
      'sys.json': 'JSON recibido → pestaña JSON', 'sys.key': 'Clave recibida → pestaña «Clave»',
      'm.sending': 'enviando…', 'm.sent': 'enviado', 'm.ok': 'entregado ✓✓', 'm.retry': n => `reintento ${n}…`, 'm.lost': 'no entregado',
      'm.fixed': n => n ? `bytes corregidos: ${n}` : 'sin errores',
      'band.ultra': '17–19 kHz', 'band.audible': '1–5 kHz',
      'how.t': 'Cómo funciona', 'how.sub': 'Cada mensaje es una breve «trama» de sonido. El receptor escucha ambas bandas, detecta el inicio de la trama y la decodifica símbolo a símbolo según llega.',
      'f.ch': 'CHIRP', 'f.chS': 'barrido de la banda, 0,12 s: sincronía', 'f.hd': 'CABECERA', 'f.hdS': 'tipo · número · longitud + RS(6)',
      'f.dt': 'DATOS', 'f.dtS': 'texto, JSON o clave, hasta 512 bytes', 'f.crcS': 'control', 'f.rsS': '+16 bytes por bloque, entrelazado',
      'k1.t': 'Un tono a la vez: 4 bits', 'k1.p': '16 frecuencias = 16 valores. Elegimos MFSK y no OFDM: el altavoz del móvil es diminuto y la sala tiene mucho eco. Un tono puro saca el máximo volumen del altavoz y al receptor le basta encontrar la frecuencia más fuerte, sin la sincronía de fase y ecualización que exige OFDM.',
      'k2.t': 'Dos bancos de frecuencias', 'k2.p': 'Los símbolos pares suenan en frecuencias «pares» y los impares en «impares». El eco del símbolo anterior sigue en la sala, pero cae en el otro banco y no confunde al receptor. Además, intervalo de guarda antes de cada ventana.',
      'k3.t': 'Chirp y filtro adaptado', 'k3.p': 'La trama empieza con un barrido de toda la banda. El receptor lo busca con correlación por FFT y encuentra el inicio con precisión de una muestra, incluso con más ruido que señal.',
      'k4.t': 'Corrección y «repite»', 'k4.p': 'Reed–Solomon corrige hasta 8 bytes erróneos por bloque; los bytes dudosos se marcan como «borrados» y así se corrigen hasta 16. CRC-32 detecta el resto: si el paquete no se salva, el receptor pide «repite» por sonido y el emisor lo reenvía solo.',
      's.mod': 'modulación, 2 bancos × 16 tonos', 's.rate': 'bit/s en el aire según velocidad', 's.key': 'clave AES-256 en «rápida»',
      's.ultra': 'banda casi inaudible', 's.aud': 'banda audible', 's.tests': 'tests automáticos del códec',
      'try.t': 'Prueba con dos dispositivos', 'try.sub': 'Por ejemplo, un portátil y un iPhone. Unos dos minutos.',
      'st.1': 'Abre esta página <b>en ambos dispositivos</b>. En iPhone, en Safari; desactiva el modo silencio y sube el volumen al máximo.',
      'st.2': 'En ambos pulsa <b>«Escuchar»</b> y permite el micrófono. El indicador de la cabecera se pondrá verde.',
      'st.3': 'Para empezar elige <b>«Audible»</b> y <b>«Normal»</b>. Pon los dispositivos a 20–50 cm, altavoz hacia micrófono.',
      'st.4': 'En el portátil escribe «Hola» en el chat y pulsa <b>«Enviar»</b>. En la cascada aparecerán rayas y en el iPhone, el mensaje. El portátil recibirá el «recibido» y marcará ✓✓.',
      'st.5': 'Ahora prueba <b>«Casi inaudible»</b>: va mejor entre dos portátiles o de portátil a iPhone. Si no llega, acércalos o vuelve a «Audible».',
      'st.6': 'Pestaña <b>«Clave»</b>: «Generar» → «Enviar». Compara las huellas en ambas pantallas: deben coincidir. La pestaña <b>JSON</b> funciona igual.',
      'st.7': 'Por internet: en el portátil escribe un mensaje, pulsa <b>«Crear MP3»</b> → «Descargar» y envíalo por Telegram <b>como archivo</b>. En el iPhone guárdalo en «Archivos», abre esta página y pulsa <b>«Abrir archivo de audio»</b>.',
      'lim.t': 'Limitaciones, con honestidad',
      'l1.t': 'Velocidad', 'l1.p': 'Es un módem, no wifi: 25 bytes por segundo en «rápida» y unos 5 en «fiable». Un mensaje corto o una clave: de 2 a 12 segundos; máximo 512 bytes por envío.',
      'l2.t': 'Alcance', 'l2.p': 'El mayor alcance: «Fiable» en «Audible», varios metros en una sala (en la simulación con eco, hasta 6–8 m). «Normal», 1–2 m; «Rápida», casi pegados. Ayudan el volumen al máximo y el altavoz hacia el micrófono; empeoran el ruido, la tela y la mano sobre el micrófono.',
      'l3.t': 'iPhone', 'l3.p': 'El altavoz y el micrófono del iPhone apenas funcionan por encima de 17 kHz: con iPhone, mejor «Audible». El micrófono solo se activa al pulsar el botón; la pantalla no debe apagarse y la página debe estar abierta.',
      'foot': 'Concepto para portfolio. Demostración tecnológica: cualquier micrófono cercano oye el sonido, así que no envíes secretos reales de este modo.',
      'foot.back': '← Todos los trabajos',
      'band.file': 'desde archivo', 'm.file': 'guardado en MP3',
      'file.t': 'Por internet — como archivo MP3', 'file.make': '⤓ Crear MP3', 'file.open': '⤒ Abrir archivo de audio',
      'file.hint': 'Si los dispositivos están lejos: guarda el mensaje de la pestaña abierta como MP3, en la banda elegida arriba (audible o casi inaudible), y envíalo como archivo (Telegram, WhatsApp, correo). El archivo siempre va en «fiable»: se puede abrir aquí o reproducir en voz alta junto al móvil que escucha.',
      'file.empty': { chat: 'Primero escribe un mensaje en el chat.', json: 'El JSON tiene un error: corrígelo.', key: '' },
      'file.making': 'Preparando MP3…', 'file.ultra': 'El archivo casi inaudible apenas se oye: es normal. Es más frágil: envíalo solo como archivo. Si no se abre, crea el MP3 en «Audible».', 'file.ready': (n, kb, s, b) => `Listo: ${n} · ${b} · ${kb} KB · ${s} s. Envíalo como archivo, no como nota de voz ni grabación de pantalla: así el sonido se estropea.`,
      'file.share': 'Compartir…', 'file.save': 'Descargar', 'file.reading': 'Leyendo archivo…', 'file.decoding': p => `Buscando el mensaje en el sonido… ${p}%`,
      'file.found': n => `✓ Recibido del archivo: ${n}. Míralo en el chat` + (n > 1 ? ' y las pestañas.' : '.'),
      'file.bad': 'Archivo dañado: el sonido se recomprimió o se grabó con micrófono. Pide que te reenvíen el MP3, como archivo.',
      'file.none': 'No se encontró el mensaje: el archivo está dañado o no es un MP3 de AIR//GAP. Pide que te lo reenvíen, como archivo.',
      'file.cant': 'No se pudo abrir el archivo: ', 'file.ask': 'Pedir que lo reenvíen', 'file.askText': 'El archivo AIR//GAP no se abrió. Envíame el MP3 otra vez, como archivo y no como nota de voz, por favor.',
      'file.copied': 'Texto copiado: pégalo en el chat con quien lo envió.', 'file.noLame': 'El módulo MP3 aún se está cargando: pulsa de nuevo en un segundo.',
      'a.help': 'Cómo se usa', 'a.lang': 'Idioma', 'a.scope': 'Señal', 'a.spec': 'Espectro', 'a.fall': 'Cascada', 'a.frame': 'Estructura de la trama',
      'scope.nosig': '— sin señal —',
      'doc.title': 'AIR//GAP — datos por sonido',
      'doc.desc': 'Módem acústico en el navegador: texto, JSON y claves criptográficas viajan como sonido del altavoz al micrófono, sin wifi, Bluetooth ni internet.'
    },
    uk: {
      'nav.tests': 'Самоперевірка', 'nav.how': 'Як це працює',
      'hero.k': 'акустичний модем', 'hero.h': 'Дані <em>повітрям</em> — звуком',
      'hero.lead': 'Один пристрій передає текст, JSON або криптоключ через динамік, а другий ловить його мікрофоном і декодує в реальному часі. Працює просто в браузері.',
      'hero.net': 'інтернет', 'hero.pair': 'сполучення',
      'scope.t': 'Ефір · спектр і водоспад', 'scope.zoomBand': 'уся смуга', 'scope.zoomFull': 'лише канал',
      'm.level': 'Рівень у смузі', 'm.sync': 'Синхронізація', 'm.rx': 'Приймання', 'm.tx': 'Передавання',
      'c.band': 'Діапазон', 'c.ultra': 'Майже нечутний', 'c.audible': 'Чутний', 'c.speed': 'Швидкість',
      'c.slow': 'Надійно', 'c.normal': 'Нормально', 'c.fast': 'Швидко', 'c.vol': 'Гучність',
      'c.auto': 'Авто «прийнято» / «повторіть»', 'c.listen': 'Слухати ефір', 'c.stop': 'Зупинити приймання',
      'bps': 'біт/с',
      't.chat': 'Чат', 't.key': 'Криптоключ',
      'chat.empty': 'Тут з’являтимуться повідомлення. Відкрийте цю сторінку на другому пристрої й натисніть там «Слухати ефір».',
      'chat.ph': 'Повідомлення…', 'chat.ask': 'Попросити повторити', 'send': 'Надіслати', 'copy': 'Копіювати', 'copied': 'Скопійовано',
      'json.fmt': 'Форматувати', 'json.got': 'Прийнятий JSON', 'json.bad': 'Це не JSON: ', 'none': 'Поки що нічого не прийнято.',
      'key.mine': 'Ключ для надсилання · AES-256', 'key.gen0': 'Натисніть «Згенерувати» — ключ створюється в цьому браузері (crypto.getRandomValues).',
      'key.fp': 'Відбиток', 'key.gen': 'Згенерувати', 'key.got': 'Прийнятий ключ',
      'key.cmp': 'Порівняйте відбитки на обох екранах: збіглися — ключ дійшов біт у біт.',
      'est': (b, s) => `${b} Б · ≈ ${s} с в ефірі`, 'tooLong': 'надто довго: максимум 512 байтів',
      'st.idle': 'Натисніть «Слухати ефір», щоб приймати. Надсилати можна й без мікрофона.',
      'st.listen': 'Слухаю обидва діапазони: 17–19 кГц і 1–5 кГц…', 'st.sync': p => `Упіймав початок кадру (кореляція ${p})…`,
      'st.got': 'Прийнято ✓', 'st.bad': 'Пакет пошкоджено — запитано повтор', 'st.badNo': 'Пакет пошкоджено — натисніть «Попросити повторити»',
      'st.tx': 'Передаю…', 'st.txDone': 'Передано. Чекаю на відповідь…', 'st.micErr': 'Немає доступу до мікрофона: ',
      'st.noMic': 'Цей браузер не дає доступу до мікрофона. Потрібні https (GitHub Pages) і Safari/Chrome.',
      'st.hidden': 'Сторінка пішла у фон — приймання на iPhone при цьому зупиняється.',
      'hint.ios': 'iPhone: вимкніть «Без звуку» збоку й тримайте екран увімкненим. Вище 17 кГц динамік і мікрофон iPhone слабкі — надійніше «Чутний».',
      'hint.mac': 'Для «майже нечутного» режиму ставте гучність на максимум: на 17–19 кГц більшість людей чує лише легкий писк або нічого.',
      'sys.ask': 'Надіслано запит «повторіть»', 'sys.rep': 'Співрозмовник просить повторити — надсилаю ще раз',
      'sys.fail': 'Не дійшло після 3 спроб: підійдіть ближче або виберіть «Надійно» / «Чутний»',
      'sys.bad': 'Пакет пошкоджено (шум або відлуння) — запитано повтор', 'sys.badNo': 'Пакет пошкоджено — натисніть «Попросити повторити»',
      'sys.json': 'Прийнято JSON → вкладка JSON', 'sys.key': 'Прийнято криптоключ → вкладка «Криптоключ»',
      'm.sending': 'надсилається…', 'm.sent': 'надіслано', 'm.ok': 'доставлено ✓✓', 'm.retry': n => `повтор ${n}…`, 'm.lost': 'не доставлено',
      'm.fixed': n => n ? `виправлено байтів: ${n}` : 'без помилок',
      'band.ultra': '17–19 кГц', 'band.audible': '1–5 кГц',
      'how.t': 'Як це працює', 'how.sub': 'Кожне повідомлення — це короткий «кадр» звуку. Приймач постійно слухає обидва діапазони, ловить початок кадру й розбирає його за символами в міру надходження.',
      'f.ch': 'ЧИРП', 'f.chS': 'свіп по смузі, 0,12 с — синхронізація', 'f.hd': 'ЗАГОЛОВОК', 'f.hdS': 'тип · номер · довжина + RS(6)',
      'f.dt': 'ДАНІ', 'f.dtS': 'текст, JSON або ключ, до 512 байтів', 'f.crcS': 'контроль', 'f.rsS': '+16 байтів на блок, перемежування',
      'k1.t': 'Один тон за раз — 4 біти', 'k1.p': '16 частот = 16 значень. Ми вибрали MFSK, а не OFDM: у телефона крихітний динамік, а в кімнаті сильне відлуння. Один чистий тон вичавлює з динаміка максимум гучності, а приймачеві досить знайти найгучнішу частоту — без точного підлаштування фази й вирівнювання каналу, яких вимагає OFDM.',
      'k2.t': 'Два банки частот', 'k2.p': 'Парні символи звучать на «парних» частотах, непарні — на «непарних». Відлуння попереднього символу ще висить у кімнаті, але потрапляє в чужий банк і не плутає приймач. Плюс захисний інтервал перед кожним вікном аналізу.',
      'k3.t': 'Чирп і узгоджений фільтр', 'k3.p': 'Кадр починається зі свіпу по всій смузі. Приймач порівнює звук із ним через кореляцію на основі ШПФ і знаходить початок із точністю до відліку, навіть коли шум гучніший за сигнал.',
      'k4.t': 'Виправлення й «повторіть»', 'k4.p': 'Рід–Соломон виправляє до 8 зіпсованих байтів на блок, а байти, почуті невпевнено, позначаються «стертими» — так виправляється до 16. CRC-32 ловить решту: якщо пакет не врятувати, приймач звуком просить «повторіть», і передавач сам надсилає ще раз.',
      's.mod': 'модуляція, 2 банки × 16 тонів', 's.rate': 'біт/с «в ефірі» за швидкостями', 's.key': 'ключ AES-256 на «швидкій»',
      's.ultra': 'майже нечутний діапазон', 's.aud': 'чутний діапазон', 's.tests': 'автотестів кодера й декодера',
      'try.t': 'Перевірка на двох пристроях', 'try.sub': 'Наприклад, ноутбук і iPhone. Знадобиться близько двох хвилин.',
      'st.1': 'Відкрийте цю сторінку <b>на обох пристроях</b>. На iPhone — у Safari; перемикач «Без звуку» збоку вимкніть, гучність — на максимум.',
      'st.2': 'На обох натисніть <b>«Слухати ефір»</b> і дозвольте мікрофон. Індикатор у шапці засвітиться зеленим.',
      'st.3': 'Спершу виберіть <b>«Чутний»</b> і <b>«Нормально»</b>. Покладіть пристрої поруч, за 20–50 см, динаміком до мікрофона.',
      'st.4': 'На ноутбуці напишіть у чат «Привіт» і натисніть <b>«Надіслати»</b>. На водоспаді побіжать смужки, а на iPhone з’явиться повідомлення. Ноутбук отримає звукове «прийнято» й позначить ✓✓.',
      'st.5': 'Тепер спробуйте <b>«Майже нечутний»</b>: найкраще працює між двома ноутбуками або з ноутбука на iPhone. Якщо не доходить — піднесіть ближче або поверніться до «Чутного».',
      'st.6': 'Вкладка <b>«Криптоключ»</b>: «Згенерувати» → «Надіслати». Порівняйте відбитки на обох екранах — мають збігтися. Вкладка <b>JSON</b> працює так само.',
      'st.7': 'Через інтернет: на ноутбуці напишіть повідомлення й натисніть <b>«Зробити MP3»</b> → «Завантажити» та надішліть у Telegram <b>як файл</b>. На iPhone збережіть його у «Файли», відкрийте цю сторінку й натисніть <b>«Відкрити аудіофайл»</b>.',
      'lim.t': 'Обмеження — чесно',
      'l1.t': 'Швидкість', 'l1.p': 'Це модем, а не Wi-Fi: 25 байтів на секунду на «швидкій» і близько 5 на «надійній». Коротке повідомлення або ключ — від 2 до 12 секунд; максимум 512 байтів за раз.',
      'l2.t': 'Дальність', 'l2.p': 'Найдалі — «Надійно» в «Чутному»: кілька метрів у кімнаті (у симуляції з відлунням — до 6–8 м). «Нормально» — 1–2 м, «Швидко» — майже впритул. Допомагають гучність на максимум і динамік, спрямований на мікрофон; заважають шум, тканина й долоня на мікрофоні.',
      'l3.t': 'iPhone', 'l3.p': 'Динамік і мікрофон iPhone майже не працюють вище 17 кГц — для iPhone надійніше «Чутний». Мікрофон вмикається лише після натискання кнопки, екран не повинен гаснути, сторінка має бути відкрита (не у фоні).',
      'foot': 'Концепт для портфоліо. Це демонстрація технології: звук чує будь-який мікрофон поруч, тому справжні секрети так не передавайте.',
      'foot.back': '← Усі роботи',
      'band.file': 'з файлу', 'm.file': 'збережено в MP3',
      'file.t': 'Через інтернет — MP3-файлом', 'file.make': '⤓ Зробити MP3', 'file.open': '⤒ Відкрити аудіофайл',
      'file.hint': 'Коли пристрої далеко: збережіть повідомлення з відкритої вкладки як MP3 — у вибраному вище діапазоні, чутному чи майже нечутному — і надішліть його як файл (Telegram, WhatsApp, пошта). Файл завжди «надійний»: його можна відкрити тут або програти вголос поруч із телефоном, який слухає ефір.',
      'file.empty': { chat: 'Спершу напишіть повідомлення в полі чату.', json: 'У полі JSON помилка — виправте її.', key: '' },
      'file.making': 'Готую MP3…', 'file.ultra': 'Майже нечутний файл майже тихий для вуха — це нормально. Він крихкіший: пересилайте лише як файл. Якщо в отримувача не відкриється — зробіть MP3 у «Чутному».', 'file.ready': (n, kb, s, b) => `Готово: ${n} · ${b} · ${kb} КБ · ${s} с. Надішліть його як файл — не голосовим повідомленням і не записом екрана: так звук псується.`,
      'file.share': 'Поділитися…', 'file.save': 'Завантажити', 'file.reading': 'Читаю файл…', 'file.decoding': p => `Шукаю повідомлення у звуці… ${p}%`,
      'file.found': n => `✓ Прийнято з файлу: ${n}. Дивіться в чаті` + (n > 1 ? ' і вкладках.' : '.'),
      'file.bad': 'Файл пошкоджено: звук перестиснуто або записано через мікрофон. Попросіть відправника надіслати MP3 ще раз — саме файлом.',
      'file.none': 'Повідомлення у файлі не знайдено: файл пошкоджено або це не MP3 з AIR//GAP. Попросіть надіслати його ще раз — файлом.',
      'file.cant': 'Не вдалося відкрити файл: ', 'file.ask': 'Попросити надіслати знову', 'file.askText': 'Файл AIR//GAP не відкрився. Надішли, будь ласка, MP3 ще раз — файлом, не голосовим повідомленням.',
      'file.copied': 'Текст прохання скопійовано — вставте його в чат відправникові.', 'file.noLame': 'Модуль MP3 ще завантажується — натисніть за секунду.',
      'a.help': 'Як користуватися', 'a.lang': 'Мова', 'a.scope': 'Ефір', 'a.spec': 'Спектр', 'a.fall': 'Водоспад', 'a.frame': 'Структура кадру',
      'scope.nosig': '— немає сигналу —',
      'doc.title': 'AIR//GAP — передавання даних звуком',
      'doc.desc': 'Акустичний модем у браузері: текст, JSON і криптоключі передаються звуком від динаміка до мікрофона — без Wi-Fi, Bluetooth та інтернету.'
    },
    en: {
      'nav.tests': 'Self-test', 'nav.how': 'How it works',
      'hero.k': 'acoustic data modem', 'hero.h': 'Data <em>through the air</em> — as sound',
      'hero.lead': 'One device sends text, JSON or a crypto key through its speaker; the other picks it up with the microphone and decodes it in real time. Right in the browser.',
      'hero.net': 'internet', 'hero.pair': 'pairing',
      'scope.t': 'Air · spectrum and waterfall', 'scope.zoomBand': 'full range', 'scope.zoomFull': 'channel only',
      'm.level': 'In-band level', 'm.sync': 'Sync', 'm.rx': 'Receiving', 'm.tx': 'Sending',
      'c.band': 'Band', 'c.ultra': 'Near-inaudible', 'c.audible': 'Audible', 'c.speed': 'Speed',
      'c.slow': 'Robust', 'c.normal': 'Normal', 'c.fast': 'Fast', 'c.vol': 'Volume',
      'c.auto': 'Auto “got it” / “repeat”', 'c.listen': 'Listen', 'c.stop': 'Stop listening',
      'bps': 'bit/s',
      't.chat': 'Chat', 't.key': 'Crypto key',
      'chat.empty': 'Messages will appear here. Open this page on a second device and tap “Listen” there.',
      'chat.ph': 'Message…', 'chat.ask': 'Ask to repeat', 'send': 'Send', 'copy': 'Copy', 'copied': 'Copied',
      'json.fmt': 'Format', 'json.got': 'Received JSON', 'json.bad': 'Not JSON: ', 'none': 'Nothing received yet.',
      'key.mine': 'Key to send · AES-256', 'key.gen0': 'Tap “Generate” — the key is created in this browser (crypto.getRandomValues).',
      'key.fp': 'Fingerprint', 'key.gen': 'Generate', 'key.got': 'Received key',
      'key.cmp': 'Compare fingerprints on both screens: if they match, the key arrived bit for bit.',
      'est': (b, s) => `${b} B · ≈ ${s} s on air`, 'tooLong': 'too long: 512 bytes max',
      'st.idle': 'Tap “Listen” to receive. Sending works without the microphone.',
      'st.listen': 'Listening on both bands: 17–19 kHz and 1–5 kHz…', 'st.sync': p => `Frame start detected (correlation ${p})…`,
      'st.got': 'Received ✓', 'st.bad': 'Packet damaged — repeat requested', 'st.badNo': 'Packet damaged — tap “Ask to repeat”',
      'st.tx': 'Sending…', 'st.txDone': 'Sent. Waiting for reply…', 'st.micErr': 'No microphone access: ',
      'st.noMic': 'This browser gives no microphone access. It needs https (GitHub Pages) and Safari/Chrome.',
      'st.hidden': 'The page went to the background — on iPhone, receiving stops.',
      'hint.ios': 'iPhone: turn off Silent mode (side switch) and keep the screen on. Above 17 kHz the iPhone speaker and mic are weak — “Audible” is more reliable.',
      'hint.mac': 'For near-inaudible mode, set the volume to max: at 17–19 kHz most people hear a faint whine or nothing.',
      'sys.ask': '“Repeat” request sent', 'sys.rep': 'The other side asks to repeat — resending',
      'sys.fail': 'Not delivered after 3 tries: move closer or choose “Robust” / “Audible”',
      'sys.bad': 'Packet damaged (noise or echo) — repeat requested', 'sys.badNo': 'Packet damaged — tap “Ask to repeat”',
      'sys.json': 'JSON received → JSON tab', 'sys.key': 'Crypto key received → “Crypto key” tab',
      'm.sending': 'sending…', 'm.sent': 'sent', 'm.ok': 'delivered ✓✓', 'm.retry': n => `retry ${n}…`, 'm.lost': 'not delivered',
      'm.fixed': n => n ? `bytes corrected: ${n}` : 'no errors',
      'band.ultra': '17–19 kHz', 'band.audible': '1–5 kHz',
      'how.t': 'How it works', 'how.sub': 'Every message is a short sound “frame”. The receiver keeps listening on both bands, catches the start of a frame and decodes it symbol by symbol as it arrives.',
      'f.ch': 'CHIRP', 'f.chS': 'band sweep, 0.12 s — sync', 'f.hd': 'HEADER', 'f.hdS': 'type · number · length + RS(6)',
      'f.dt': 'DATA', 'f.dtS': 'text, JSON or key, up to 512 bytes', 'f.crcS': 'check', 'f.rsS': '+16 bytes per block, interleaved',
      'k1.t': 'One tone at a time — 4 bits', 'k1.p': '16 frequencies = 16 values. MFSK rather than OFDM: a phone has a tiny speaker and rooms echo. A single pure tone gets the maximum loudness out of the speaker, and the receiver only has to find the loudest frequency — no precise phase sync or channel equalisation, which OFDM needs.',
      'k2.t': 'Two tone banks', 'k2.p': 'Even symbols use “even” frequencies, odd symbols “odd” ones. The echo of the previous symbol still hangs in the room, but it lands in the other bank and doesn’t confuse the receiver. Plus a guard interval before each analysis window.',
      'k3.t': 'Chirp and matched filter', 'k3.p': 'A frame starts with a sweep across the band. The receiver correlates the sound against it via FFT and finds the start to the exact sample, even when the noise is louder than the signal.',
      'k4.t': 'Correction and “repeat”', 'k4.p': 'Reed–Solomon fixes up to 8 bad bytes per block; bytes heard with low confidence are marked as erasures, so up to 16 can be fixed. CRC-32 catches the rest: if a packet can’t be saved, the receiver sends “repeat” by sound and the sender resends automatically.',
      's.mod': 'modulation, 2 banks × 16 tones', 's.rate': 'bit/s on air, by speed', 's.key': 'AES-256 key on “Fast”',
      's.ultra': 'near-inaudible band', 's.aud': 'audible band', 's.tests': 'automated codec tests',
      'try.t': 'Try it with two devices', 'try.sub': 'For example a laptop and an iPhone. Takes about two minutes.',
      'st.1': 'Open this page <b>on both devices</b>. On iPhone use Safari; turn off Silent mode and set the volume to max.',
      'st.2': 'On both, tap <b>“Listen”</b> and allow the microphone. The dot in the header turns green.',
      'st.3': 'Start with <b>“Audible”</b> and <b>“Normal”</b>. Put the devices 20–50 cm apart, speaker towards microphone.',
      'st.4': 'On the laptop type “Hello” in the chat and tap <b>“Send”</b>. Stripes run down the waterfall and the message appears on the iPhone. The laptop gets an audible “got it” and shows ✓✓.',
      'st.5': 'Now try <b>“Near-inaudible”</b>: best between two laptops or from a laptop to an iPhone. If it doesn’t arrive, move closer or go back to “Audible”.',
      'st.6': '<b>“Crypto key”</b> tab: “Generate” → “Send”. Compare the fingerprints on both screens — they must match. The <b>JSON</b> tab works the same way.',
      'st.7': 'Over the internet: on the laptop type a message, tap <b>“Make MP3”</b> → “Download” and send it via Telegram <b>as a file</b>. On the iPhone save it to Files, open this page and tap <b>“Open audio file”</b>.',
      'lim.t': 'Limitations, honestly',
      'l1.t': 'Speed', 'l1.p': 'It’s a modem, not Wi-Fi: 25 bytes per second on “Fast” and about 5 on “Robust”. A short message or a key takes 2–12 seconds; 512 bytes max per send.',
      'l2.t': 'Range', 'l2.p': 'Longest range: “Robust” on “Audible” — several metres in a room (up to 6–8 m in our echo simulation). “Normal” 1–2 m, “Fast” almost touching. Max volume and a speaker pointed at the mic help; noise, fabric and a hand over the mic hurt.',
      'l3.t': 'iPhone', 'l3.p': 'The iPhone speaker and mic barely work above 17 kHz — with an iPhone, “Audible” is more reliable. The mic only starts on a button tap; the screen must stay on and the page must stay open.',
      'foot': 'Portfolio concept. A technology demo: any microphone nearby hears the sound, so don’t send real secrets this way.',
      'foot.back': '← All work',
      'band.file': 'from file', 'm.file': 'saved as MP3',
      'file.t': 'Over the internet — as an MP3 file', 'file.make': '⤓ Make MP3', 'file.open': '⤒ Open audio file',
      'file.hint': 'When the devices are far apart: save the message from the open tab as an MP3 — in the band chosen above, audible or near-inaudible — and send it as a file (Telegram, WhatsApp, email). The file is always “Robust”: open it here, or play it aloud next to a phone that is listening.',
      'file.empty': { chat: 'Type a message in the chat field first.', json: 'The JSON has an error — fix it first.', key: '' },
      'file.making': 'Preparing MP3…', 'file.ultra': 'A near-inaudible file sounds almost silent — that’s normal. It’s more fragile: send it only as a file. If it doesn’t open, make the MP3 in “Audible”.', 'file.ready': (n, kb, s, b) => `Ready: ${n} · ${b} · ${kb} KB · ${s} s. Send it as a file — not as a voice message or screen recording, which damage the sound.`,
      'file.share': 'Share…', 'file.save': 'Download', 'file.reading': 'Reading file…', 'file.decoding': p => `Looking for the message in the sound… ${p}%`,
      'file.found': n => `✓ Received from file: ${n}. See the chat` + (n > 1 ? ' and tabs.' : '.'),
      'file.bad': 'The file is damaged: the sound was re-compressed or recorded through a microphone. Ask the sender to send the MP3 again — as a file.',
      'file.none': 'No message found: the file is damaged or is not an AIR//GAP MP3. Ask for it to be sent again — as a file.',
      'file.cant': 'Could not open the file: ', 'file.ask': 'Ask to send again', 'file.askText': 'The AIR//GAP file did not open. Please send the MP3 again — as a file, not a voice message.',
      'file.copied': 'Request text copied — paste it into your chat with the sender.', 'file.noLame': 'The MP3 module is still loading — tap again in a second.',
      'a.help': 'How to use', 'a.lang': 'Language', 'a.scope': 'Air', 'a.spec': 'Spectrum', 'a.fall': 'Waterfall', 'a.frame': 'Frame structure',
      'scope.nosig': '— no signal —',
      'doc.title': 'AIR//GAP — data over sound',
      'doc.desc': 'An acoustic modem in the browser: text, JSON and crypto keys travel as sound from speaker to microphone — no Wi-Fi, Bluetooth or internet.'
    }
  };
  let lang = store.get('lang', null);
  if (!T[lang]) { const n = (navigator.language || 'ru').slice(0, 2); lang = T[n] ? n : 'en'; }
  const t = (k, ...a) => { const v = T[lang][k] != null ? T[lang][k] : T.ru[k]; return typeof v === 'function' ? v(...a) : v; };

  // ───────────────────────── Состояние ─────────────────────────
  const S = {
    band: store.get('band', 'audible'), speed: store.get('speed', 0), vol: store.get('vol', 0.9), auto: store.get('auto', true),
    zoom: true, listening: false, ctx: null, an: null, txGain: null, mic: null, src: null, tap: null, rx: null,
    txUntil: 0, txStart: 0, txDur: 0, queue: Promise.resolve(), last: null, rxProg: 0, rxHold: 0, wake: null
  };
  if (!M.BANDS[S.band]) S.band = 'audible';
  if (!(S.speed >= 0 && S.speed <= 2)) S.speed = 1;
  const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  function applyLang() {
    document.documentElement.lang = lang;
    $all('[data-i]').forEach(el => { const v = t(el.dataset.i); if (typeof v === 'string') el.textContent = v; });
    $all('[data-i-html]').forEach(el => { el.innerHTML = t(el.dataset.iHtml); });
    $all('[data-i-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.iAria)); });
    $all('[data-i-title]').forEach(el => { el.title = t(el.dataset.iTitle); });
    document.title = t('doc.title');
    const md = $('meta[name="description"]'); if (md) md.setAttribute('content', t('doc.desc'));
    $all('[data-i-ph]').forEach(el => { el.placeholder = t(el.dataset.iPh); });
    $all('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    $('#listenT').textContent = t(S.listening ? 'c.stop' : 'c.listen');
    $('#zoom').textContent = t(S.zoom ? 'scope.zoomBand' : 'scope.zoomFull');
    $all('#speed button').forEach(b => { b.querySelector('small').textContent = Math.round(M.bitrate(+b.dataset.v)) + ' ' + t('bps'); });
    $('#hint').textContent = t(isIOS ? 'hint.ios' : 'hint.mac');
    if (!$('#keyMine').dataset.hex) $('#keyMine').textContent = t('key.gen0');
    if (!$('#keyGot').dataset.hex) $('#keyGot').textContent = t('none');
    if (!jsonGot) $('#jsonOut').innerHTML = `<p class="none">${esc(t('none'))}</p>`;
    $all('.msg[data-k]').forEach(renderMsg);
    if (S.statusKey) setStatus(S.statusKey, S.statusCls, S.statusArg);
    estimates();
  }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function setStatus(key, cls, arg) {
    S.statusKey = key; S.statusCls = cls; S.statusArg = arg;
    const el = $('#status');
    el.className = 'status' + (cls ? ' ' + cls : '');
    el.textContent = t(key, arg) + (key === 'st.micErr' ? (arg || '') : '');
  }

  function seg(id, key, cast) {
    const box = $('#' + id);
    const sync = () => $all('button', box).forEach(b => b.setAttribute('aria-pressed', String(cast(b.dataset.v) === S[key])));
    box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S[key] = cast(b.dataset.v); store.set(key, S[key]); sync(); estimates(); });
    sync();
  }

  // ───────────────────────── Аудио ─────────────────────────
  function ensureCtx() {
    if (!S.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      S.ctx = new AC({ latencyHint: 'interactive' });
      S.an = S.ctx.createAnalyser(); S.an.fftSize = 4096; S.an.smoothingTimeConstant = 0.15;
      S.an.minDecibels = -120; S.an.maxDecibels = -10;
      S.txGain = S.ctx.createGain(); S.txGain.gain.value = S.vol;
      S.txGain.connect(S.ctx.destination); S.txGain.connect(S.an);
      S.spec = new Float32Array(S.an.frequencyBinCount);
    }
    if (S.ctx.state !== 'running') S.ctx.resume();
    return S.ctx;
  }
  function audioSession(type) { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch (e) { /* старый Safari */ } }

  async function startListen() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { setStatus('st.noMic', 'err'); return; }
    audioSession('play-and-record');
    const ctx = ensureCtx();
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } });
    } catch (e) { setStatus('st.micErr', 'err', e.name || e.message); audioSession('playback'); return; }
    S.mic = stream;
    S.src = ctx.createMediaStreamSource(stream);
    S.src.connect(S.an);
    S.rx = new M.Receiver(ctx.sampleRate, { sync: onSync, progress: onProgress, frame: onFrame, bad: onBad });
    const feed = data => {
      if (!S.rx) return;
      if (ctx.currentTime < S.txUntil) { S.muted = true; return; }
      if (S.muted) { S.muted = false; S.rx.reset(); }
      S.rx.push(data);
    };
    const sink = ctx.createGain(); sink.gain.value = 0; sink.connect(ctx.destination);
    try {
      if (!ctx.audioWorklet) throw new Error('no worklet');
      if (!S.wl) { await ctx.audioWorklet.addModule('rx-worklet.js?v=1'); S.wl = true; }
      S.tap = new AudioWorkletNode(ctx, 'air-tap', { numberOfInputs: 1, numberOfOutputs: 1, channelCount: 1, channelCountMode: 'explicit' });
      S.tap.port.onmessage = e => feed(e.data);
    } catch (e) {
      S.tap = ctx.createScriptProcessor(2048, 1, 1);
      S.tap.onaudioprocess = e => feed(new Float32Array(e.inputBuffer.getChannelData(0)));
    }
    S.src.connect(S.tap); S.tap.connect(sink); S.sink = sink;
    S.listening = true;
    $('#listen').classList.add('on'); $('#dot').classList.add('on');
    $('#listenT').textContent = t('c.stop');
    setStatus('st.listen');
    try { if (navigator.wakeLock) S.wake = await navigator.wakeLock.request('screen'); } catch (e) { /* не страшно */ }
  }
  function stopListen() {
    if (S.mic) S.mic.getTracks().forEach(tr => tr.stop());
    [S.src, S.tap, S.sink].forEach(n => { try { n && n.disconnect(); } catch (e) { /* уже */ } });
    S.mic = S.src = S.tap = S.sink = S.rx = null;
    S.listening = false;
    $('#listen').classList.remove('on'); $('#dot').classList.remove('on');
    $('#listenT').textContent = t('c.listen');
    audioSession('playback');
    if (S.wake) { S.wake.release().catch(() => {}); S.wake = null; }
    setStatus('st.idle');
  }

  /** Ставит кадр в очередь передачи. Возвращает промис окончания звучания. */
  function transmit(f) {
    const run = () => new Promise(res => {
      const ctx = ensureCtx();
      if (!S.listening) audioSession('playback');
      const band = f.band || S.band, speed = f.speed != null ? f.speed : S.speed;
      const data = M.synth({ band, speed, type: f.type, id: f.id, payload: f.payload }, ctx.sampleRate);
      const buf = ctx.createBuffer(1, data.length, ctx.sampleRate);
      buf.getChannelData(0).set(data);
      const src = ctx.createBufferSource();
      src.buffer = buf; src.connect(S.txGain);
      const t0 = ctx.currentTime + 0.05;
      S.txStart = t0; S.txDur = buf.duration;
      S.txUntil = t0 + buf.duration + 0.25; // своё эхо не слушаем
      src.onended = () => setTimeout(res, 260);
      src.start(t0);
      if (f.type <= 2) setStatus('st.tx');
    });
    const p = S.queue.then(run);
    S.queue = p.catch(() => {});
    return p;
  }

  // ───────────────────────── Приём ─────────────────────────
  function onSync(e) {
    S.rxProg = 0.02; S.rxHold = 0;
    setStatus('st.sync', null, e.peak.toFixed(2));
  }
  function onProgress(e) { S.rxProg = e.done / e.total; }
  function finishRx() { S.rxProg = 1; S.rxHold = performance.now() + 1200; }

  function onFrame(f, viaFile) {
    if (!viaFile) finishRx();
    const T_ = M.TYPES;
    if (viaFile && (f.type === T_.ack || f.type === T_.nack)) return;
    if (f.type === T_.ack) {
      if (S.last && S.last.id === f.id) { S.last.state = 'ok'; renderMsg(S.last.el); setStatus('st.got', 'good'); }
      return;
    }
    if (f.type === T_.nack) {
      const L = S.last;
      if (L && (f.id === L.id || f.id === 0) && L.state !== 'ok') {
        if (L.tries < 3) {
          L.tries++; L.state = 'retry'; renderMsg(L.el); sys('sys.rep', 'warn');
          transmit({ type: L.type, id: L.id, payload: L.payload, band: L.band, speed: L.speed }).then(() => { if (L.state === 'retry') { L.state = 'sent'; renderMsg(L.el); } });
        } else { L.state = 'lost'; renderMsg(L.el); sys('sys.fail', 'warn'); }
      }
      return;
    }
    setStatus('st.got', 'good');
    const meta = { band: f.band, fixed: f.fixed, file: !!viaFile };
    if (f.type === T_.text) addMsg('in', M.fromUtf8(f.payload), meta);
    else if (f.type === T_.json) { showJson(M.fromUtf8(f.payload)); addMsg('in', '{ JSON }', meta, 'sys.json'); flag('json'); }
    else if (f.type === T_.key) { showKey(f.payload); addMsg('in', '🔑 ' + hex(f.payload).slice(0, 23) + '…', meta, 'sys.key'); flag('key'); }
    if (S.auto && !viaFile) setTimeout(() => transmit({ type: T_.ack, id: f.id, band: f.band, speed: f.speed }), 350); // ответ той же скоростью: на расстоянии быстрый ответ не дойдёт
  }
  function onBad(b) {
    finishRx();
    if (b.type === M.TYPES.ack || b.type === M.TYPES.nack) return;
    if (S.auto) {
      setStatus('st.bad', 'warn'); sys('sys.bad', 'warn');
      setTimeout(() => transmit({ type: M.TYPES.nack, id: b.id || 0, band: b.band, speed: b.speed != null ? b.speed : 0 }), 350);
    } else { setStatus('st.badNo', 'warn'); sys('sys.badNo', 'warn'); }
  }

  // ───────────────────────── Сообщения ─────────────────────────
  const log = $('#log');
  function addMsg(dir, text, meta, sysKey) {
    const empty = $('.empty', log); if (empty) empty.remove();
    const el = document.createElement('div');
    el.className = 'msg ' + dir;
    el.dataset.k = '1';
    el._d = { dir, text, meta, sysKey };
    renderMsg(el);
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    return el;
  }
  function sys(key, cls) {
    const el = addMsg('sys', '', null, key);
    if (cls) el.classList.add(cls);
  }
  function renderMsg(el) {
    const d = el._d; if (!d) return;
    if (d.dir === 'sys') { el.textContent = t(d.sysKey); return; }
    const time = new Date(d.meta.at || (d.meta.at = Date.now())).toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' });
    let meta = `${time} · ${t('band.' + d.meta.band)}`;
    if (d.dir === 'in' && d.meta.file) meta += ' · ' + t('band.file');
    if (d.dir === 'in') meta += ' · ' + t('m.fixed', d.meta.fixed);
    if (d.dir === 'out') {
      const L = d.meta.ref;
      meta += ' · ' + (L.state === 'file' ? t('m.file') : L.state === 'ok' ? t('m.ok') : L.state === 'retry' ? t('m.retry', L.tries) : L.state === 'lost' ? t('m.lost') : L.state === 'sending' ? t('m.sending') : t('m.sent'));
    }
    const body = d.sysKey ? `${esc(d.text)}\n<span class="meta" style="color:var(--amb)">${esc(t(d.sysKey))}</span>` : esc(d.text);
    el.innerHTML = body + `<span class="meta">${esc(meta)}</span>`;
  }

  function newId() { let id; do { id = 1 + (Math.random() * 255 | 0); } while (S.last && id === S.last.id); return id; }
  function send(type, payload, label) {
    if (!payload.length || payload.length > M.MAXLEN) return;
    const L = { id: newId(), type, payload, band: S.band, speed: S.speed, tries: 0, state: 'sending' };
    S.last = L;
    L.el = addMsg('out', label, { band: S.band, ref: L });
    transmit(L).then(() => {
      if (L.state === 'sending') { L.state = 'sent'; renderMsg(L.el); }
      if (S.statusKey === 'st.tx') setStatus(S.listening ? 'st.txDone' : 'st.idle');
    });
  }

  function estimates() {
    const est = (bytes, el) => {
      if (!el) return;
      if (bytes > M.MAXLEN) { el.innerHTML = `<span class="over">${esc(t('tooLong'))}</span>`; return; }
      el.textContent = bytes ? t('est', bytes, M.frameDuration(bytes, S.speed).toFixed(1).replace('.', lang === 'en' ? '.' : ',')) : '';
    };
    est(M.utf8($('#chatIn').value).length, $('#chatEst'));
    est(M.utf8(minJson() || $('#jsonIn').value).length, $('#jsonEst'));
    est(32, $('#keyEst'));
  }

  // чат
  $('#chatF').addEventListener('submit', e => {
    e.preventDefault();
    const v = $('#chatIn').value.trim();
    const b = M.utf8(v);
    if (!b.length || b.length > M.MAXLEN) return;
    send(M.TYPES.text, b, v);
    $('#chatIn').value = ''; estimates();
  });
  $('#chatIn').addEventListener('input', estimates);
  $('#askRep').addEventListener('click', () => { transmit({ type: M.TYPES.nack, id: 0, speed: S.speed }); sys('sys.ask'); });

  // JSON
  const jsonIn = $('#jsonIn');
  jsonIn.value = JSON.stringify({ cmd: 'unlock', door: 3, ttl: 60, nonce: 'a91f' }, null, 2);
  let jsonGot = null;
  function minJson() { try { return JSON.stringify(JSON.parse(jsonIn.value)); } catch (e) { return null; } }
  jsonIn.addEventListener('input', () => {
    const ok = minJson() != null || !jsonIn.value.trim();
    jsonIn.classList.toggle('bad', !ok);
    $('#jsonErr').textContent = ok ? '' : t('json.bad').replace(/: $/, '');
    estimates();
  });
  $('#jsonFmt').addEventListener('click', () => { const m = minJson(); if (m) jsonIn.value = JSON.stringify(JSON.parse(m), null, 2); });
  $('#jsonB').addEventListener('click', () => {
    let m;
    try { m = JSON.stringify(JSON.parse(jsonIn.value)); } catch (e) { $('#jsonErr').textContent = t('json.bad') + e.message; jsonIn.classList.add('bad'); return; }
    send(M.TYPES.json, M.utf8(m), m.length > 80 ? m.slice(0, 77) + '…' : m);
  });
  function showJson(s) {
    jsonGot = s;
    let pretty = s;
    try { pretty = JSON.stringify(JSON.parse(s), null, 2); } catch (e) { /* покажем как есть */ }
    $('#jsonOut').innerHTML = `<pre>${esc(pretty)}</pre>`;
  }

  // ключ
  const hex = b => Array.from(b, x => x.toString(16).padStart(2, '0')).join(' ').toUpperCase();
  async function fingerprint(b) {
    try { const h = new Uint8Array(await crypto.subtle.digest('SHA-256', b)); return hex(h.slice(0, 6)).replace(/ /g, '').match(/.{4}/g).join('-'); }
    catch (e) { return M.crc32(b).toString(16).toUpperCase().padStart(8, '0').match(/.{4}/g).join('-'); }
  }
  let myKey = null;
  $('#keyGen').addEventListener('click', async () => {
    myKey = crypto.getRandomValues(new Uint8Array(32));
    const el = $('#keyMine'); el.classList.remove('empty'); el.dataset.hex = '1'; el.textContent = hex(myKey);
    $('#fpMine').textContent = await fingerprint(myKey);
    $('#keyB').disabled = false; $('#keyCopy').disabled = false;
  });
  $('#keyB').addEventListener('click', () => { if (myKey) send(M.TYPES.key, myKey, '🔑 ' + hex(myKey).slice(0, 23) + '…'); });
  function copy(text, btn) {
    const done = () => { const o = btn.textContent; btn.textContent = t('copied'); setTimeout(() => { btn.textContent = o; }, 1200); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, () => {});
  }
  $('#keyCopy').addEventListener('click', e => myKey && copy(hex(myKey).replace(/ /g, ''), e.currentTarget));
  let gotKey = null;
  async function showKey(b) {
    gotKey = b;
    const el = $('#keyGot'); el.classList.remove('empty'); el.dataset.hex = '1'; el.textContent = hex(b);
    $('#fpGot').textContent = await fingerprint(b);
    $('#keyGotCopy').hidden = false;
  }
  $('#keyGotCopy').addEventListener('click', e => gotKey && copy(hex(gotKey).replace(/ /g, ''), e.currentTarget));

  // вкладки
  function tab(name) {
    $all('.tabs button').forEach(b => { const on = b.dataset.tab === name; b.setAttribute('aria-selected', String(on)); if (on) b.classList.remove('new'); });
    ['chat', 'json', 'key'].forEach(n => { $('#p-' + n).hidden = n !== name; });
    S.tab = name;
  }
  function flag(name) { if (S.tab !== name) $(`.tabs button[data-tab="${name}"]`).classList.add('new'); }
  $all('.tabs button').forEach(b => b.addEventListener('click', () => tab(b.dataset.tab)));
  S.tab = 'chat';

  // управление
  seg('band', 'band', String);
  seg('speed', 'speed', Number);
  $('#vol').value = S.vol;
  $('#vol').addEventListener('input', e => { S.vol = +e.target.value; store.set('vol', S.vol); if (S.txGain) S.txGain.gain.value = S.vol; });
  $('#auto').checked = S.auto;
  $('#auto').addEventListener('change', e => { S.auto = e.target.checked; store.set('auto', S.auto); });
  $('#listen').addEventListener('click', () => { if (S.listening) stopListen(); else startListen(); });
  $('#zoom').addEventListener('click', () => { S.zoom = !S.zoom; $('#zoom').textContent = t(S.zoom ? 'scope.zoomBand' : 'scope.zoomFull'); });
  $all('.lang button').forEach(b => b.addEventListener('click', () => { lang = b.dataset.lang; store.set('lang', lang); applyLang(); }));
  document.addEventListener('visibilitychange', () => { if (document.hidden && S.listening && isIOS) setStatus('st.hidden', 'warn'); else if (!document.hidden && S.listening) setStatus('st.listen'); });

  // ───────────────────────── Визуализация ─────────────────────────
  const spec = $('#spec'), fall = $('#fall');
  const sctx = spec.getContext('2d'), fctx = fall.getContext('2d');
  const LUT = (() => {
    const stops = [[0, [3, 8, 6]], [0.35, [8, 52, 38]], [0.6, [28, 150, 96]], [0.82, [124, 255, 178]], [1, [244, 255, 233]]];
    const out = new Uint8Array(256 * 3);
    for (let i = 0; i < 256; i++) {
      const v = i / 255; let k = 0; while (k < stops.length - 2 && v > stops[k + 1][0]) k++;
      const [a, ca] = stops[k], [b, cb] = stops[k + 1], f = Math.min(1, Math.max(0, (v - a) / (b - a)));
      for (let c = 0; c < 3; c++) out[i * 3 + c] = Math.round(ca[c] + (cb[c] - ca[c]) * f);
    }
    return out;
  })();
  function fit(cv) {
    const dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; return true; }
    return false;
  }
  function range() {
    const b = M.BANDS[S.band];
    if (!S.zoom) return [0, 22050];
    const top = b.f0 + 31 * b.df, pad = (top - b.f0) * 0.18;
    return [b.f0 - pad, top + pad];
  }
  function drawSpec(now) {
    fit(spec);
    const w = spec.width, h = spec.height, dpr = w / spec.clientWidth;
    sctx.clearRect(0, 0, w, h);
    const [f0, f1] = range(), fx = f => (f - f0) / (f1 - f0) * w;
    // сетка
    sctx.strokeStyle = 'rgba(124,255,178,.07)'; sctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) { const y = Math.round(h * i / 4) + .5; sctx.beginPath(); sctx.moveTo(0, y); sctx.lineTo(w, y); sctx.stroke(); }
    // полоса канала и тоны
    for (const id of ['ultra', 'audible']) {
      const b = M.BANDS[id], a = fx(b.f0), z = fx(b.f0 + 31 * b.df);
      if (z < 0 || a > w) continue;
      sctx.fillStyle = id === S.band ? 'rgba(124,255,178,.06)' : 'rgba(111,227,255,.04)';
      sctx.fillRect(a, 0, z - a, h);
      if (S.zoom && id === S.band) {
        for (let k = 0; k < 32; k++) { const x = Math.round(fx(b.f0 + k * b.df)) + .5; sctx.strokeStyle = k % 2 ? 'rgba(111,227,255,.12)' : 'rgba(124,255,178,.12)'; sctx.beginPath(); sctx.moveTo(x, h * .82); sctx.lineTo(x, h); sctx.stroke(); }
      }
    }
    // подписи частот
    sctx.fillStyle = 'rgba(127,156,143,.8)'; sctx.font = `${10 * dpr}px "JetBrains Mono", monospace`; sctx.textBaseline = 'top';
    const step = S.zoom ? (f1 - f0 > 3000 ? 1000 : 500) : 4000;
    for (let f = Math.ceil(f0 / step) * step; f < f1; f += step) { const x = fx(f); sctx.fillText((f / 1000).toFixed(step < 1000 ? 1 : 0) + 'k', x + 3 * dpr, 4 * dpr); }
    if (!S.an) { sctx.fillStyle = 'rgba(76,100,89,.9)'; sctx.textAlign = 'center'; sctx.fillText(t('scope.nosig'), w / 2, h / 2 - 6 * dpr); sctx.textAlign = 'left'; return null; }
    S.an.getFloatFrequencyData(S.spec);
    const sr = S.ctx.sampleRate, bin = sr / S.an.fftSize, row = new Float32Array(w);
    for (let x = 0; x < w; x++) {
      const fa = f0 + (f1 - f0) * x / w, fb = f0 + (f1 - f0) * (x + 1) / w;
      let i0 = Math.floor(fa / bin), i1 = Math.max(i0 + 1, Math.ceil(fb / bin)), mx = -140;
      for (let i = i0; i < i1 && i < S.spec.length; i++) if (S.spec[i] > mx) mx = S.spec[i];
      row[x] = Math.min(1, Math.max(0, (mx + 115) / 90));
    }
    const grad = sctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(124,255,178,.55)'); grad.addColorStop(1, 'rgba(124,255,178,0)');
    sctx.beginPath(); sctx.moveTo(0, h);
    for (let x = 0; x < w; x++) sctx.lineTo(x, h - row[x] * (h - 14 * dpr));
    sctx.lineTo(w, h); sctx.closePath(); sctx.fillStyle = grad; sctx.fill();
    sctx.beginPath();
    for (let x = 0; x < w; x++) { const y = h - row[x] * (h - 14 * dpr); x ? sctx.lineTo(x, y) : sctx.moveTo(x, y); }
    sctx.strokeStyle = '#7CFFB2'; sctx.lineWidth = 1.2 * dpr; sctx.stroke();
    return row;
  }
  let fallImg = null;
  function drawFall(row) {
    if (fit(fall) || !fallImg) { fctx.fillStyle = '#030806'; fctx.fillRect(0, 0, fall.width, fall.height); fallImg = fctx.createImageData(fall.width, 1); }
    if (!row) return;
    const w = fall.width;
    fctx.drawImage(fall, 0, 0, w, fall.height - 1, 0, 1, w, fall.height - 1);
    const d = fallImg.data;
    for (let x = 0; x < w; x++) { const v = Math.round(Math.pow(row[Math.min(row.length - 1, Math.floor(x * row.length / w))], 1.3) * 255) * 3; d[x * 4] = LUT[v]; d[x * 4 + 1] = LUT[v + 1]; d[x * 4 + 2] = LUT[v + 2]; d[x * 4 + 3] = 255; }
    fctx.putImageData(fallImg, 0, 0);
  }
  function bar(id, frac, label) { $('#' + id).style.width = (Math.max(0, Math.min(1, frac)) * 100).toFixed(1) + '%'; $('#' + id + 'v').textContent = label; }
  let lastFall = 0;
  function frame(now) {
    const row = drawSpec(now);
    if (now - lastFall > 28) { drawFall(row); lastFall = now; }
    const ch = S.rx && S.rx.channel(S.band);
    if (ch) {
      const db = Math.max(-100, ch.level);
      bar('lvl', (db + 100) / 80, db.toFixed(0) + ' dB');
      bar('sync', ch.sync, ch.sync.toFixed(2));
      ch.sync *= 0.97;
    } else { bar('lvl', 0, '—'); bar('sync', 0, '—'); }
    if (S.rxHold && now > S.rxHold) { S.rxProg = 0; S.rxHold = 0; }
    bar('rx', S.rxProg, S.rxProg ? Math.round(S.rxProg * 100) + '%' : '—');
    if (S.ctx && S.ctx.currentTime < S.txStart + S.txDur + 0.3 && S.txDur) {
      const p = (S.ctx.currentTime - S.txStart) / S.txDur;
      bar('tx', p, p > 0 ? Math.min(100, Math.round(p * 100)) + '%' : '…');
    } else bar('tx', 0, '—');
    requestAnimationFrame(frame);
  }

  // ───────────────────────── MP3-файл (через интернет) ─────────────────────────
  function initFile() {
    const box = $('#fileRes'), F = window.AirFile;
    let lastUrl = null;
    const show = (cls, html) => { box.hidden = false; box.className = 'fres' + (cls ? ' ' + cls : ''); box.innerHTML = html; };
    const short = s => s.length > 80 ? s.slice(0, 77) + '…' : s;
    function current() {
      if (S.tab === 'chat') { const v = $('#chatIn').value.trim(); return v ? { type: M.TYPES.text, payload: M.utf8(v), label: v, kind: 'text' } : null; }
      if (S.tab === 'json') { const m = minJson(); return m ? { type: M.TYPES.json, payload: M.utf8(m), label: short(m), kind: 'json' } : null; }
      if (!myKey) $('#keyGen').click(); // ключ создаётся сразу, отпечаток — чуть позже
      return { type: M.TYPES.key, payload: myKey, label: '🔑 ' + hex(myKey).slice(0, 23) + '…', kind: 'key' };
    }
    function make() {
      const c = current();
      if (!c) { show('warn', esc(t('file.empty')[S.tab])); return; }
      if (c.payload.length > M.MAXLEN) { show('warn', esc(t('tooLong'))); return; }
      if (!window.lamejs) { show('warn', esc(t('file.noLame'))); return; }
      show('', esc(t('file.making')));
      setTimeout(() => {
        const id = newId();
        const samples = F.fileSamples({ type: c.type, id, payload: c.payload, speed: 0, band: S.band }); // «Надёжно»: файл часто проигрывают вслух
        const blob = F.encodeMp3(samples, F.SR, F.KBPS[S.band]);
        const d = new Date(), hm = String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0');
        const name = `airgap-${c.kind}-${S.band === 'ultra' ? 'ultra-' : ''}${hm}.mp3`, file = new File([blob], name, { type: 'audio/mpeg' });
        if (lastUrl) URL.revokeObjectURL(lastUrl);
        lastUrl = URL.createObjectURL(blob);
        const canShare = !!(navigator.canShare && navigator.canShare({ files: [file] }));
        show('ok', `<p>${esc(t('file.ready', name, Math.max(1, Math.round(blob.size / 1024)), (samples.length / F.SR).toFixed(1), t('band.' + S.band)))}</p>` +
          (S.band === 'ultra' ? `<p class="warn">${esc(t('file.ultra'))}</p>` : '') +
          `<audio controls preload="metadata" src="${lastUrl}"></audio><div class="acts">` +
          (canShare ? `<button class="btn" id="fShare" type="button">${esc(t('file.share'))}</button>` : '') +
          `<a class="btn${canShare ? ' ghost' : ''}" id="fSave" href="${lastUrl}" download="${name}">${esc(t('file.save'))}</a></div>`);
        if (canShare) $('#fShare').addEventListener('click', () => navigator.share({ files: [file], title: 'AIR//GAP' }).catch(() => {}));
        const L = { id, type: c.type, payload: c.payload, band: S.band, speed: S.speed, tries: 0, state: 'file' };
        L.el = addMsg('out', c.label, { band: S.band, file: true, ref: L });
        if (S.tab === 'chat') { $('#chatIn').value = ''; estimates(); }
      }, 30);
    }
    function askAgain(key) {
      show(key === 'file.bad' ? 'err' : 'warn', `<p>${esc(t(key))}</p><div class="acts"><button class="btn" id="fAsk" type="button">${esc(t('file.ask'))}</button></div>`);
      $('#fAsk').addEventListener('click', () => {
        const text = t('file.askText') + ' ' + location.href.split('#')[0];
        const copied = () => { const p = document.createElement('p'); p.textContent = t('file.copied'); box.appendChild(p); };
        if (navigator.share) navigator.share({ text }).catch(() => {});
        else if (navigator.clipboard) navigator.clipboard.writeText(text).then(copied, () => {});
      });
    }
    async function open(file) {
      show('', esc(t('file.reading')));
      try {
        const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
        const a = await F.readFile(file, new OAC(1, 1, F.SR));
        const r = await F.decodeSamples(a.x, a.sr, p => {
          box.textContent = t('file.decoding', Math.round(p * 100));
          S.rxProg = p; S.rxHold = 0;
        });
        finishRx();
        if (r.frames.length) { r.frames.forEach(f => onFrame(f, true)); show('ok', esc(t('file.found', r.frames.length))); }
        else askAgain(r.bad.length ? 'file.bad' : 'file.none');
      } catch (err) {
        finishRx();
        show('err', esc(t('file.cant') + ((err && (err.message || err.name)) || '?')));
      }
    }
    $('#mkMp3').addEventListener('click', make);
    $('#openF').addEventListener('change', e => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) open(f); });
    $('#openL').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('#openF').click(); } });
  }

  applyLang();
  setStatus('st.idle');
  requestAnimationFrame(frame);
  // для автотестов страницы
  window.__air = { S, transmit, onFrame, onBad };
  initFile();
})();
