/* WI·RAY — интерфейс: демо-квартира (симуляция) или живой сигнал от программы wiray.py; языки RU/ES/EN/UK. */
(function () {
  'use strict';
  const W = window.WiRay, P = W.PLAN, MP = window.WiRayMyPlan;
  const $ = (s, r) => (r || document).querySelector(s);
  const $all = (s, r) => Array.from((r || document).querySelectorAll(s));
  const store = {
    get(k, d) { try { const v = localStorage.getItem('wiray.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('wiray.' + k, JSON.stringify(v)); } catch (e) { /* приватный режим */ } }
  };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ───────────────────────── Тексты ─────────────────────────
  const T = {
    ru: {
      'meta.title': 'WI·RAY — рентген комнаты через Wi-Fi', 'meta.desc': 'Радар движения и присутствия из обычного Wi-Fi: искажения радиоволн между роутером и устройствами превращаются в тепловую карту движения — даже за закрытой дверью.', 'aria.lang': 'Язык', 'aria.radar': 'Радар', 'aria.plan': 'План квартиры с тепловой картой возмущений Wi-Fi',
      'hw.mine': 'Моя квартира', 'hw.mineS': 'свой план', 'ed.open': '✎ Нарисовать мою квартиру', 'unit.m': 'м',
      'ed.move': 'Двигать', 'ed.wall': 'Стена', 'ed.door': 'Дверь', 'ed.zone': 'Зона тревоги', 'ed.erase': 'Ластик', 'ed.size': 'Размер, м',
      'ed.esp': '+ датчик ESP32', 'ed.suggest': 'Расставить 6 датчиков', 'ed.reset': 'Шаблон', 'ed.done': 'Готово', 'ed.links': 'Датчики от программы — нажмите, чтобы поставить на план:',
      'ed.h.move': 'Перетащите роутер, компьютер и датчики туда, где они стоят у вас.',
      'ed.h.wall': 'Проведите вдоль стены — она ляжет ровно, с шагом 25 см. Наружные стены уже есть: задайте размер квартиры.',
      'ed.h.door': 'Проведите по стене там, где дверь, — в стене появится проём.',
      'ed.h.zone': 'Обведите прямоугольником место, где нужна тревога, — например, комнату за дверью.',
      'ed.h.erase': 'Нажмите на стену, дверь, датчик или зону, чтобы убрать.',
      'note.short': 'Роутер и компьютер стоят рядом — это одна короткая пара. Она почувствует движение рядом с ними, но не скажет где и почти не видит сквозь стены. Чтобы на плане появлялись люди, нужны 6 датчиков ESP32 по стенам: «Нарисовать мою квартиру» → «Расставить 6 датчиков» — и демо покажет, как это будет.',
      'note.one': 'Одна пара: видно «есть движение», но не где. Для точек людей на плане нужны датчики ESP32 — лучше 6, по стенам.',
      'note.try': 'Примерка: так радар будет работать в вашей квартире с этими датчиками (физическая симуляция). Нажмите на план — человек пойдёт туда.',
      'note.place': 'Программа прислала датчики, которых нет на плане. Нажмите «Нарисовать мою квартиру» и поставьте их туда, где они стоят.',
      'room.zone': 'Зона тревоги', 'room.out': 'Вне зоны тревоги', 'plan.zone': 'зона тревоги',
      'door.subMine': 'Зона тревоги на вашем плане', 'door.noZone': 'Нет зоны', 'door.noZoneS': 'Нарисуйте зону тревоги в редакторе плана.',
      'nav.how': 'Как это работает', 'nav.live': 'Свой компьютер', 'nav.tests': 'Самопроверка',
      'hero.k': 'Wi-Fi CSI · радар движения и присутствия', 'hero.h': 'Рентген комнаты <em>через Wi-Fi</em>',
      'hero.lead': 'Человек — это 60 % воды: он гасит и отражает радиоволны роутера. Мы слушаем, как искажается сигнал между роутером и устройствами, и превращаем это в тепловую карту движения — даже за закрытой дверью.',
      'chip.cam': 'камеры', 'chip.pir': 'датчики движения', 'chip.wall': 'сквозь стены', 'chip.csi': '52 поднесущие CSI',
      'src.demo': 'Демо-квартира', 'src.live': 'Свой компьютер', 'tap': 'Нажмите на план — человек пойдёт туда',
      'c.hw': 'Оборудование', 'hw.laptop': 'Ноутбук + роутер', 'hw.laptopS': 'RSSI · 1 пара', 'hw.mesh': 'Роутер + 6 датчиков ESP32', 'hw.meshS': 'CSI · 28 пар',
      'c.scen': 'Что происходит', 'sc.story': 'Сюжет', 'sc.empty': 'Никого', 'sc.walk': 'Ходит', 'sc.behind': 'За дверью', 'sc.two': 'Двое', 'sc.still': 'Сидит',
      'c.truth': 'Подсмотреть, где люди на самом деле', 'c.sens': 'Чувствительность', 'c.cal': 'Откалибровать',
      'l.connect': 'Подключиться', 'l.disconnect': 'Отключиться', 'l.doorLink': 'Пара «за дверью»', 'l.none': '— не выбрана —',
      's.k': 'Состояние', 'd.k': 'За дверью', 'm.k': 'Возмущение эфира', 'm.ago': '−60 с', 'm.thr': '- - порог тревоги', 'm.now': 'сейчас',
      'b.k': 'Дыхание', 'log.k': 'Журнал', 'log.none': 'Пока тихо.', 'copy': 'Копировать', 'copied': 'Скопировано',
      'conn.demo': 'симуляция · 20 кадров/с', 'conn.off': 'нет связи с программой', 'conn.wait': 'подключаюсь…', 'conn.on': (src, hz) => `${src} · ${hz} кадров/с`,
      'st.cal': 'Калибровка', 'st.calS': 'Запоминаю «тишину» эфира в пустой квартире.',
      'st.hush': 'Тихо', 'st.hushS': 'Движение стихло. Слушаю дыхание — остался ли кто-то.', 'st.empty': 'Никого', 'st.emptyS': 'Эфир спокоен, дыхания не слышно.',
      'st.quiet': 'Тихо', 'st.quietS': 'Движения нет. Неподвижного человека по RSSI не видно.',
      'st.motion': 'Движение', 'st.motionRoom': (room) => `${room} · точность ≈ 0,5 м`, 'st.motionX': (x) => `Эфир дрожит в ${x} раз сильнее обычного.`,
      'st.still': 'Кто-то есть', 'st.stillS': (n) => `Не двигается, дышит ~${n} раз в минуту.`,
      'room.living': 'Гостиная', 'room.bed': 'Спальня',
      'door.on': 'Движение!', 'door.off': 'Тихо', 'door.sub': 'Спальня · дверь закрыта', 'door.na': 'Не видно', 'door.naS': 'Одна пара не знает, где человек — нужны датчики по обе стороны стены.',
      'door.pick': 'Выберите пару ниже', 'door.link': (id) => `Пара ${id}`,
      'wf.csi': 'CSI · 52 поднесущие', 'wf.csiAx': 'цвет = дрожание амплитуды', 'wf.rssi': 'RSSI · уровень до роутера', 'wf.rssiAx': 'дБм; серым — задержка ответа роутера',
      'b.listen': (s) => `Слушаю… ${s} из 25 с`, 'b.per': 'раз/мин', 'b.found': 'пик дыхания в спектре CSI', 'b.moving': 'во время движения не считается',
      'b.none': 'пика дыхания нет', 'b.rssi': 'по RSSI не видно — нужен CSI (ESP32)', 'b.dash': '—',
      'ev.empty': 'Пусто — эфир спокоен', 'ev.motion': 'Движение', 'ev.zone': 'Тревога: движение за дверью', 'ev.still': (n) => `Кто-то есть · дыхание ~${n}/мин`, 'ev.cal': 'Калибровка',
      'ev.conn': 'Программа подключена', 'ev.lost': 'Связь с программой потеряна',
      'ov.cal': 'Калибровка', 'ov.calDemo': 'Представим, что все вышли: запоминаю «тишину» эфира.', 'ov.calLive': 'Не входите в комнату — запоминаю «тишину» эфира.',
      'ov.leave': (n) => `Выйдите из комнаты: ${n}…`, 'ov.leaveS': 'Калибровка начнётся сама. Никого не должно быть между ноутбуком и роутером.',
      'ov.off': 'Нет связи с программой', 'ov.offS': 'Запустите wiray.py на этом компьютере (инструкция ниже) и нажмите «Подключиться».',
      'live.note': 'Страница слушает программу wiray.py на этом компьютере: <b>ws://localhost:8787</b>. Данные никуда не уходят.',
      'live.ios': 'На iPhone и iPad живой режим недоступен: Apple не даёт приложениям читать сигнал Wi-Fi. Запустите программу на ноутбуке, а здесь смотрите демо.',
      'live.safari': 'Если не подключается — откройте страницу, которую показывает сама программа: <b>http://localhost:8787</b>.',
      'node.router': 'роутер', 'node.pc': 'ноутбук', 'node.this': 'этот компьютер',
      'plan.single': 'Одна пара: видно «есть движение», но не где', 'plan.truth': 'на самом деле', 'plan.door': 'дверь закрыта', 'plan.entr': 'вход',
      'how.h': 'Как это работает', 'live.h': 'Запустить на своём компьютере', 'lim.h': 'Честно о пределах',
      'foot': 'Концепт для портфолио. Демо — физическая симуляция квартиры (вымышленной); живой режим работает с вашим ноутбуком или платами ESP32.', 'foot.back': '← Все работы'
    },
    es: {
      'meta.title': 'WI·RAY — rayos X de la habitación con Wi-Fi', 'meta.desc': 'Radar de movimiento y presencia con el Wi-Fi de siempre: las distorsiones de las ondas entre el router y los dispositivos se convierten en un mapa de calor del movimiento, incluso tras una puerta cerrada.', 'aria.lang': 'Idioma', 'aria.radar': 'Radar', 'aria.plan': 'Plano del piso con el mapa de calor de las perturbaciones del Wi-Fi',
      'hw.mine': 'Mi piso', 'hw.mineS': 'plano propio', 'ed.open': '✎ Dibujar mi piso', 'unit.m': 'm',
      'ed.move': 'Mover', 'ed.wall': 'Pared', 'ed.door': 'Puerta', 'ed.zone': 'Zona de alarma', 'ed.erase': 'Borrar', 'ed.size': 'Tamaño, m',
      'ed.esp': '+ sensor ESP32', 'ed.suggest': 'Colocar 6 sensores', 'ed.reset': 'Plantilla', 'ed.done': 'Listo', 'ed.links': 'Sensores del programa — pulsa para ponerlos en el plano:',
      'ed.h.move': 'Arrastra el router, el ordenador y los sensores a donde están en tu casa.',
      'ed.h.wall': 'Traza a lo largo de la pared: quedará recta, en pasos de 25 cm. Las paredes exteriores ya están: indica el tamaño del piso.',
      'ed.h.door': 'Traza sobre la pared donde está la puerta: aparecerá un hueco.',
      'ed.h.zone': 'Rodea con un rectángulo el lugar donde quieres la alarma, por ejemplo la habitación tras la puerta.',
      'ed.h.erase': 'Toca una pared, puerta, sensor o zona para quitarla.',
      'note.short': 'El router y el ordenador están juntos: es un solo enlace corto. Notará movimiento cerca de ellos, pero no dirá dónde y casi no ve a través de paredes. Para ver personas en el plano hacen falta 6 sensores ESP32 en las paredes: «Dibujar mi piso» → «Colocar 6 sensores», y la demo mostrará cómo sería.',
      'note.one': 'Un enlace: se ve «hay movimiento», pero no dónde. Para ver personas en el plano hacen falta sensores ESP32, mejor 6 en las paredes.',
      'note.try': 'Prueba: así funcionaría el radar en tu piso con estos sensores (simulación física). Toca el plano y la persona irá allí.',
      'note.place': 'El programa envió sensores que no están en el plano. Pulsa «Dibujar mi piso» y colócalos donde están.',
      'room.zone': 'Zona de alarma', 'room.out': 'Fuera de la zona', 'plan.zone': 'zona de alarma',
      'door.subMine': 'Zona de alarma de tu plano', 'door.noZone': 'Sin zona', 'door.noZoneS': 'Dibuja una zona de alarma en el editor del plano.',
      'nav.how': 'Cómo funciona', 'nav.live': 'Tu ordenador', 'nav.tests': 'Autodiagnóstico',
      'hero.k': 'Wi-Fi CSI · radar de movimiento y presencia', 'hero.h': 'Rayos X de la habitación <em>por Wi-Fi</em>',
      'hero.lead': 'Una persona es un 60 % agua: absorbe y refleja las ondas del router. Escuchamos cómo se deforma la señal entre el router y los dispositivos y lo convertimos en un mapa de calor del movimiento, incluso tras una puerta cerrada.',
      'chip.cam': 'cámaras', 'chip.pir': 'sensores de movimiento', 'chip.wall': 'a través de paredes', 'chip.csi': '52 subportadoras CSI',
      'src.demo': 'Piso de demostración', 'src.live': 'Tu ordenador', 'tap': 'Toca el plano: la persona irá allí',
      'c.hw': 'Equipo', 'hw.laptop': 'Portátil + router', 'hw.laptopS': 'RSSI · 1 enlace', 'hw.mesh': 'Router + 6 sensores ESP32', 'hw.meshS': 'CSI · 28 enlaces',
      'c.scen': 'Qué pasa', 'sc.story': 'Historia', 'sc.empty': 'Nadie', 'sc.walk': 'Camina', 'sc.behind': 'Tras la puerta', 'sc.two': 'Dos', 'sc.still': 'Sentado',
      'c.truth': 'Ver dónde están de verdad', 'c.sens': 'Sensibilidad', 'c.cal': 'Calibrar',
      'l.connect': 'Conectar', 'l.disconnect': 'Desconectar', 'l.doorLink': 'Enlace «tras la puerta»', 'l.none': '— ninguno —',
      's.k': 'Estado', 'd.k': 'Tras la puerta', 'm.k': 'Perturbación del aire', 'm.ago': '−60 s', 'wf.ago': '−15 s', 'm.thr': '- - umbral de alarma', 'm.now': 'ahora',
      'b.k': 'Respiración', 'log.k': 'Registro', 'log.none': 'Todo tranquilo.', 'copy': 'Copiar', 'copied': 'Copiado',
      'conn.demo': 'simulación · 20 fotogramas/s', 'conn.off': 'sin conexión con el programa', 'conn.wait': 'conectando…', 'conn.on': (src, hz) => `${src} · ${hz} fotogramas/s`,
      'st.cal': 'Calibrando', 'st.calS': 'Memorizo el «silencio» del aire con el piso vacío.',
      'st.hush': 'Silencio', 'st.hushS': 'El movimiento cesó. Escucho la respiración: ¿se quedó alguien?', 'st.empty': 'Nadie', 'st.emptyS': 'Aire tranquilo, no se oye respiración.',
      'st.quiet': 'Tranquilo', 'st.quietS': 'Sin movimiento. Con RSSI no se ve a una persona quieta.',
      'st.motion': 'Movimiento', 'st.motionRoom': (room) => `${room} · precisión ≈ 0,5 m`, 'st.motionX': (x) => `El aire tiembla ${x} veces más de lo normal.`,
      'st.still': 'Hay alguien', 'st.stillS': (n) => `No se mueve, respira ~${n} veces por minuto.`,
      'room.living': 'Salón', 'room.bed': 'Dormitorio',
      'door.on': '¡Movimiento!', 'door.off': 'Tranquilo', 'door.sub': 'Dormitorio · puerta cerrada', 'door.na': 'No se ve', 'door.naS': 'Un solo enlace no sabe dónde está la persona: hacen falta sensores a ambos lados de la pared.',
      'door.pick': 'Elige un enlace abajo', 'door.link': (id) => `Enlace ${id}`,
      'wf.csi': 'CSI · 52 subportadoras', 'wf.csiAx': 'color = temblor de amplitud', 'wf.rssi': 'RSSI · nivel hasta el router', 'wf.rssiAx': 'dBm; en gris, retardo del router',
      'b.listen': (s) => `Escuchando… ${s} de 25 s`, 'b.per': 'resp/min', 'b.found': 'pico de respiración en el espectro CSI', 'b.moving': 'no se calcula durante el movimiento',
      'b.none': 'sin pico de respiración', 'b.rssi': 'con RSSI no se ve: hace falta CSI (ESP32)', 'b.dash': '—',
      'ev.empty': 'Vacío: aire tranquilo', 'ev.motion': 'Movimiento', 'ev.zone': 'Alarma: movimiento tras la puerta', 'ev.still': (n) => `Hay alguien · respiración ~${n}/min`, 'ev.cal': 'Calibración',
      'ev.conn': 'Programa conectado', 'ev.lost': 'Se perdió la conexión con el programa',
      'ov.cal': 'Calibrando', 'ov.calDemo': 'Imaginemos que todos han salido: memorizo el «silencio» del aire.', 'ov.calLive': 'No entres en la habitación: memorizo el «silencio» del aire.',
      'ov.leave': (n) => `Sal de la habitación: ${n}…`, 'ov.leaveS': 'La calibración empezará sola. No debe haber nadie entre el portátil y el router.',
      'ov.off': 'Sin conexión con el programa', 'ov.offS': 'Ejecuta wiray.py en este ordenador (instrucciones abajo) y pulsa «Conectar».',
      'live.note': 'La página escucha al programa wiray.py en este ordenador: <b>ws://localhost:8787</b>. Los datos no salen de él.',
      'live.ios': 'En iPhone y iPad el modo en vivo no está disponible: Apple no deja leer la señal Wi-Fi. Ejecuta el programa en un portátil y aquí mira la demo.',
      'live.safari': 'Si no conecta, abre la página que muestra el propio programa: <b>http://localhost:8787</b>.',
      'node.router': 'router', 'node.pc': 'portátil', 'node.this': 'este ordenador',
      'plan.single': 'Un enlace: se ve «hay movimiento», pero no dónde', 'plan.truth': 'en realidad', 'plan.door': 'puerta cerrada', 'plan.entr': 'entrada',
      'how.h': 'Cómo funciona', 'how.lead': 'Nada de magia: solo física de ondas de 2,4 GHz y estadística. Todo lo que ves en la demo se calcula con fórmulas reales; el mismo procesado funciona con la señal en vivo.',
      'h1.t': 'La señal llega por decenas de caminos', 'h1.p': 'La onda del router llega al receptor directa y rebotando en paredes, suelo y muebles. En la antena esas copias se suman: unas se refuerzan, otras se anulan. Es el «patrón de interferencia» de la habitación. Si nada se mueve, permanece quieto. Una persona tapa algunos caminos (sombra) y se convierte en un nuevo reflector: el patrón empieza a temblar.',
      'd.router': 'router', 'd.pc': 'portátil', 'd.person': 'persona = camino nuevo', 'd.fresnel': 'zona de Fresnel',
      'h2.t': 'RSSI frente a CSI', 'h2.p': 'RSSI es un solo número, «qué tan fuerte»: lo da cualquier portátil, pero es tosco (pasos de 1 dB). CSI es la amplitud en cada una de las 52 subportadoras: la huella de todos los caminos a la vez. Lo dan placas ESP32 de ~5 € y algunas tarjetas Intel/Atheros.',
      'h3.t': 'Varianza, no nivel', 'h3.p': 'El nivel depende de todo. Pero su temblor en el último segundo es casi cero en una habitación vacía y se dispara cuando alguien se mueve. Por eso primero se calibra: 6–10 segundos sin gente, y cada enlace se compara con su propio ruido «tranquilo».',
      'h4.t': 'Tomografía', 'h4.p': 'Con varios sensores hay muchos enlaces: 8 dispositivos dan 28, que cruzan el piso como una red. Para cada celda del plano se sabe de antemano qué enlaces temblarían si alguien estuviera allí. El mapa es la coincidencia entre «quién tiembla ahora» y esas huellas. Precisión en la demo: medio metro.',
      'h5.t': 'A través de la pared', 'h5.p': 'El pladur y la madera atenúan los 2,4 GHz solo 1,5–2 veces: la onda pasa. Los enlaces que cruzan la pared «sienten» el dormitorio. El ladrillo y el hormigón atenúan más: a través de una pared se ve; de dos o tres, apenas.',
      'h6.t': 'Respiración', 'h6.p': 'Una persona quieta no es invisible: el pecho se desplaza unos milímetros 12–20 veces por minuto. En el espectro CSI de 25 segundos es un pico estrecho a 0,2–0,3 Hz. Así el radar distingue «vacío» de «alguien sentado en silencio».',
      'live.h': 'Ejecutar en tu ordenador', 'live.lead': 'El navegador no puede leer la señal Wi-Fi: lo hace un pequeño programa en Python. No envía nada a internet: los datos solo van a esta página en tu propio ordenador. Desde el móvil el modo en vivo no funciona (el iPhone no da acceso a la señal Wi-Fi); para el móvil está la demo.',
      'st1.t': 'Descarga el programa', 'st1.p': 'No hay que instalar nada: el programa pone por sí mismo lo que necesita.', 'st1.win': 'Windows — descargar', 'st1.b': 'Mac y Linux — wiray.py',
      'st2.t': 'Ejecútalo', 'st2.pw': 'Windows: haz doble clic en el archivo wiray-windows.bat. Si el navegador pregunta si guardarlo, elige «Conservar». Si aparece la ventana azul «Windows protegió su PC», pulsa «Más información» → «Ejecutar de todas formas». Si Python no está instalado, el archivo lo instala solo (un minuto) y arranca el programa. No cierres la ventana negra mientras uses el radar.',
      'st2.p': 'Mac y Linux: abre «Terminal», ve a la carpeta «Descargas» y ejecuta:', 'st2.p2': 'El programa encontrará el Wi-Fi, empezará a medir la señal hasta el router y abrirá http://localhost:8787. En Windows 11 la ubicación debe estar activada; si no, el programa abrirá el ajuste necesario.',
      'st3.t': 'Calibración', 'st3.p': 'Pulsa «Calibrar» y sal de la habitación 15 segundos. Luego pasa entre el portátil y el router: verás un pico en el gráfico.',
      'st4.t': '¿Quieres ver a través de paredes? Añade ESP32', 'st4.p': 'La placa ESP32 (~5 €) da CSI completo. Graba el ejemplo esp-csi de Espressif (csi_recv), conéctala por USB y ejecuta:', 'st4.p2': 'Varias placas: varios --serial. En Windows el puerto se llama COM3, COM4…; en Mac, /dev/cu.usbserial-…. Para leer el puerto hace falta pyserial: pip3 install pyserial.',
      'lim.h': 'Los límites, con honestidad',
      'lim1.t': 'Un portátil solo dice «hay movimiento»', 'lim1.p': 'Un único enlace router–portátil no sabe dónde está la persona. Lo que mejor nota es el movimiento en la línea entre ambos y cerca de los aparatos. El mapa necesita varios sensores.',
      'lim2.t': 'El RSSI casi no ve a través de la pared', 'lim2.p': 'El cambio que provoca alguien tras la pared es menor que el paso de 1 dB del RSSI. A través de la pared funciona el CSI: compruébalo en la demo con «Portátil» y «Tras la puerta».',
      'lim3.t': 'Los «retardos de ping» no sirven', 'lim3.p': 'El tiempo de respuesta del router depende de la carga de la red y del procesador, no de las personas. El programa lo muestra para comparar, pero no lo usa para decidir.',
      'lim4.t': 'Windows y Mac actualizan el RSSI poco', 'lim4.p': 'Linux da el nivel 10–20 veces por segundo; Windows, una vez cada 1–5 s; macOS, según la versión. Para movimientos rápidos es más fiable un ESP32.',
      'lim5.t': 'Molestan ventiladores, cortinas y mascotas', 'lim5.p': 'Todo lo que se mueve mueve el aire. El control de sensibilidad y recalibrar ayudan; un gato de 3 kg se nota menos que una persona, pero se nota.',
      'lim6.t': 'Ética', 'lim6.p': 'No está permitido vigilar así a personas sin su consentimiento. Úsalo solo en tu casa y avisa a quienes viven contigo.',
      'foot': 'Concepto para portafolio. La demo es una simulación física de un piso (ficticio); el modo en vivo funciona con tu portátil o placas ESP32.', 'foot.back': '← Todos los trabajos'
    },
    en: {
      'meta.title': 'WI·RAY — an X-ray of the room through Wi-Fi', 'meta.desc': 'A motion and presence radar from ordinary Wi-Fi: radio-wave distortions between the router and your devices become a heat map of motion — even behind a closed door.', 'aria.lang': 'Language', 'aria.radar': 'Radar', 'aria.plan': 'Flat plan with a heat map of Wi-Fi disturbances',
      'hw.mine': 'My flat', 'hw.mineS': 'own plan', 'ed.open': '✎ Draw my flat', 'unit.m': 'm',
      'ed.move': 'Move', 'ed.wall': 'Wall', 'ed.door': 'Door', 'ed.zone': 'Alarm zone', 'ed.erase': 'Eraser', 'ed.size': 'Size, m',
      'ed.esp': '+ ESP32 sensor', 'ed.suggest': 'Place 6 sensors', 'ed.reset': 'Template', 'ed.done': 'Done', 'ed.links': 'Sensors from the program — tap to put them on the plan:',
      'ed.h.move': 'Drag the router, the computer and the sensors to where they stand in your home.',
      'ed.h.wall': 'Drag along a wall — it snaps straight, in 25 cm steps. Outer walls are already there: set the flat’s size.',
      'ed.h.door': 'Drag over the wall where the door is — an opening appears.',
      'ed.h.zone': 'Draw a rectangle where you want the alarm — for example, the room behind the door.',
      'ed.h.erase': 'Tap a wall, door, sensor or zone to remove it.',
      'note.short': 'The router and the computer stand together — that’s one short link. It will feel motion near them but can’t tell where, and barely sees through walls. To see people on the plan you need 6 ESP32 sensors along the walls: “Draw my flat” → “Place 6 sensors” — and the demo will show how it would look.',
      'note.one': 'One link: you see “there is motion”, not where. People on the plan need ESP32 sensors — ideally 6, along the walls.',
      'note.try': 'Try-on: this is how the radar would work in your flat with these sensors (physics simulation). Tap the plan — the person walks there.',
      'note.place': 'The program sent sensors that aren’t on the plan. Press “Draw my flat” and put them where they stand.',
      'room.zone': 'Alarm zone', 'room.out': 'Outside the alarm zone', 'plan.zone': 'alarm zone',
      'door.subMine': 'Alarm zone on your plan', 'door.noZone': 'No zone', 'door.noZoneS': 'Draw an alarm zone in the plan editor.',
      'nav.how': 'How it works', 'nav.live': 'Your computer', 'nav.tests': 'Self-test',
      'hero.k': 'Wi-Fi CSI · motion & presence radar', 'hero.h': 'An X-ray of the room <em>through Wi-Fi</em>',
      'hero.lead': 'A person is 60% water: they absorb and reflect the router’s radio waves. We listen to how the signal between the router and your devices gets distorted and turn it into a heat map of motion — even behind a closed door.',
      'chip.cam': 'cameras', 'chip.pir': 'motion sensors', 'chip.wall': 'through walls', 'chip.csi': '52 CSI subcarriers',
      'src.demo': 'Demo flat', 'src.live': 'Your computer', 'tap': 'Tap the plan — the person will walk there',
      'c.hw': 'Hardware', 'hw.laptop': 'Laptop + router', 'hw.laptopS': 'RSSI · 1 link', 'hw.mesh': 'Router + 6 ESP32 sensors', 'hw.meshS': 'CSI · 28 links',
      'c.scen': 'What’s happening', 'sc.story': 'Story', 'sc.empty': 'Nobody', 'sc.walk': 'Walking', 'sc.behind': 'Behind the door', 'sc.two': 'Two people', 'sc.still': 'Sitting',
      'c.truth': 'Peek where people really are', 'c.sens': 'Sensitivity', 'c.cal': 'Calibrate',
      'l.connect': 'Connect', 'l.disconnect': 'Disconnect', 'l.doorLink': '“Behind the door” link', 'l.none': '— none —',
      's.k': 'Status', 'd.k': 'Behind the door', 'm.k': 'Air disturbance', 'm.ago': '−60 s', 'wf.ago': '−15 s', 'm.thr': '- - alarm threshold', 'm.now': 'now',
      'b.k': 'Breathing', 'log.k': 'Log', 'log.none': 'All quiet so far.', 'copy': 'Copy', 'copied': 'Copied',
      'conn.demo': 'simulation · 20 frames/s', 'conn.off': 'no link to the program', 'conn.wait': 'connecting…', 'conn.on': (src, hz) => `${src} · ${hz} frames/s`,
      'st.cal': 'Calibrating', 'st.calS': 'Learning what the empty flat “sounds” like.',
      'st.hush': 'Quiet', 'st.hushS': 'Motion stopped. Listening for breathing — is someone still here?', 'st.empty': 'Nobody', 'st.emptyS': 'The air is calm, no breathing detected.',
      'st.quiet': 'Quiet', 'st.quietS': 'No motion. RSSI cannot see a person who keeps still.',
      'st.motion': 'Motion', 'st.motionRoom': (room) => `${room} · accuracy ≈ 0.5 m`, 'st.motionX': (x) => `The air is ${x}× more restless than usual.`,
      'st.still': 'Someone is here', 'st.stillS': (n) => `Not moving, breathing ~${n} times a minute.`,
      'room.living': 'Living room', 'room.bed': 'Bedroom',
      'door.on': 'Motion!', 'door.off': 'Quiet', 'door.sub': 'Bedroom · door closed', 'door.na': 'Can’t tell', 'door.naS': 'One link doesn’t know where the person is — you need sensors on both sides of the wall.',
      'door.pick': 'Pick a link below', 'door.link': (id) => `Link ${id}`,
      'wf.csi': 'CSI · 52 subcarriers', 'wf.csiAx': 'colour = amplitude jitter', 'wf.rssi': 'RSSI · level to the router', 'wf.rssiAx': 'dBm; grey — router reply delay',
      'b.listen': (s) => `Listening… ${s} of 25 s`, 'b.per': 'per min', 'b.found': 'breathing peak in the CSI spectrum', 'b.moving': 'not measured while moving',
      'b.none': 'no breathing peak', 'b.rssi': 'invisible to RSSI — needs CSI (ESP32)', 'b.dash': '—',
      'ev.empty': 'Empty — the air is calm', 'ev.motion': 'Motion', 'ev.zone': 'Alarm: motion behind the door', 'ev.still': (n) => `Someone is here · breathing ~${n}/min`, 'ev.cal': 'Calibration',
      'ev.conn': 'Program connected', 'ev.lost': 'Lost the link to the program',
      'ov.cal': 'Calibrating', 'ov.calDemo': 'Let’s pretend everyone left: learning the “silence” of the air.', 'ov.calLive': 'Stay out of the room — learning the “silence” of the air.',
      'ov.leave': (n) => `Leave the room: ${n}…`, 'ov.leaveS': 'Calibration starts by itself. Nobody should be between the laptop and the router.',
      'ov.off': 'No link to the program', 'ov.offS': 'Run wiray.py on this computer (instructions below) and press “Connect”.',
      'live.note': 'This page listens to the wiray.py program on this computer: <b>ws://localhost:8787</b>. Data never leaves it.',
      'live.ios': 'Live mode is not available on iPhone and iPad: Apple doesn’t let apps read the Wi-Fi signal. Run the program on a laptop and watch the demo here.',
      'live.safari': 'If it won’t connect, open the page the program itself shows: <b>http://localhost:8787</b>.',
      'node.router': 'router', 'node.pc': 'laptop', 'node.this': 'this computer',
      'plan.single': 'One link: you see “there is motion”, not where', 'plan.truth': 'actually', 'plan.door': 'door closed', 'plan.entr': 'entrance',
      'how.h': 'How it works', 'how.lead': 'No magic — just 2.4 GHz radio physics and statistics. Everything in the demo is computed with real formulas, and the same processing runs on the live signal.',
      'h1.t': 'The signal arrives by dozens of paths', 'h1.p': 'The router’s wave reaches the receiver directly and by bouncing off walls, floor and furniture. In the antenna these copies add up — some reinforce, some cancel. That is the room’s “interference pattern”. While nothing moves, it stands still. A person blocks some paths (shadow) and becomes a new reflector — the pattern starts to tremble.',
      'd.router': 'router', 'd.pc': 'laptop', 'd.person': 'person = new path', 'd.fresnel': 'Fresnel zone',
      'h2.t': 'RSSI vs CSI', 'h2.p': 'RSSI is a single “how loud” number: any laptop reports it, but it is coarse (1 dB steps). CSI is the amplitude on each of the 52 subcarriers — a fingerprint of all paths at once. ~€5 ESP32 boards and some Intel/Atheros cards provide it.',
      'h3.t': 'Variance, not level', 'h3.p': 'The level depends on everything. But its jitter over the last second is almost zero in an empty room and jumps when someone moves. So first we calibrate: 6–10 seconds without people, then every link is compared with its own “calm” noise.',
      'h4.t': 'Tomography', 'h4.p': 'With several sensors there are many links: 8 devices give 28, criss-crossing the flat. For each cell of the plan we know in advance which links would tremble if someone stood there. The map is the match between “who trembles now” and those fingerprints. Accuracy in the demo: about half a metre.',
      'h5.t': 'Through the wall', 'h5.p': 'Drywall and wood weaken 2.4 GHz only 1.5–2×, so the wave gets through. Links that cross the wall “feel” the bedroom. Brick and concrete absorb more: one wall is fine, two or three — barely.',
      'h6.t': 'Breathing', 'h6.p': 'A still person isn’t invisible: the chest moves a few millimetres 12–20 times a minute. In a 25-second CSI spectrum that’s a narrow peak at 0.2–0.3 Hz. That’s how the radar tells “empty” from “someone sitting quietly”.',
      'live.h': 'Run it on your computer', 'live.lead': 'A browser can’t read the Wi-Fi signal by itself — a small Python program does it. It sends nothing to the internet: data only goes to this page on your own computer. Live mode doesn’t work on phones (iPhone gives no access to the Wi-Fi signal); for phones there’s the demo.',
      'st1.t': 'Download the program', 'st1.p': 'Nothing to install — the program sets up what it needs by itself.', 'st1.win': 'Windows — download', 'st1.b': 'Mac & Linux — wiray.py',
      'st2.t': 'Run it', 'st2.pw': 'Windows: double-click the downloaded wiray-windows.bat. If the browser asks whether to keep the file — “Keep”. If a blue “Windows protected your PC” window appears — “More info” → “Run anyway”. If Python isn’t installed yet, the file installs it (about a minute) and then starts the program. Keep the black window open while you use the radar.',
      'st2.p': 'Mac & Linux: open “Terminal”, go to Downloads and run:', 'st2.p2': 'The program finds your Wi-Fi, starts measuring the signal to the router and opens http://localhost:8787. On Windows 11, Location must be on — if it isn’t, the program opens that setting for you.',
      'st3.t': 'Calibrate', 'st3.p': 'Press “Calibrate” and leave the room for 15 seconds. Then walk between the laptop and the router — you’ll see a spike on the chart.',
      'st4.t': 'Want to see through walls? Add ESP32', 'st4.p': 'An ESP32 board (~€5) provides full CSI. Flash Espressif’s esp-csi example (csi_recv), plug it in via USB and run:', 'st4.p2': 'Several boards — several --serial. On Windows the port is COM3, COM4…; on Mac, /dev/cu.usbserial-…. Reading the port needs pyserial: pip3 install pyserial.',
      'lim.h': 'Honest limits',
      'lim1.t': 'One laptop only says “there is motion”', 'lim1.p': 'A single router–laptop link doesn’t know where the person is. It feels motion best on the line between them and near the devices. A map needs several sensors.',
      'lim2.t': 'RSSI barely sees through walls', 'lim2.p': 'The change caused by someone behind a wall is smaller than RSSI’s 1 dB step. CSI works through the wall — try it in the demo: switch Hardware to the laptop and choose “Behind the door”.',
      'lim3.t': '“Ping delays” don’t work', 'lim3.p': 'The router’s reply time depends on network and CPU load, not on people in the room. The program shows it for comparison but doesn’t use it to decide.',
      'lim4.t': 'Windows and Mac update RSSI rarely', 'lim4.p': 'Linux reports the level 10–20 times a second, Windows once every 1–5 s, macOS varies. For fast motion an ESP32 is more reliable.',
      'lim5.t': 'Fans, curtains and pets interfere', 'lim5.p': 'Anything that moves moves the air. The sensitivity slider and recalibrating help; a 3 kg cat shows up weaker than a person, but it shows up.',
      'lim6.t': 'Ethics', 'lim6.p': 'Watching people like this without their consent is not okay. Use it only at home and tell the people you live with.',
      'foot': 'Portfolio concept. The demo is a physics simulation of a (fictional) flat; live mode works with your laptop or ESP32 boards.', 'foot.back': '← All work'
    },
    uk: {
      'meta.title': 'WI·RAY — рентген кімнати через Wi-Fi', 'meta.desc': 'Радар руху й присутності зі звичайного Wi-Fi: спотворення радіохвиль між роутером і пристроями перетворюються на теплову карту руху — навіть за зачиненими дверима.', 'aria.lang': 'Мова', 'aria.radar': 'Радар', 'aria.plan': 'План квартири з тепловою картою збурень Wi-Fi',
      'hw.mine': 'Моя квартира', 'hw.mineS': 'власний план', 'ed.open': '✎ Намалювати мою квартиру', 'unit.m': 'м',
      'ed.move': 'Рухати', 'ed.wall': 'Стіна', 'ed.door': 'Двері', 'ed.zone': 'Зона тривоги', 'ed.erase': 'Гумка', 'ed.size': 'Розмір, м',
      'ed.esp': '+ датчик ESP32', 'ed.suggest': 'Розставити 6 датчиків', 'ed.reset': 'Шаблон', 'ed.done': 'Готово', 'ed.links': 'Датчики від програми — натисніть, щоб поставити на план:',
      'ed.h.move': 'Перетягніть роутер, комп’ютер і датчики туди, де вони стоять у вас.',
      'ed.h.wall': 'Проведіть уздовж стіни — вона ляже рівно, з кроком 25 см. Зовнішні стіни вже є: задайте розмір квартири.',
      'ed.h.door': 'Проведіть по стіні там, де двері, — у стіні з’явиться отвір.',
      'ed.h.zone': 'Обведіть прямокутником місце, де потрібна тривога, — наприклад, кімнату за дверима.',
      'ed.h.erase': 'Натисніть на стіну, двері, датчик або зону, щоб прибрати.',
      'note.short': 'Роутер і комп’ютер стоять поруч — це одна коротка пара. Вона відчує рух біля них, але не скаже де й майже не бачить крізь стіни. Щоб на плані з’являлися люди, потрібні 6 датчиків ESP32 вздовж стін: «Намалювати мою квартиру» → «Розставити 6 датчиків» — і демо покаже, як це виглядало б.',
      'note.one': 'Одна пара: видно «є рух», але не де. Щоб на плані були люди, потрібні датчики ESP32 — найкраще 6, вздовж стін.',
      'note.try': 'Примірка: так радар працював би у вашій квартирі з цими датчиками (фізична симуляція). Натисніть на план — людина піде туди.',
      'note.place': 'Програма надіслала датчики, яких немає на плані. Натисніть «Намалювати мою квартиру» й поставте їх там, де вони стоять.',
      'room.zone': 'Зона тривоги', 'room.out': 'Поза зоною тривоги', 'plan.zone': 'зона тривоги',
      'door.subMine': 'Зона тривоги на вашому плані', 'door.noZone': 'Зони немає', 'door.noZoneS': 'Намалюйте зону тривоги в редакторі плану.',
      'nav.how': 'Як це працює', 'nav.live': 'Ваш комп’ютер', 'nav.tests': 'Самоперевірка',
      'hero.k': 'Wi-Fi CSI · радар руху й присутності', 'hero.h': 'Рентген кімнати <em>через Wi-Fi</em>',
      'hero.lead': 'Людина на 60 % складається з води: вона поглинає й відбиває радіохвилі роутера. Ми слухаємо, як спотворюється сигнал між роутером і пристроями, і перетворюємо це на теплову карту руху — навіть за зачиненими дверима.',
      'chip.cam': 'камери', 'chip.pir': 'датчики руху', 'chip.wall': 'крізь стіни', 'chip.csi': '52 піднесучі CSI',
      'src.demo': 'Демо-квартира', 'src.live': 'Ваш комп’ютер', 'tap': 'Натисніть на план — людина піде туди',
      'c.hw': 'Обладнання', 'hw.laptop': 'Ноутбук + роутер', 'hw.laptopS': 'RSSI · 1 пара', 'hw.mesh': 'Роутер + 6 датчиків ESP32', 'hw.meshS': 'CSI · 28 пар',
      'c.scen': 'Що відбувається', 'sc.story': 'Історія', 'sc.empty': 'Нікого', 'sc.walk': 'Ходить', 'sc.behind': 'За дверима', 'sc.two': 'Двоє людей', 'sc.still': 'Сидить',
      'c.truth': 'Підгледіти, де люди насправді', 'c.sens': 'Чутливість', 'c.cal': 'Відкалібрувати',
      'l.connect': 'Підключити', 'l.disconnect': 'Відключити', 'l.doorLink': 'Пара «за дверима»', 'l.none': '— немає —',
      's.k': 'Стан', 'd.k': 'За дверима', 'm.k': 'Збурення ефіру', 'm.ago': '−60 с', 'wf.ago': '−15 с', 'm.thr': '- - поріг тривоги', 'm.now': 'зараз',
      'b.k': 'Дихання', 'log.k': 'Журнал', 'log.none': 'Поки що тихо.', 'copy': 'Копіювати', 'copied': 'Скопійовано',
      'conn.demo': 'симуляція · 20 кадрів/с', 'conn.off': 'немає зв’язку з програмою', 'conn.wait': 'підключаюся…', 'conn.on': (src, hz) => `${src} · ${hz} кадрів/с`,
      'st.cal': 'Калібрування', 'st.calS': 'Вивчаю, як «звучить» порожня квартира.',
      'st.hush': 'Тихо', 'st.hushS': 'Рух зупинився. Слухаю дихання — чи є тут хтось?', 'st.empty': 'Нікого', 'st.emptyS': 'Ефір спокійний, дихання не чути.',
      'st.quiet': 'Тихо', 'st.quietS': 'Руху немає. RSSI не бачить людину, яка не рухається.',
      'st.motion': 'Рух', 'st.motionRoom': (room) => `${room} · точність ≈ 0,5 м`, 'st.motionX': (x) => `Ефір тремтить сильніше за звичайне: ×${x}.`,
      'st.still': 'Хтось є', 'st.stillS': (n) => `Не рухається, дихає ~${n} разів на хвилину.`,
      'room.living': 'Вітальня', 'room.bed': 'Спальня',
      'door.on': 'Рух!', 'door.off': 'Тихо', 'door.sub': 'Спальня · двері зачинені', 'door.na': 'Не видно', 'door.naS': 'Одна пара не знає, де людина, — потрібні датчики по обидва боки стіни.',
      'door.pick': 'Оберіть пару нижче', 'door.link': (id) => `Пара ${id}`,
      'wf.csi': 'CSI · 52 піднесучі', 'wf.csiAx': 'колір = тремтіння амплітуди', 'wf.rssi': 'RSSI · рівень до роутера', 'wf.rssiAx': 'дБм; сірий — затримка відповіді роутера',
      'b.listen': (s) => `Слухаю… ${s} з 25 с`, 'b.per': 'разів/хв', 'b.found': 'пік дихання у спектрі CSI', 'b.moving': 'під час руху не рахується',
      'b.none': 'піка дихання немає', 'b.rssi': 'RSSI не бачить — потрібен CSI (ESP32)', 'b.dash': '—',
      'ev.empty': 'Порожньо — ефір спокійний', 'ev.motion': 'Рух', 'ev.zone': 'Тривога: рух за дверима', 'ev.still': (n) => `Хтось є · дихання ~${n}/хв`, 'ev.cal': 'Калібрування',
      'ev.conn': 'Програму підключено', 'ev.lost': 'Втрачено зв’язок із програмою',
      'ov.cal': 'Калібрування', 'ov.calDemo': 'Уявімо, що всі пішли: вивчаю «тишу» ефіру.', 'ov.calLive': 'Вийдіть із кімнати — вивчаю «тишу» ефіру.',
      'ov.leave': (n) => `Вийдіть із кімнати: ${n}…`, 'ov.leaveS': 'Калібрування почнеться саме. Між ноутбуком і роутером нікого не має бути.',
      'ov.off': 'Немає зв’язку з програмою', 'ov.offS': 'Запустіть wiray.py на цьому комп’ютері (інструкція нижче) і натисніть «Підключити».',
      'live.note': 'Ця сторінка слухає програму wiray.py на цьому комп’ютері: <b>ws://localhost:8787</b>. Дані нікуди не виходять.',
      'live.ios': 'Живий режим недоступний на iPhone і iPad: Apple не дозволяє застосункам читати сигнал Wi-Fi. Запустіть програму на ноутбуці, а тут дивіться демо.',
      'live.safari': 'Якщо не підключається — відкрийте сторінку, яку показує сама програма: <b>http://localhost:8787</b>.',
      'node.router': 'роутер', 'node.pc': 'ноутбук', 'node.this': 'цей комп’ютер',
      'plan.single': 'Одна пара: видно «є рух», але не де', 'plan.truth': 'насправді', 'plan.door': 'двері зачинені', 'plan.entr': 'вхід',
      'how.h': 'Як це працює', 'how.lead': 'Жодної магії — лише фізика радіохвиль 2,4 ГГц і статистика. Усе в демо розраховано за справжніми формулами, і така сама обробка йде на живому сигналі.',
      'h1.t': 'Сигнал приходить десятками шляхів', 'h1.p': 'Хвиля роутера доходить до приймача напряму та відбиваючись від стін, підлоги й меблів. В антені ці копії додаються: одні підсилюють одна одну, інші гасяться. Це «інтерференційна картина» кімнати. Поки ніщо не рухається, вона стоїть на місці. Людина перекриває частину шляхів (тінь) і стає новим відбивачем — картина починає тремтіти.',
      'd.router': 'роутер', 'd.pc': 'ноутбук', 'd.person': 'людина = новий шлях', 'd.fresnel': 'зона Френеля',
      'h2.t': 'RSSI проти CSI', 'h2.p': 'RSSI — це одне число «наскільки гучно»: його видає будь-який ноутбук, але воно грубе (кроки по 1 дБ). CSI — амплітуда на кожній із 52 піднесучих: відбиток усіх шляхів одразу. Його дають плати ESP32 за ~5 € і деякі карти Intel/Atheros.',
      'h3.t': 'Дисперсія, а не рівень', 'h3.p': 'Рівень залежить від усього. Але його тремтіння за останню секунду майже нульове в порожній кімнаті й різко зростає, коли хтось рухається. Тому спершу калібруємо: 6–10 секунд без людей, і кожну пару порівнюємо з її власним «спокійним» шумом.',
      'h4.t': 'Томографія', 'h4.p': 'З кількома датчиками пар багато: 8 пристроїв дають 28, що перетинають квартиру, наче сітка. Для кожної клітинки плану заздалегідь відомо, які пари тремтіли б, якби там стояла людина. Карта — це збіг між «хто тремтить зараз» і цими відбитками. Точність у демо — пів метра.',
      'h5.t': 'Крізь стіну', 'h5.p': 'Гіпсокартон і дерево послаблюють 2,4 ГГц лише в 1,5–2 раза, тож хвиля проходить. Пари, що перетинають стіну, «відчувають» спальню. Цегла й бетон поглинають більше: одна стіна — нічого, дві-три — ледве.',
      'h6.t': 'Дихання', 'h6.p': 'Нерухома людина не невидима: груди зміщуються на кілька міліметрів 12–20 разів на хвилину. У 25-секундному спектрі CSI це вузький пік на 0,2–0,3 Гц. Так радар відрізняє «порожньо» від «хтось тихо сидить».',
      'live.h': 'Запустити на своєму комп’ютері', 'live.lead': 'Браузер сам не може читати сигнал Wi-Fi — це робить невелика програма на Python. Вона нічого не надсилає в інтернет: дані йдуть лише на цю сторінку на вашому ж комп’ютері. На телефонах живий режим не працює (iPhone не дає доступу до сигналу Wi-Fi); для телефонів є демо.',
      'st1.t': 'Завантажте програму', 'st1.p': 'Нічого встановлювати не треба — програма сама налаштує все потрібне.', 'st1.win': 'Windows — завантажити', 'st1.b': 'Mac і Linux — wiray.py',
      'st2.t': 'Запустіть', 'st2.pw': 'Windows: двічі клацніть завантажений wiray-windows.bat. Якщо браузер запитає, чи залишити файл, — «Залишити». Якщо з’явиться синє вікно «Windows захистила ваш ПК» — «Докладніше» → «Все одно виконати». Якщо Python ще не встановлено, файл встановить його (приблизно хвилина) і потім запустить програму. Не закривайте чорне вікно, поки користуєтеся радаром.',
      'st2.p': 'Mac і Linux: відкрийте «Термінал», перейдіть у «Завантаження» й виконайте:', 'st2.p2': 'Програма знайде ваш Wi-Fi, почне міряти сигнал до роутера й відкриє http://localhost:8787. У Windows 11 має бути ввімкнена геолокація — якщо ні, програма сама відкриє це налаштування.',
      'st3.t': 'Відкалібруйте', 'st3.p': 'Натисніть «Відкалібрувати» й вийдіть із кімнати на 15 секунд. Потім пройдіться між ноутбуком і роутером — на графіку з’явиться сплеск.',
      'st4.t': 'Хочете бачити крізь стіни? Додайте ESP32', 'st4.p': 'Плата ESP32 (~5 €) дає повний CSI. Прошийте приклад esp-csi від Espressif (csi_recv), підключіть по USB і виконайте:', 'st4.p2': 'Кілька плат — кілька --serial. У Windows порт COM3, COM4…; на Mac — /dev/cu.usbserial-…. Для читання порту потрібен pyserial: pip3 install pyserial.',
      'lim.h': 'Чесні обмеження',
      'lim1.t': 'Один ноутбук каже лише «є рух»', 'lim1.p': 'Одна пара роутер–ноутбук не знає, де людина. Найкраще вона відчуває рух на лінії між ними й біля пристроїв. Для карти потрібні кілька датчиків.',
      'lim2.t': 'RSSI майже не бачить крізь стіну', 'lim2.p': 'Зміна від людини за стіною менша за крок RSSI в 1 дБ. Крізь стіну працює CSI — перевірте в демо: перемкніть «Обладнання» на ноутбук і оберіть «За дверима».',
      'lim3.t': '«Затримки пінгу» не працюють', 'lim3.p': 'Час відповіді роутера залежить від навантаження на мережу й процесор, а не від людей у кімнаті. Програма показує його для порівняння, але не використовує для рішень.',
      'lim4.t': 'Windows і Mac рідко оновлюють RSSI', 'lim4.p': 'Linux віддає рівень 10–20 разів на секунду, Windows — раз на 1–5 с, macOS — залежно від версії. Для швидких рухів надійніший ESP32.',
      'lim5.t': 'Вентилятори, штори й тварини заважають', 'lim5.p': 'Усе, що рухається, рухає повітря. Допомагають повзунок чутливості й повторне калібрування; кіт на 3 кг виглядає слабше за людину, але видно.',
      'lim6.t': 'Етика', 'lim6.p': 'Стежити так за людьми без їхньої згоди не можна. Користуйтеся лише вдома й попередьте тих, із ким живете.',
      'foot': 'Концепт для портфоліо. Демо — фізична симуляція (вигаданої) квартири; живий режим працює з вашим ноутбуком або платами ESP32.', 'foot.back': '← Усі роботи'
    }
  };
  // русские тексты разделов живут в разметке — забираем их в словарь
  $all('[data-i]').forEach(el => { if (T.ru[el.dataset.i] == null) T.ru[el.dataset.i] = el.textContent; });
  $all('[data-i-html]').forEach(el => { if (T.ru[el.dataset.iHtml] == null) T.ru[el.dataset.iHtml] = el.innerHTML; });
  let lang = store.get('lang', null);
  if (!T[lang]) { const n = (navigator.language || 'ru').slice(0, 2).toLowerCase(); lang = T[n] ? n : 'en'; }
  const t = (k, ...a) => { const v = T[lang][k] != null ? T[lang][k] : T.ru[k]; return typeof v === 'function' ? v(...a) : v; };
  const fmt = (x, d) => x.toFixed(d).replace('.', lang === 'en' ? '.' : ',');

  // ───────────────────────── Состояние ─────────────────────────
  const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const onLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) && location.port === '8787';
  const S = {
    src: onLocal ? 'live' : 'demo', setup: store.get('setup', 'mesh'), scen: 'story', truth: store.get('truth', false), sens: 1,
    sim: null, det: null, acc: 0, last: 0, spark: new Float32Array(1200), sparkI: 0, rssiH: [], rttH: [], wfLink: null, wfHold: 0,
    ws: null, live: { on: false, hz: 0, cnt: 0, cntT: 0, src: '', rate: 20, countdown: 0, door: store.get('door', '') }, seenEv: null, log: [], tapped: false,
    plan: MP.normalize(store.get('plan', null)), edit: null, editPlan: null, drag: null, livePlan: null, liveGeo: null, liveKey: ''
  };
  if (!W.SETUPS[S.setup] && S.setup !== 'mine') S.setup = 'mesh';

  // ───────────────────────── Демо ─────────────────────────
  const CAL = 6;
  function newDemo() {
    const seed = (Math.random() * 1e9) | 0;
    S.sim = W.createSim(S.setup === 'mine' ? { plan: S.plan, seed } : { setup: S.setup, seed });
    S.sim.setScenario(S.scen);
    S.sim.hold = CAL + 1.8; // пока идёт калибровка, в квартире никого
    S.det = W.createDetector({ plan: S.sim.plan, geometry: S.sim.csi ? S.sim.geometry : null, calSec: CAL, sens: S.sens });
    resetCharts(); S.seenEv = null; addLog(t('ev.cal'), ''); resize(); renderNote();
  }
  function demoCalibrate() {
    S.sim.people.length = 0; S.sim.hold = CAL + 1.8; S.det.calibrate(CAL); addLog(t('ev.cal'), '');
  }
  function resetCharts() { S.spark.fill(0); S.sparkI = 0; S.rssiH = []; S.rttH = []; S.wfLink = null; wfCtx.fillStyle = '#060509'; wfCtx.fillRect(0, 0, wf.width, wf.height); }

  // ───────────────────────── Живой режим ─────────────────────────
  function wsUrl() { return onLocal ? `ws://${location.host}/ws` : 'ws://localhost:8787/ws'; }
  function connect() {
    if (S.ws) { S.ws.close(); return; }
    let ws;
    try { ws = new WebSocket(wsUrl()); } catch (e) { setConn('off'); return; }
    S.ws = ws; setConn('wait');
    ws.onopen = () => {
      S.live.on = true; S.live.cnt = 0; S.live.cntT = performance.now();
      S.det = W.createDetector({ calSec: 10, sens: S.sens, rate: 20 });
      resetCharts(); S.seenEv = null; addLog(t('ev.conn'), ''); startCountdown();
      $('#connB').textContent = t('l.disconnect'); setConn('on');
    };
    ws.onmessage = (e) => {
      let m; try { m = JSON.parse(e.data); } catch (err) { return; }
      if (m.type === 'hello') { S.live.src = m.source || ''; S.live.rate = m.rate || 20; S.liveKey = ''; if (m.rate) S.det = W.createDetector({ calSec: 10, sens: S.sens, rate: m.rate }); return; }
      if (!Array.isArray(m.links)) return;
      for (const l of m.links) if (Array.isArray(l.amp)) l.amp = Float32Array.from(l.amp);
      S.live.cnt++;
      if (m.rtt != null) { S.rttH.push(m.rtt); if (S.rttH.length > 300) S.rttH.shift(); }
      feed(m);
    };
    ws.onclose = () => {
      if (S.live.on) addLog(t('ev.lost'), 'z');
      S.ws = null; S.live.on = false; S.live.countdown = 0; setConn('off'); $('#connB').textContent = t('l.connect');
    };
    ws.onerror = () => { /* onclose следом */ };
  }
  function startCountdown() { S.live.countdown = performance.now() + 5000; }
  function setConn(k) {
    const el = $('#conn');
    el.className = 'conn ' + (k === 'on' ? 'on' : k === 'demo' ? 'demo' : '');
    S.connK = k; renderConn();
  }
  function renderConn() {
    const k = S.connK;
    $('#connT').textContent = k === 'demo' ? t('conn.demo') : k === 'wait' ? t('conn.wait') : k === 'on' ? t('conn.on', S.live.src.toUpperCase() || '…', S.live.hz) : t('conn.off');
  }

  // ───────────────────────── Обработка кадра ─────────────────────────
  function feed(frame) {
    const D = S.det;
    D.push(frame);
    S.spark[S.sparkI++ % S.spark.length] = D.state === 'cal' ? 0 : D.score;
    const L0 = D.links[0];
    if (L0 && !L0.K) { S.rssiH.push(L0.rssi); if (S.rssiH.length > 300) S.rssiH.shift(); }
    // какую пару показывать в водопаде: самую «дрожащую», не чаще чем раз в 3 с
    if (D.csi && D.links.length) {
      const now = D.t;
      if (!S.wfLink || now > S.wfHold) {
        let best = D.links[0]; for (const L of D.links) if (L.r > best.r) best = L;
        if (best !== S.wfLink) { S.wfLink = best; S.wfHold = now + 3; }
      }
      wfColumn(S.wfLink);
    }
    if (D.events[0] !== S.seenEv) {
      const fresh = []; for (const e of D.events) { if (e === S.seenEv) break; fresh.push(e); }
      S.seenEv = D.events[0];
      for (const e of fresh.reverse()) addEvent(e);
    }
  }
  function addEvent(e) {
    const room = e.arg === 'living' || e.arg === 'bed' || e.arg === 'zone' ? ' · ' + t('room.' + e.arg).toLowerCase() : '';
    if (e.type === 'empty') addLog(t('ev.empty'), '');
    else if (e.type === 'motion') addLog(t('ev.motion') + room, 'm');
    else if (e.type === 'zone') addLog(t('ev.zone'), 'z');
    else if (e.type === 'still') addLog(t('ev.still', e.arg), 's');
  }
  function addLog(text, cls) {
    const d = S.src === 'demo' && S.sim ? new Date(S.sim.t * 1000) : new Date();
    const time = S.src === 'demo' && S.sim ? `${String(d.getUTCMinutes()).padStart(2, '0')}:${String(d.getUTCSeconds()).padStart(2, '0')}` : d.toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit', second: '2-digit' }).slice(0, 8);
    S.log.unshift({ time, text, cls }); if (S.log.length > 40) S.log.pop();
    renderLog();
  }
  function renderLog() {
    const ol = $('#log'); ol.textContent = '';
    if (!S.log.length) { const li = document.createElement('li'); li.className = 'none'; li.textContent = t('log.none'); ol.append(li); return; }
    for (const e of S.log.slice(0, 30)) {
      const li = document.createElement('li'); li.className = e.cls;
      const tm = document.createElement('time'); tm.textContent = e.time;
      const sp = document.createElement('span'); sp.textContent = e.text;
      li.append(tm, sp); ol.append(li);
    }
  }

  // ───────────────────────── Цвета ─────────────────────────
  const STOPS = [[0, 0, 0, 4], [0.14, 27, 12, 65], [0.29, 74, 12, 107], [0.43, 120, 28, 109], [0.57, 165, 44, 96], [0.71, 207, 68, 70], [0.84, 237, 105, 37], [0.93, 251, 155, 6], [1, 252, 255, 164]];
  const LUT = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i++) {
    const x = i / 255; let j = 0; while (j < STOPS.length - 2 && x > STOPS[j + 1][0]) j++;
    const a = STOPS[j], b = STOPS[j + 1], f = (x - a[0]) / (b[0] - a[0]);
    for (let c = 0; c < 3; c++) LUT[i * 3 + c] = a[c + 1] + (b[c + 1] - a[c + 1]) * f;
  }
  const lut = (x) => { const i = Math.max(0, Math.min(255, (x * 255) | 0)) * 3; return [LUT[i], LUT[i + 1], LUT[i + 2]]; };

  // ───────────────────────── План ─────────────────────────
  const cv = $('#plan'), ctx = cv.getContext('2d');
  const heat = document.createElement('canvas'), hctx = heat.getContext('2d');
  let heatImg = null, view = { s: 100, ox: 0, oy: 0, w: 860, h: 620, dpr: 1, plan: null };
  const M = 0.3;
  // какой план сейчас на экране: редактор → свой; демо → план симуляции; живой → свой план
  function curPlan() {
    if (S.edit) return S.editPlan;
    if (S.src === 'demo') return S.sim ? S.sim.plan : P;
    return S.livePlan || (S.livePlan = W.makePlan(S.plan));
  }
  function resize() {
    const PL = curPlan(), fw = PL.w + 2 * M, fh = PL.h + 2 * M;
    cv.style.aspectRatio = `${fw} / ${fh}`;
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(300, Math.round(r.width * dpr)), h = Math.round(w * fh / fw);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const s = w / fw;
    view = { s, ox: M * s, oy: M * s, w, h, dpr, plan: PL };
    for (const c of [spark]) { const rr = c.getBoundingClientRect(); const ww = Math.round(rr.width * dpr), hh = Math.round(rr.height * dpr); if (ww && c.width !== ww) { c.width = ww; c.height = hh; } }
  }
  const X = (x) => view.ox + x * view.s, Y = (y) => view.oy + y * view.s;
  const font = (wt, k, min) => `${wt} ${Math.max(min, view.s * k)}px "IBM Plex Mono", monospace`;

  // одна пара (роутер ↔ компьютер): где её рисовать
  function singleGeo() {
    if (S.src === 'demo') return S.sim && !S.sim.csi ? { a: S.sim.nodes[0], b: S.sim.nodes[1] } : null;
    return S.liveGeo && S.liveGeo.geo.length === 1 ? S.liveGeo.geo[0] : null;
  }
  function planNodes() {
    if (S.edit) return S.editPlan.nodes;
    if (S.src === 'demo') return S.sim ? S.sim.nodes : [];
    const ids = S.det ? new Set(S.det.links.map(L => L.id)) : new Set();
    return curPlan().nodes.filter(n => n.kind !== 'esp' || ids.has(n.id));
  }
  function liveOnPlan() { return S.liveGeo && S.det && S.det.links.length && !S.liveGeo.missing.length; }

  function drawPlan(now) {
    const D = S.det, PL = curPlan();
    if (view.plan !== PL) resize();
    const s = view.s;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#050408'; ctx.fillRect(0, 0, view.w, view.h);
    if (S.src === 'live' && !S.edit && !liveOnPlan()) { drawLive(now); return; }
    // сетка и пол
    ctx.fillStyle = 'rgba(238,234,244,.07)';
    for (let x = 0; x <= PL.w + 1e-6; x += 0.5) for (let y = 0; y <= PL.h + 1e-6; y += 0.5) ctx.fillRect(X(x) - 1, Y(y) - 1, 2, 2);
    ctx.fillStyle = 'rgba(238,234,244,.025)'; ctx.fillRect(X(0), Y(0), PL.w * s, PL.h * s);
    // зона тревоги
    const z = PL.zone;
    if (z && (S.edit || (D && D.imager))) {
      ctx.fillStyle = D && D.zoneHit && !S.edit ? `rgba(255,61,94,${0.07 + 0.05 * Math.sin(now / 160)})` : S.edit ? 'rgba(255,61,94,.07)' : 'rgba(255,61,94,.025)';
      ctx.fillRect(X(z.x0), Y(z.y0), (z.x1 - z.x0) * s, (z.y1 - z.y0) * s);
      if (PL.custom) {
        ctx.setLineDash([s * 0.08, s * 0.08]); ctx.strokeStyle = 'rgba(255,61,94,.45)'; ctx.lineWidth = Math.max(1, s * 0.012);
        ctx.strokeRect(X(z.x0), Y(z.y0), (z.x1 - z.x0) * s, (z.y1 - z.y0) * s); ctx.setLineDash([]);
        ctx.font = font(500, 0.12, 9); ctx.fillStyle = 'rgba(255,61,94,.75)'; ctx.textBaseline = 'top';
        ctx.fillText(t('plan.zone').toUpperCase(), X(z.x0 + 0.15), Y(z.y0 + 0.12));
      }
    }
    // мебель (есть только в демо-квартире)
    ctx.strokeStyle = 'rgba(238,234,244,.13)'; ctx.lineWidth = Math.max(1, s * 0.012);
    for (const f of PL.furniture || []) { roundRect(X(f.x0), Y(f.y0), (f.x1 - f.x0) * s, (f.y1 - f.y0) * s, s * 0.06); ctx.stroke(); }
    // тепло
    if (!S.edit && D) {
      if (D.imager) drawHeat(D);
      else { const g = singleGeo(); if (g) drawEllipse(D, g.a, g.b); }
      if (D.imager) {
        ctx.lineWidth = Math.max(1, s * 0.01);
        for (const L of D.links) {
          if (!L.a) continue;
          const v = D.state === 'cal' ? 0 : Math.max(0, Math.min(1, L.r / 6));
          ctx.strokeStyle = `rgba(255,${150 + 80 * v | 0},${70 + 60 * v | 0},${0.05 + 0.5 * v})`;
          ctx.beginPath(); ctx.moveTo(X(L.a.x), Y(L.a.y)); ctx.lineTo(X(L.b.x), Y(L.b.y)); ctx.stroke();
        }
      }
    }
    if (PL.custom) drawCustomWalls(PL); else drawWalls();
    // волны от роутера
    const nodes = planNodes(), r0 = nodes.find(n => n.kind === 'router');
    if (r0 && !reduced && !S.edit) for (let i = 0; i < 3; i++) {
      const ph = ((now / 2200) + i / 3) % 1;
      ctx.strokeStyle = `rgba(255,181,71,${0.22 * (1 - ph)})`; ctx.lineWidth = Math.max(1, s * 0.012);
      ctx.beginPath(); ctx.arc(X(r0.x), Y(r0.y), ph * 3.2 * s, 0, Math.PI * 2); ctx.stroke();
    }
    for (const n of nodes) drawNode(n, PL);
    if (!S.edit && D) for (const p of D.peaks) drawPeak(p, now);
    if (!S.edit && S.truth && S.src === 'demo' && S.sim) for (const p of S.sim.people) drawTruth(p);
    // подписи демо-квартиры
    if (!PL.custom) {
      ctx.font = font(500, 0.15, 10); ctx.fillStyle = 'rgba(238,234,244,.42)'; ctx.textBaseline = 'top';
      ctx.fillText(t('room.living').toUpperCase(), X(1.2), Y(0.62));
      ctx.fillText(t('room.bed').toUpperCase(), X(5.3), Y(1.6));
      ctx.font = font(400, 0.12, 9); ctx.fillStyle = 'rgba(238,234,244,.3)';
      ctx.save(); ctx.translate(X(-0.08), Y(P.entrance.y1)); ctx.rotate(-Math.PI / 2); ctx.fillText(t('plan.entr'), 0, -s * 0.16); ctx.restore();
      ctx.save(); ctx.translate(X(5.12), Y(P.door.y0 + 0.05)); ctx.rotate(Math.PI / 2); ctx.fillText(t('plan.door'), 0, 0); ctx.restore();
    }
    if (!S.edit && D && !D.imager && singleGeo()) {
      ctx.textBaseline = 'bottom'; ctx.fillStyle = 'rgba(255,181,71,.8)'; ctx.font = font(500, 0.14, 10);
      ctx.fillText(t('plan.single'), X(0.25), Y(PL.h - 0.12));
    }
    if (S.edit) drawEditor(PL);
  }
  function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  function drawHeat(D) {
    const im = D.imager;
    if (heat.width !== im.nx || heat.height !== im.ny) { heat.width = im.nx; heat.height = im.ny; heatImg = hctx.createImageData(im.nx, im.ny); }
    const lev = D.state === 'motion' ? 0.45 + 0.55 * D.level : 0;
    S.heatLev = (S.heatLev || 0) + (lev - (S.heatLev || 0)) * 0.12;
    const d = heatImg.data;
    for (let g = 0; g < im.G; g++) {
      let v = Math.max(0, (D.imgS[g] - 0.45) / 0.5); v = Math.min(1, v) ** 1.7 * S.heatLev;
      const [r, gg, b] = lut(0.12 + 0.88 * v);
      d[g * 4] = r; d[g * 4 + 1] = gg; d[g * 4 + 2] = b; d[g * 4 + 3] = Math.min(255, v * 330);
    }
    hctx.putImageData(heatImg, 0, 0);
    const PL = im.plan;
    ctx.save(); ctx.beginPath(); ctx.rect(X(0), Y(0), PL.w * view.s, PL.h * view.s); ctx.clip();
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(heat, X(0), Y(0), im.nx * im.cell * view.s, im.ny * im.cell * view.s);
    ctx.restore();
  }
  // одна пара: где она чувствительна. Короткая пара (роутер и компьютер рядом) — пятно вокруг них
  function drawEllipse(D, a, b) {
    const d = Math.hypot(b.x - a.x, b.y - a.y), rx = Math.max(d / 2 + 0.5, 1.6), ry = Math.max(0.75, d < 2 ? 1.3 : 0.75);
    const lev = D.state === 'cal' ? 0 : D.state === 'motion' ? 0.5 + 0.5 * D.level : Math.max(0, Math.min(0.3, D.score / 6));
    S.heatLev = (S.heatLev || 0) + (lev - (S.heatLev || 0)) * 0.1;
    const cx = X((a.x + b.x) / 2), cy = Y((a.y + b.y) / 2), ang = Math.atan2(b.y - a.y, b.x - a.x);
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(ang); ctx.scale(rx * view.s, ry * view.s);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1), e = S.heatLev;
    g.addColorStop(0, `rgba(252,240,150,${0.55 * e})`); g.addColorStop(0.35, `rgba(237,105,37,${0.5 * e})`); g.addColorStop(0.7, `rgba(120,28,109,${0.35 * e})`); g.addColorStop(1, 'rgba(0,0,4,0)');
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.setLineDash([view.s * 0.06, view.s * 0.06]); ctx.strokeStyle = 'rgba(255,106,43,.35)'; ctx.lineWidth = Math.max(1, view.s * 0.01);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
    ctx.beginPath(); ctx.ellipse(0, 0, rx * view.s, ry * view.s, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(255,181,71,.7)'; ctx.lineWidth = Math.max(1.5, view.s * 0.02);
    ctx.beginPath(); ctx.moveTo(X(a.x), Y(a.y)); ctx.lineTo(X(b.x), Y(b.y)); ctx.stroke();
  }
  function drawWalls() {
    const s = view.s, th = Math.max(3, s * 0.1);
    ctx.strokeStyle = '#D9D3E6'; ctx.lineWidth = th; ctx.lineCap = 'square';
    ctx.beginPath();
    ctx.moveTo(X(0), Y(P.entrance.y0)); ctx.lineTo(X(0), Y(0)); ctx.lineTo(X(P.w), Y(0)); ctx.lineTo(X(P.w), Y(P.h)); ctx.lineTo(X(0), Y(P.h)); ctx.lineTo(X(0), Y(P.entrance.y1));
    ctx.stroke();
    ctx.lineWidth = th * 0.7; ctx.strokeStyle = '#BDB5CC';
    ctx.beginPath(); ctx.moveTo(X(5), Y(0)); ctx.lineTo(X(5), Y(P.door.y0)); ctx.moveTo(X(5), Y(P.door.y1)); ctx.lineTo(X(5), Y(P.h)); ctx.stroke();
    ctx.lineWidth = th * 0.45; ctx.strokeStyle = '#B9774A'; ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.moveTo(X(5), Y(P.door.y0)); ctx.lineTo(X(5), Y(P.door.y1)); ctx.stroke();
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(185,119,74,.35)'; ctx.setLineDash([3, 4]);
    ctx.beginPath(); ctx.arc(X(5), Y(P.door.y0), (P.door.y1 - P.door.y0) * s, Math.PI / 2, Math.PI); ctx.stroke(); ctx.setLineDash([]);
  }
  function drawCustomWalls(PL) {
    const th = Math.max(3, view.s * 0.1);
    ctx.strokeStyle = '#D9D3E6'; ctx.lineWidth = th; ctx.lineCap = 'square';
    ctx.strokeRect(X(0), Y(0), PL.w * view.s, PL.h * view.s);
    for (const w of PL.walls) {
      const door = w.kind === 'door';
      ctx.strokeStyle = door ? '#B9774A' : '#BDB5CC'; ctx.lineWidth = door ? th * 0.45 : th * 0.7; ctx.lineCap = door ? 'butt' : 'square';
      ctx.beginPath(); ctx.moveTo(X(w.x0), Y(w.y0)); ctx.lineTo(X(w.x1), Y(w.y1)); ctx.stroke();
    }
    ctx.lineCap = 'butt';
  }
  function drawNode(n, PL) {
    const x = X(n.x), y = Y(n.y), s = view.s;
    ctx.save();
    if (n.kind === 'router') {
      ctx.fillStyle = '#FFB547'; ctx.shadowColor = '#FF6A2B'; ctx.shadowBlur = s * 0.25;
      ctx.beginPath(); ctx.arc(x, y, s * 0.1, 0, Math.PI * 2); ctx.fill();
    } else if (n.kind === 'pc') {
      ctx.fillStyle = '#EEEAF4'; roundRect(x - s * 0.13, y - s * 0.09, s * 0.26, s * 0.18, s * 0.03); ctx.fill();
    } else {
      ctx.fillStyle = '#6C73FF'; ctx.shadowColor = '#6C73FF'; ctx.shadowBlur = s * 0.15;
      ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-s * 0.06, -s * 0.06, s * 0.12, s * 0.12);
    }
    ctx.restore();
    if (S.edit) { ctx.strokeStyle = 'rgba(255,244,214,.35)'; ctx.setLineDash([2, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, s * 0.32, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
    if (n.kind !== 'esp' || PL.custom) {
      ctx.fillStyle = n.kind === 'esp' ? 'rgba(160,166,255,.8)' : 'rgba(238,234,244,.6)'; ctx.font = font(400, 0.12, 9); ctx.textBaseline = 'middle';
      const lbl = n.kind === 'router' ? t('node.router') : n.kind === 'pc' ? t('node.pc') : n.id.length > 14 ? n.id.slice(0, 13) + '…' : n.id;
      const right = n.x > PL.w / 2;
      ctx.textAlign = right ? 'right' : 'left';
      ctx.fillText(lbl, x + (right ? -1 : 1) * s * 0.2, n.y < 1 ? y : y - s * 0.22);
      ctx.textAlign = 'left';
    }
  }
  function drawPeak(p, now) {
    const x = X(p.x), y = Y(p.y), s = view.s, pulse = reduced ? 0 : Math.sin(now / 180) * 0.04;
    ctx.strokeStyle = '#FFF4D6'; ctx.lineWidth = Math.max(1.5, s * 0.02);
    ctx.beginPath(); ctx.arc(x, y, s * (0.3 + pulse), 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.moveTo(x + dx * s * 0.38, y + dy * s * 0.38); ctx.lineTo(x + dx * s * 0.52, y + dy * s * 0.52); }
    ctx.stroke();
  }
  function drawTruth(p) {
    const x = X(p.x), y = Y(p.y), s = view.s;
    ctx.fillStyle = 'rgba(88,224,166,.95)'; ctx.beginPath(); ctx.arc(x, y, s * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(88,224,166,.6)'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(x, y, s * 0.2, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(88,224,166,.9)'; ctx.font = font(400, 0.11, 9); ctx.textBaseline = 'middle';
    ctx.fillText(t('plan.truth'), x + s * 0.26, y);
  }
  // живой сигнал, пока пары не расставлены на плане: схема «роутер в центре, пары лучами»
  function drawLive(now) {
    const D = S.det, s = view.s;
    if (!D || !D.links.length) return;
    const cx = view.w / 2, cy = view.h / 2, R = Math.min(view.w, view.h) * 0.34;
    const links = D.links, n = links.length;
    const lev = D.state === 'motion' ? 0.5 + 0.5 * D.level : D.state === 'cal' ? 0 : Math.min(0.3, Math.max(0, D.score) / 6);
    S.heatLev = (S.heatLev || 0) + (lev - (S.heatLev || 0)) * 0.1;
    const pts = links.map((L, i) => n === 1 ? [cx + R, cy] : [cx + R * Math.cos(-Math.PI / 2 + i * 2 * Math.PI / n), cy + R * Math.sin(-Math.PI / 2 + i * 2 * Math.PI / n)]);
    const rx = n === 1 ? cx - R : cx, ry = cy;
    links.forEach((L, i) => {
      const v = D.state === 'cal' ? 0 : Math.max(0, Math.min(1, L.r / 5)), [px, py] = pts[i];
      ctx.save(); ctx.translate((rx + px) / 2, (ry + py) / 2); ctx.rotate(Math.atan2(py - ry, px - rx));
      const half = Math.hypot(px - rx, py - ry) / 2 + s * 0.3; ctx.scale(half, Math.max(s * 0.5, half * 0.32));
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, `rgba(252,240,150,${0.6 * v})`); g.addColorStop(0.4, `rgba(237,105,37,${0.45 * v})`); g.addColorStop(1, 'rgba(0,0,4,0)');
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      ctx.strokeStyle = L.id === S.live.door ? 'rgba(255,61,94,.8)' : `rgba(255,181,71,${0.3 + 0.6 * v})`; ctx.lineWidth = Math.max(1.5, s * 0.02);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(px, py); ctx.stroke();
      ctx.fillStyle = '#EEEAF4'; ctx.beginPath(); ctx.arc(px, py, s * 0.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(238,234,244,.65)'; ctx.font = font(400, 0.13, 10); ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(n === 1 ? t('node.this') : L.id, px, py + s * 0.18);
    });
    if (!reduced) for (let i = 0; i < 3; i++) {
      const ph = ((now / 2200) + i / 3) % 1;
      ctx.strokeStyle = `rgba(255,181,71,${0.22 * (1 - ph)})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(rx, ry, ph * R * 1.2, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#FFB547'; ctx.shadowColor = '#FF6A2B'; ctx.shadowBlur = s * 0.25; ctx.beginPath(); ctx.arc(rx, ry, s * 0.12, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(238,234,244,.65)'; ctx.fillText(t('node.router'), rx, ry + s * 0.2); ctx.textAlign = 'left';
  }

  // ───────────────────────── Редактор «Моя квартира» ─────────────────────────
  function drawEditor(PL) {
    const s = view.s;
    ctx.strokeStyle = 'rgba(238,234,244,.08)'; ctx.lineWidth = 1;
    for (let x = 1; x < PL.w; x++) { ctx.beginPath(); ctx.moveTo(X(x), Y(0)); ctx.lineTo(X(x), Y(PL.h)); ctx.stroke(); }
    for (let y = 1; y < PL.h; y++) { ctx.beginPath(); ctx.moveTo(X(0), Y(y)); ctx.lineTo(X(PL.w), Y(y)); ctx.stroke(); }
    ctx.font = font(400, 0.12, 9); ctx.fillStyle = 'rgba(238,234,244,.5)'; ctx.textBaseline = 'bottom'; ctx.textAlign = 'center';
    ctx.fillText(fmt(PL.w, 2).replace(/[.,]?0+$/, '') + ' ' + t('unit.m'), X(PL.w / 2), Y(0) - s * 0.06);
    ctx.save(); ctx.translate(X(0) - s * 0.06, Y(PL.h / 2)); ctx.rotate(-Math.PI / 2); ctx.fillText(fmt(PL.h, 2).replace(/[.,]?0+$/, '') + ' ' + t('unit.m'), 0, 0); ctx.restore();
    ctx.textAlign = 'left';
    const d = S.drag;
    if (d && d.x1 != null) {
      if (S.edit === 'zone') {
        ctx.fillStyle = 'rgba(255,61,94,.12)'; ctx.fillRect(X(Math.min(d.x0, d.x1)), Y(Math.min(d.y0, d.y1)), Math.abs(d.x1 - d.x0) * s, Math.abs(d.y1 - d.y0) * s);
      } else {
        const preview = MP.addSegment({ ...S.plan, walls: [] }, d.x0, d.y0, d.x1, d.y1, S.edit);
        const w = preview.walls[0];
        if (w) {
          ctx.strokeStyle = S.edit === 'door' ? '#E89A62' : '#FFF4D6'; ctx.lineWidth = Math.max(3, s * 0.08); ctx.setLineDash([s * 0.1, s * 0.06]);
          ctx.beginPath(); ctx.moveTo(X(w.x0), Y(w.y0)); ctx.lineTo(X(w.x1), Y(w.y1)); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = '#FFF4D6'; ctx.font = font(500, 0.13, 10); ctx.textBaseline = 'bottom';
          ctx.fillText(fmt(Math.hypot(w.x1 - w.x0, w.y1 - w.y0), 2) + ' ' + t('unit.m'), X((w.x0 + w.x1) / 2) + s * 0.1, Y((w.y0 + w.y1) / 2) - s * 0.1);
        }
      }
    }
  }
  function setPlan(p) {
    S.plan = MP.normalize(p); S.editPlan = W.makePlan(S.plan); S.livePlan = null;
    store.set('plan', S.plan); renderEditor();
  }
  function openEditor() {
    S.edit = 'move'; S.editPlan = W.makePlan(S.plan);
    $('#edBar').hidden = false; $('#demoCtl').hidden = true; $('#liveCtl').hidden = true; $('#tapHint').hidden = true;
    $('#stage').classList.add('editing');
    renderEditor(); resize();
  }
  function closeEditor() {
    S.edit = null; S.drag = null;
    $('#edBar').hidden = true; $('#demoCtl').hidden = S.src !== 'demo'; $('#liveCtl').hidden = S.src !== 'live';
    $('#stage').classList.remove('editing');
    if (S.src === 'demo') { S.setup = 'mine'; store.set('setup', 'mine'); press('setup', 'mine'); S.log = []; newDemo(); }
    else { S.livePlan = null; syncLiveGeo(true); }
    resize(); renderNote();
  }
  function renderEditor() {
    if (!S.edit) return;
    press('edTools', S.edit);
    $('#edHint').textContent = t('ed.h.' + S.edit);
    if (document.activeElement !== $('#edW')) $('#edW').value = S.plan.w;
    if (document.activeElement !== $('#edH')) $('#edH').value = S.plan.h;
    renderChips();
  }
  // пары живого сигнала, которых ещё нет на плане
  function renderChips() {
    const box = $('#edLinks'), list = $('#edLinkList');
    const ids = S.src === 'live' && S.det ? S.det.links.map(L => L.id).filter(id => id !== 'router-pc' && !S.plan.nodes.some(n => n.id === id)) : [];
    box.hidden = !S.edit || !ids.length;
    list.textContent = '';
    for (const id of ids) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = '+ ' + id;
      b.addEventListener('click', () => setPlan(MP.addNode(S.plan, id, 'esp')));
      list.append(b);
    }
  }
  function toWorld(e) {
    const r = cv.getBoundingClientRect(), k = cv.width / r.width;
    return [((e.clientX - r.left) * k - view.ox) / view.s, ((e.clientY - r.top) * k - view.oy) / view.s];
  }
  function editDown(e) {
    const [x, y] = toWorld(e), tool = S.edit;
    if (tool === 'move') { const n = MP.nodeAt(S.plan, x, y, 0.5); if (n) S.drag = { id: n.id }; }
    else if (tool === 'erase') setPlan(MP.eraseAt(S.plan, x, y));
    else S.drag = { x0: x, y0: y, x1: x, y1: y };
    if (S.drag) cv.setPointerCapture(e.pointerId);
  }
  function editMove(e) {
    const d = S.drag; if (!d) return;
    const [x, y] = toWorld(e);
    if (d.id) { S.plan = MP.moveNode(S.plan, d.id, x, y); S.editPlan = W.makePlan(S.plan); }
    else { d.x1 = x; d.y1 = y; }
  }
  function editUp() {
    const d = S.drag; S.drag = null; if (!d) return;
    if (d.id) setPlan(S.plan);
    else if (S.edit === 'zone') setPlan(MP.setZone(S.plan, d.x0, d.y0, d.x1, d.y1));
    else setPlan(MP.addSegment(S.plan, d.x0, d.y0, d.x1, d.y1, S.edit));
  }

  // живой режим: пары от программы → отрезки на своём плане; 3+ расставленные пары → карта
  function syncLiveGeo(force) {
    const D = S.det; if (!D || !D.links.length) return;
    const ids = D.links.map(L => L.id), key = JSON.stringify([ids, S.plan]);
    if (!force && key === S.liveKey) return;
    S.liveKey = key; S.livePlan = W.makePlan(S.plan);
    S.liveGeo = MP.linkGeometry(S.plan, ids);
    const map = !S.liveGeo.missing.length && ids.length >= 3;
    if (map && (force || !D.imager)) {
      S.det = W.createDetector({ plan: S.livePlan, geometry: S.liveGeo.geo, calSec: 10, sens: S.sens, rate: S.live.rate || 20 });
      resetCharts(); S.seenEv = null; startCountdown();
    } else if (!map && D.imager) {
      S.det = W.createDetector({ calSec: 10, sens: S.sens, rate: S.live.rate || 20 });
      resetCharts(); S.seenEv = null; startCountdown();
    }
    renderChips(); renderNote(); resize();
  }
  // честная подсказка под планом
  function renderNote() {
    const el = $('#planNote');
    let k = null;
    if (!S.edit) {
      const g = singleGeo();
      if (S.src === 'live' && S.liveGeo && S.liveGeo.missing.length) k = 'note.place';
      else if (g) k = Math.hypot(g.b.x - g.a.x, g.b.y - g.a.y) < 1.5 ? 'note.short' : 'note.one';
      else if (S.src === 'demo' && S.setup === 'mine' && S.sim && S.sim.csi) k = 'note.try';
    }
    el.hidden = !k; if (k) el.textContent = t(k);
  }

  // ───────────────────────── Боковые графики ─────────────────────────
  const spark = $('#spark'), sctx = spark.getContext('2d');
  const wf = $('#wf'), wfCtx = wf.getContext('2d');
  function drawSpark() {
    const D = S.det, w = spark.width, h = spark.height, N = S.spark.length;
    sctx.clearRect(0, 0, w, h);
    const thr = D ? (D.csi ? 1.6 : 2.5) / S.sens : 2;
    let mx = thr * 2.2; for (let i = 0; i < N; i++) mx = Math.max(mx, S.spark[i]);
    mx = Math.min(mx, thr * 6);
    const yv = (v) => h - 4 - Math.max(0, Math.min(1, v / mx)) * (h - 10);
    const grad = sctx.createLinearGradient(0, 0, 0, h); grad.addColorStop(0, 'rgba(255,181,71,.55)'); grad.addColorStop(1, 'rgba(255,106,43,0)');
    sctx.beginPath(); sctx.moveTo(0, h);
    for (let i = 0; i < N; i += 2) { const v = S.spark[(S.sparkI + i) % N]; sctx.lineTo(i / (N - 1) * w, yv(v)); }
    sctx.lineTo(w, h); sctx.closePath(); sctx.fillStyle = grad; sctx.fill();
    sctx.beginPath();
    for (let i = 0; i < N; i += 2) { const v = S.spark[(S.sparkI + i) % N]; i ? sctx.lineTo(i / (N - 1) * w, yv(v)) : sctx.moveTo(0, yv(v)); }
    sctx.strokeStyle = '#FFB547'; sctx.lineWidth = Math.max(1.2, view.dpr * 1.2); sctx.stroke();
    sctx.setLineDash([5 * view.dpr, 5 * view.dpr]); sctx.strokeStyle = 'rgba(255,61,94,.75)'; sctx.lineWidth = view.dpr;
    sctx.beginPath(); sctx.moveTo(0, yv(thr)); sctx.lineTo(w, yv(thr)); sctx.stroke(); sctx.setLineDash([]);
  }
  function wfColumn(L) {
    if (!L || !L.dev) return;
    const K = L.K;
    if (wf.height !== K || wf.width !== 300) { wf.width = 300; wf.height = K; wf.style.imageRendering = 'pixelated'; }
    wfCtx.drawImage(wf, -1, 0);
    const col = wfCtx.createImageData(1, K);
    for (let k = 0; k < K; k++) { const [r, g, b] = lut(Math.min(1, Math.abs(L.dev[K - 1 - k]) / 14)); col.data.set([r, g, b, 255], k * 4); }
    wfCtx.putImageData(col, wf.width - 1, 0);
  }
  function drawRssi() {
    if (wf.width !== 600 || wf.height !== 240) { wf.width = 600; wf.height = 240; wf.style.imageRendering = 'auto'; }
    const w = wf.width, h = wf.height, a = S.rssiH;
    wfCtx.fillStyle = '#060509'; wfCtx.fillRect(0, 0, w, h);
    if (a.length < 2) return;
    let lo = Infinity, hi = -Infinity; for (const v of a) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
    lo = Math.floor(lo - 2); hi = Math.ceil(hi + 2);
    wfCtx.strokeStyle = 'rgba(238,234,244,.07)'; wfCtx.lineWidth = 1;
    for (let v = Math.ceil(lo); v <= hi; v += 2) { const y = h - (v - lo) / (hi - lo) * h; wfCtx.beginPath(); wfCtx.moveTo(0, y); wfCtx.lineTo(w, y); wfCtx.stroke(); }
    if (S.rttH.length > 1) {
      const r = S.rttH, rmax = Math.max(5, ...r);
      wfCtx.strokeStyle = 'rgba(149,143,168,.6)'; wfCtx.beginPath();
      r.forEach((v, i) => { const x = w - (r.length - 1 - i) * 2, y = h - 6 - v / rmax * (h * 0.4); i ? wfCtx.lineTo(x, y) : wfCtx.moveTo(x, y); }); wfCtx.stroke();
    }
    wfCtx.strokeStyle = '#FFB547'; wfCtx.lineWidth = 2.5; wfCtx.lineJoin = 'round'; wfCtx.beginPath();
    a.forEach((v, i) => { const x = w - (a.length - 1 - i) * 2, y = h - (v - lo) / (hi - lo) * h; i ? wfCtx.lineTo(x, y) : wfCtx.moveTo(x, y); });
    wfCtx.stroke();
    wfCtx.fillStyle = 'rgba(238,234,244,.45)'; wfCtx.font = '20px "IBM Plex Mono", monospace'; wfCtx.textBaseline = 'top';
    wfCtx.fillText(hi + ' dBm', 8, 6); wfCtx.textBaseline = 'bottom'; wfCtx.fillText(lo + ' dBm', 8, h - 4);
  }

  // ───────────────────────── Карточки ─────────────────────────
  function renderCards(now) {
    const D = S.det;
    const st = $('#stCard'), big = $('#stBig'), sub = $('#stSub');
    if (!D || (S.src === 'live' && !S.live.on)) { st.dataset.s = 'cal'; big.textContent = '—'; sub.textContent = ''; }
    else {
      const s = D.state; st.dataset.s = s;
      if (s === 'cal') { big.textContent = t('st.cal'); sub.textContent = t('st.calS'); }
      else if (s === 'motion') {
        big.textContent = t('st.motion');
        const rk = D.peaks[0] && W.roomAt(D.peaks[0].x, D.peaks[0].y, D.plan);
        sub.textContent = D.peaks[0] ? t('st.motionRoom', t(rk ? 'room.' + rk : 'room.out')) : t('st.motionX', fmt(Math.max(1.5, 1 + D.score * (D.csi ? 0.6 : 0.35)), 1));
      } else if (s === 'still') { big.textContent = t('st.still'); sub.textContent = t('st.stillS', Math.round(D.breath.rate)); }
      else if (D.csi && D.breath.fill < 1 && D.events.some(e => e.type === 'motion')) { big.textContent = t('st.hush'); sub.textContent = t('st.hushS'); }
      else if (D.csi) { big.textContent = t('st.empty'); sub.textContent = t('st.emptyS'); }
      else { big.textContent = t('st.quiet'); sub.textContent = t('st.quietS'); }
    }
    // дверь
    const dc = $('#doorCard'), db = $('#doorBig'), ds = $('#doorSub');
    let on = false;
    if (D && D.imager) {
      if (D.zone) { on = D.zoneHit; db.textContent = D.state === 'cal' ? '—' : t(on ? 'door.on' : 'door.off'); ds.textContent = t(D.plan.custom ? 'door.subMine' : 'door.sub'); }
      else { db.textContent = t('door.noZone'); ds.textContent = t('door.noZoneS'); }
    } else if (S.src === 'demo') { db.textContent = t('door.na'); ds.textContent = t('door.naS'); }
    else {
      const L = D && S.live.on && D.byId.get(S.live.door);
      if (L) { on = D.state === 'motion' && L.r > 2.5 / S.sens; db.textContent = D.state === 'cal' ? '—' : t(on ? 'door.on' : 'door.off'); ds.textContent = t('door.link', L.id); }
      else { db.textContent = '—'; ds.textContent = D && D.links.length > 1 ? t('door.pick') : t('door.naS'); }
    }
    dc.dataset.on = on ? '1' : '0';
    $('#scoreV').textContent = D && D.state !== 'cal' ? fmt(Math.max(0, D.score), 1) : '—';
    // водопад / RSSI
    if (D && D.csi === false) { $('#wfT').textContent = t('wf.rssi'); $('#wfAx').textContent = t('wf.rssiAx'); const L = D.links[0]; $('#wfL').textContent = L && L.rssi != null ? Math.round(L.rssi) + ' dBm' : ''; drawRssi(); }
    else { $('#wfT').textContent = t('wf.csi'); $('#wfAx').textContent = t('wf.csiAx'); $('#wfL').textContent = S.wfLink ? S.wfLink.id.replace('-', ' ⟷ ') : ''; }
    // дыхание
    const ring = $('#bRing'), bv = $('#bVal'), bs = $('#bSub');
    if (!D || D.csi === false || D.csi == null) { ring.classList.remove('on'); bv.textContent = t('b.dash'); bs.textContent = D && D.csi === false ? t('b.rssi') : ''; }
    else if (D.state === 'still') { ring.classList.add('on'); ring.style.setProperty('--bp', (60 / Math.max(6, D.breath.rate)).toFixed(2) + 's'); bv.textContent = Math.round(D.breath.rate) + ' ' + t('b.per'); bs.textContent = t('b.found'); }
    else {
      ring.classList.remove('on'); bv.textContent = t('b.dash');
      bs.textContent = D.state === 'motion' ? t('b.moving') : D.breath.fill < 1 && D.state !== 'cal' ? t('b.listen', Math.round(D.breath.fill * 25.6)) : t('b.none');
    }
    // оверлей
    const ov = $('#ov');
    if (S.edit) ov.hidden = true;
    else if (S.src === 'live' && !S.live.on) { ov.hidden = false; $('#ovT').textContent = t('ov.off'); $('#ovS').textContent = t('ov.offS'); $('#ovP').style.width = '0'; }
    else if (S.src === 'live' && S.live.countdown) {
      const left = Math.ceil((S.live.countdown - now) / 1000);
      if (left <= 0) { S.live.countdown = 0; S.det.calibrate(10); addLog(t('ev.cal'), ''); }
      else { ov.hidden = false; $('#ovT').textContent = t('ov.leave', left); $('#ovS').textContent = t('ov.leaveS'); $('#ovP').style.width = (100 - left * 20) + '%'; }
    } else if (D && D.state === 'cal') {
      ov.hidden = false; $('#ovT').textContent = t('ov.cal'); $('#ovS').textContent = t(S.src === 'demo' ? 'ov.calDemo' : 'ov.calLive');
      $('#ovP').style.width = Math.round(D.calProgress() * 100) + '%';
    } else ov.hidden = true;
    if (S.src === 'live' && S.live.on && now - S.live.cntT > 1000) { S.live.hz = Math.round(S.live.cnt * 1000 / (now - S.live.cntT)); S.live.cnt = 0; S.live.cntT = now; renderConn(); syncDoorSel(); syncLiveGeo(); }
  }
  function syncDoorSel() {
    const D = S.det, sel = $('#doorSel'), ids = D ? D.links.map(L => L.id) : [];
    $('#doorRow').hidden = ids.length < 2;
    if (sel.options.length === ids.length + 1) return;
    sel.textContent = '';
    const o0 = document.createElement('option'); o0.value = ''; o0.textContent = t('l.none'); sel.append(o0);
    for (const id of ids) { const o = document.createElement('option'); o.value = id; o.textContent = id; sel.append(o); }
    sel.value = ids.includes(S.live.door) ? S.live.door : '';
  }

  // ───────────────────────── Цикл ─────────────────────────
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.25, (now - (S.last || now)) / 1000); S.last = now;
    if (S.src === 'demo' && S.sim && !S.edit) {
      S.acc += dt; let n = 0;
      while (S.acc >= 1 / W.RATE && n < 6) { feed(S.sim.step()); S.acc -= 1 / W.RATE; n++; }
      if (n === 6) S.acc = 0;
    }
    drawPlan(now); drawSpark(); renderCards(now);
  }

  // ───────────────────────── Язык и кнопки ─────────────────────────
  function applyLang() {
    document.documentElement.lang = lang;
    $all('[data-i]').forEach(el => { const v = t(el.dataset.i); if (typeof v === 'string') el.textContent = v; });
    $all('[data-i-html]').forEach(el => { el.innerHTML = t(el.dataset.iHtml); });
    $all('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
      document.title = t('meta.title'); { const md = $('meta[name="description"]'); if (md) md.setAttribute('content', t('meta.desc')); }
    $all('[data-i-aria]').forEach(el => el.setAttribute('aria-label', t(el.dataset.iAria)));
    $('#connB').textContent = t(S.ws ? 'l.disconnect' : 'l.connect');
    $('#liveNote').innerHTML = t(isIOS ? 'live.ios' : 'live.note') + (isIOS || onLocal ? '' : ' ' + t('live.safari'));
    renderConn(); renderLog(); renderNote(); renderEditor();
    const sel = $('#doorSel'); if (sel.options[0]) sel.options[0].textContent = t('l.none');
  }
  function press(group, v) { $all('#' + group + ' button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v))); }
  function setSrc(v) {
    if (S.edit) { S.edit = null; S.drag = null; $('#edBar').hidden = true; $('#stage').classList.remove('editing'); }
    S.src = v; press('src', v); S.liveGeo = null; S.livePlan = null; S.liveKey = '';
    $('#demoCtl').hidden = v !== 'demo'; $('#liveCtl').hidden = v !== 'live'; $('#tapHint').hidden = v !== 'demo' || S.tapped;
    S.log = [];
    if (v === 'demo') { if (S.ws) S.ws.close(); setConn('demo'); newDemo(); }
    else { S.sim = null; S.det = null; resetCharts(); setConn('off'); renderLog(); if (!isIOS) connect(); }
    resize(); renderNote();
  }

  $all('.lang button').forEach(b => b.addEventListener('click', () => { lang = b.dataset.lang; store.set('lang', lang); applyLang(); }));
  $all('#src button').forEach(b => b.addEventListener('click', () => { if (S.src !== b.dataset.v) setSrc(b.dataset.v); }));
  $all('#setup button').forEach(b => b.addEventListener('click', () => { S.setup = b.dataset.v; store.set('setup', S.setup); press('setup', S.setup); S.log = []; newDemo(); }));
  $all('#scen button').forEach(b => b.addEventListener('click', () => { S.scen = b.dataset.v; press('scen', S.scen); if (S.sim) S.sim.setScenario(S.scen); }));
  $('#truth').checked = S.truth;
  $('#truth').addEventListener('change', e => { S.truth = e.target.checked; store.set('truth', S.truth); });
  for (const id of ['#sens', '#lsens']) $(id).addEventListener('input', e => { S.sens = +e.target.value; if (S.det) S.det.sens = S.sens; $('#sens').value = $('#lsens').value = S.sens; });
  $('#calB').addEventListener('click', () => S.sim && demoCalibrate());
  $('#lcalB').addEventListener('click', () => { if (S.live.on) startCountdown(); });
  $('#connB').addEventListener('click', connect);
  $('#doorSel').addEventListener('change', e => { S.live.door = e.target.value; store.set('door', S.live.door); });
  cv.addEventListener('pointerdown', e => {
    if (S.edit) { e.preventDefault(); editDown(e); return; }
    if (S.src !== 'demo' || !S.sim) return;
    const [x, y] = toWorld(e), PL = S.sim.plan;
    if (x < 0 || y < 0 || x > PL.w || y > PL.h) return;
    S.sim.goTo(x, y); S.scen = 'manual'; press('scen', ''); S.tapped = true; $('#tapHint').hidden = true;
  });
  cv.addEventListener('pointermove', e => { if (S.edit) editMove(e); });
  cv.addEventListener('pointerup', () => { if (S.edit) editUp(); });
  cv.addEventListener('pointercancel', () => { S.drag = null; });
  $all('.editB').forEach(b => b.addEventListener('click', openEditor));
  $all('#edTools button').forEach(b => b.addEventListener('click', () => { S.edit = b.dataset.v; renderEditor(); }));
  for (const id of ['#edW', '#edH']) $(id).addEventListener('change', () => { setPlan(MP.setSize(S.plan, $('#edW').value, $('#edH').value)); resize(); });
  $('#edEsp').addEventListener('click', () => setPlan(MP.addNode(S.plan, MP.nextEspId(S.plan), 'esp')));
  $('#edSuggest').addEventListener('click', () => setPlan(MP.suggestEsp(S.plan)));
  $('#edReset').addEventListener('click', () => { setPlan(MP.template()); resize(); });
  $('#edDone').addEventListener('click', closeEditor);
  $all('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = t('copied'); setTimeout(() => { b.textContent = t('copy'); }, 1500); } catch (e) { /* без доступа к буферу */ }
  }));
  window.addEventListener('resize', resize);

  applyLang(); resize();
  press('setup', S.setup); press('scen', S.scen);
  setSrc(S.src);
  requestAnimationFrame(loop);
  window.__wiray = S; // для автопроверки
})();
