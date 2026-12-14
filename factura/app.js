/* Factura — счета и сметы для автономо в Испании.
   Всё работает в браузере: данные — в localStorage, PDF — через печать листа A4.
   Правила: номер счёта присваивается при выставлении и идёт строго по порядку в серии года;
   выставленный счёт не редактируется — только исправительный (серия R). */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// Личный режим (?me или значок на экране «Домой»): свои данные отдельно от примера для портфолио, старт с чистого листа
const ME = new URLSearchParams(location.search).has('me') || navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const KEY = ME ? 'factura.me' : 'factura.v1';
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};

/* ===================== Тексты интерфейса ===================== */
const T = {
es: {
  'me.badge': 'Mis datos', 'me.start': 'Empieza por tus datos: nombre, NIF, dirección e IBAN. Aparecerán en cada factura.', 'me.go': 'Rellenar mis datos', 'me.backup': d => `Última copia de seguridad: ${d}. Guarda una copia en Archivos o iCloud cada semana.`, 'me.never': 'Aún no has hecho ninguna copia de seguridad. Tus datos viven solo en este dispositivo.', 'me.do': 'Hacer copia ahora', 'me.demo': 'Tus datos se guardan solo en este dispositivo y no se envían a ningún sitio. Haz copias de seguridad con regularidad.',
  tag: 'Para autónomos · España', local: 'Datos solo en este navegador',
  demo: 'Proyecto conceptual para portafolio: el autónomo, los clientes y las cifras son ficticios. Los datos se guardan solo en este navegador. No es un software certificado VeriFactu ni sustituye a tu gestor.',
  'n.dash': 'Panel', 'n.inv': 'Facturas', 'n.quo': 'Presupuestos', 'n.cli': 'Clientes', 'n.srv': 'Servicios', 'n.exp': 'Gastos', 'n.set': 'Ajustes', 'n.more': 'Más',
  'd.title': 'Hola, ', 'd.sub': 'Resumen del trimestre', 'd.billed': 'Facturado (base)', 'd.paid': 'Cobrado', 'd.pending': 'Pendiente de cobro', 'd.overdue': 'Vencido',
  'd.inv': n => `${n} ${n === 1 ? 'factura' : 'facturas'}`, 'd.chart': 'Facturación, últimos 12 meses', 'd.lpaid': 'Cobrado', 'd.lpend': 'Pendiente',
  'd.tax': 'Impuestos del trimestre (estimación)', 'd.ivaRep': 'IVA repercutido', 'd.ivaSop': 'IVA soportado (gastos)', 'd.m303': 'Modelo 303 · a ingresar', 'd.m303b': 'Modelo 303 · a compensar',
  'd.rend': 'Rendimiento acumulado del año', 'd.ret': 'Retenciones de clientes (año)', 'd.m130': 'Modelo 130 · pago del trimestre',
  'd.taxNote': 'Cálculo orientativo (régimen general, estimación directa). Confírmalo con tu gestor antes de presentar.',
  'd.owe': 'Facturas vencidas', 'd.oweNone': 'No hay facturas vencidas. 👌', 'd.days': n => `vencida hace ${n} ${n === 1 ? 'día' : 'días'}`,
  'd.remind': 'Recordar por WhatsApp', 'd.markPaid': 'Marcar cobrada',
  'wa.remind': (n, num, tot, due) => `Hola ${n}, te escribo para recordarte que la factura ${num} de ${tot} venció el ${due}. ¿Podrías revisarlo, por favor? ¡Gracias!`,
  'l.inv': 'Facturas', 'l.quo': 'Presupuestos', 'l.new': 'Nueva factura', 'l.newq': 'Nuevo presupuesto', 'l.search': 'Buscar cliente o número…', 'l.all': 'Todas',
  'l.num': 'Número', 'l.cli': 'Cliente', 'l.date': 'Fecha', 'l.due': 'Vence', 'l.total': 'Total', 'l.status': 'Estado', 'l.empty': 'Nada por aquí todavía.',
  's.draft': 'Borrador', 's.issued': 'Emitida', 's.paid': 'Cobrada', 's.overdue': 'Vencida', 's.sent': 'Enviado', 's.accepted': 'Aceptado', 's.rejected': 'Rechazado', 's.rect': 'Rectificativa',
  'e.title': 'Borrador de factura', 'e.titleq': 'Presupuesto', 'e.titler': 'Factura rectificativa', 'e.client': 'Cliente', 'e.newcli': '+ Nuevo cliente', 'e.date': 'Fecha de expedición', 'e.due': 'Vencimiento',
  'e.lines': 'Conceptos', 'e.desc': 'Concepto', 'e.qty': 'Cant.', 'e.price': 'Precio €', 'e.disc': 'Dto %', 'e.iva': 'IVA', 'e.add': '+ Añadir línea', 'e.irpf': 'Retención IRPF',
  'e.irpfHint': 'Solo se aplica si el cliente es empresa o autónomo.', 'e.pay': 'Forma de pago', 'e.notes': 'Notas (aparecen en el documento)', 'e.reason': 'Motivo de la rectificación',
  'e.save': 'Guardar', 'e.saved': 'Guardado', 'e.preview': 'Vista previa A4 · se actualiza mientras escribes', 'e.ref': 'Rectifica la factura',
  'p.transfer': 'Transferencia', 'p.bizum': 'Bizum', 'p.cash': 'Efectivo', 'p.card': 'Tarjeta',
  'v.edit': 'Editar', 'v.issue': 'Emitir factura', 'v.pdf': 'PDF / Imprimir', 'v.mail': 'Enviar por e-mail', 'v.wa': 'WhatsApp', 'v.paid': 'Marcar cobrada', 'v.unpaid': 'Quitar «cobrada»',
  'v.rect': 'Crear rectificativa', 'v.dup': 'Duplicar', 'v.del': 'Eliminar borrador', 'v.toInv': 'Convertir en factura', 'v.acc': 'Aceptado', 'v.rej': 'Rechazado', 'v.sent': 'Marcar enviado', 'v.delq': 'Eliminar',
  'v.locked': 'Factura emitida: ya no se puede modificar. Para corregirla, crea una factura rectificativa (lo exige la normativa española).',
  'v.issuedOk': n => `Factura ${n} emitida`, 'v.paidOk': 'Marcada como cobrada', 'v.conv': 'Borrador de factura creado a partir del presupuesto',
  'x.nif': 'Revisa el NIF/CIF del cliente: la letra o el dígito de control no coinciden.', 'x.mynif': 'Revisa tu NIF en Ajustes.', 'x.lines': 'Añade al menos un concepto con importe.',
  'x.order': last => `La fecha no puede ser anterior a la última factura emitida de la serie (${last}). La numeración debe ser correlativa.`, 'x.client': 'Elige un cliente.',
  'c.title': 'Clientes', 'c.new': 'Nuevo cliente', 'c.edit': 'Editar cliente', 'c.name': 'Nombre o razón social', 'c.nif': 'NIF / NIE / CIF', 'c.type': 'Tipo',
  'c.company': 'Empresa', 'c.freelance': 'Autónomo', 'c.person': 'Particular', 'c.addr': 'Dirección', 'c.city': 'CP y ciudad', 'c.email': 'E-mail', 'c.phone': 'Teléfono',
  'c.nifOk': 'NIF/CIF válido ✓', 'c.nifBad': 'Letra o dígito de control incorrecto', 'c.used': 'Tiene documentos: no se puede eliminar.', 'c.docs': n => `${n} docs.`, 'c.billed': 'Facturado',
  'i.title': 'Servicios y productos', 'i.new': 'Nuevo servicio', 'i.desc': 'Descripción', 'i.price': 'Precio sin IVA', 'i.unit': 'Unidad',
  'g.title': 'Gastos', 'g.new': 'Nuevo gasto', 'g.vendor': 'Proveedor', 'g.concept': 'Concepto', 'g.base': 'Base imponible', 'g.date': 'Fecha', 'g.iva': 'IVA', 'g.total': 'Total', 'g.q': 'Trimestre',
  'a.title': 'Ajustes', 'a.me': 'Tus datos (aparecen en las facturas)', 'a.name': 'Nombre y apellidos', 'a.trade': 'Actividad', 'a.nif': 'NIF', 'a.addr': 'Dirección', 'a.city': 'CP y ciudad',
  'a.email': 'E-mail', 'a.phone': 'Teléfono', 'a.iban': 'IBAN para transferencias', 'a.irpf': 'Retención IRPF por defecto', 'a.irpf15': '15 % (general)', 'a.irpf7': '7 % (primeros 3 años)', 'a.irpf0': '0 % (no aplica)',
  'a.terms': 'Plazo de pago (días)', 'a.color': 'Color de tus facturas', 'a.logo': 'Logotipo', 'a.logoDel': 'Quitar logo', 'a.data': 'Tus datos', 'a.csv': 'Exportar para el gestor (CSV)', 'a.json': 'Copia de seguridad',
  'a.import': 'Restaurar copia', 'a.reset': 'Volver a los datos de ejemplo', 'a.wipe': 'Empezar de cero', 'a.sure': '¿Seguro? Se borrarán los datos de este navegador.', 'a.done': 'Hecho', 'a.bad': 'El archivo no es una copia válida',
  'a.more': 'Más secciones', 'cancel': 'Cancelar', 'save': 'Guardar', 'del': 'Eliminar', 'ok': 'Vale', 'wa.send': (n, num, tot) => `Hola ${n}, te envío la ${num} por un total de ${tot}. Te la adjunto en PDF. ¡Gracias!`
},
en: {
  'me.badge': 'My data', 'me.start': 'Start with your details: name, NIF, address and IBAN. They appear on every invoice.', 'me.go': 'Fill in my details', 'me.backup': d => `Last backup: ${d}. Save a copy to Files or iCloud every week.`, 'me.never': 'No backup yet. Your data lives only on this device.', 'me.do': 'Back up now', 'me.demo': 'Your data stays only on this device and is never sent anywhere. Back it up regularly.',
  tag: 'For freelancers · Spain', local: 'Data stays in this browser',
  demo: 'Portfolio concept project: the freelancer, clients and figures are fictional. Data is stored only in this browser. This is not VeriFactu-certified software and does not replace your accountant.',
  'n.dash': 'Dashboard', 'n.inv': 'Invoices', 'n.quo': 'Quotes', 'n.cli': 'Clients', 'n.srv': 'Services', 'n.exp': 'Expenses', 'n.set': 'Settings', 'n.more': 'More',
  'd.title': 'Hello, ', 'd.sub': 'Quarter overview', 'd.billed': 'Invoiced (net)', 'd.paid': 'Collected', 'd.pending': 'Outstanding', 'd.overdue': 'Overdue',
  'd.inv': n => `${n} ${n === 1 ? 'invoice' : 'invoices'}`, 'd.chart': 'Invoicing, last 12 months', 'd.lpaid': 'Collected', 'd.lpend': 'Outstanding',
  'd.tax': 'Quarter taxes (estimate)', 'd.ivaRep': 'Output VAT', 'd.ivaSop': 'Input VAT (expenses)', 'd.m303': 'Form 303 · to pay', 'd.m303b': 'Form 303 · to offset',
  'd.rend': 'Year-to-date net income', 'd.ret': 'Withholding by clients (year)', 'd.m130': 'Form 130 · quarter payment',
  'd.taxNote': 'Indicative calculation (general regime, direct estimation). Check with your accountant before filing.',
  'd.owe': 'Overdue invoices', 'd.oweNone': 'No overdue invoices. 👌', 'd.days': n => `overdue ${n} ${n === 1 ? 'day' : 'days'}`,
  'd.remind': 'Remind on WhatsApp', 'd.markPaid': 'Mark as paid',
  'wa.remind': (n, num, tot, due) => `Hola ${n}, te escribo para recordarte que la factura ${num} de ${tot} venció el ${due}. ¿Podrías revisarlo, por favor? ¡Gracias!`,
  'l.inv': 'Invoices', 'l.quo': 'Quotes', 'l.new': 'New invoice', 'l.newq': 'New quote', 'l.search': 'Search client or number…', 'l.all': 'All',
  'l.num': 'Number', 'l.cli': 'Client', 'l.date': 'Date', 'l.due': 'Due', 'l.total': 'Total', 'l.status': 'Status', 'l.empty': 'Nothing here yet.',
  's.draft': 'Draft', 's.issued': 'Issued', 's.paid': 'Paid', 's.overdue': 'Overdue', 's.sent': 'Sent', 's.accepted': 'Accepted', 's.rejected': 'Rejected', 's.rect': 'Corrective',
  'e.title': 'Invoice draft', 'e.titleq': 'Quote', 'e.titler': 'Corrective invoice', 'e.client': 'Client', 'e.newcli': '+ New client', 'e.date': 'Issue date', 'e.due': 'Due date',
  'e.lines': 'Items', 'e.desc': 'Description', 'e.qty': 'Qty', 'e.price': 'Price €', 'e.disc': 'Disc %', 'e.iva': 'VAT', 'e.add': '+ Add line', 'e.irpf': 'IRPF withholding',
  'e.irpfHint': 'Only applies when the client is a company or a freelancer.', 'e.pay': 'Payment method', 'e.notes': 'Notes (shown on the document)', 'e.reason': 'Reason for correction',
  'e.save': 'Save', 'e.saved': 'Saved', 'e.preview': 'A4 preview · updates as you type', 'e.ref': 'Corrects invoice',
  'p.transfer': 'Bank transfer', 'p.bizum': 'Bizum', 'p.cash': 'Cash', 'p.card': 'Card',
  'v.edit': 'Edit', 'v.issue': 'Issue invoice', 'v.pdf': 'PDF / Print', 'v.mail': 'Send by email', 'v.wa': 'WhatsApp', 'v.paid': 'Mark as paid', 'v.unpaid': 'Undo “paid”',
  'v.rect': 'Create corrective', 'v.dup': 'Duplicate', 'v.del': 'Delete draft', 'v.toInv': 'Convert to invoice', 'v.acc': 'Accepted', 'v.rej': 'Rejected', 'v.sent': 'Mark as sent', 'v.delq': 'Delete',
  'v.locked': 'Issued invoice: it can no longer be changed. To fix it, create a corrective invoice (required by Spanish rules).',
  'v.issuedOk': n => `Invoice ${n} issued`, 'v.paidOk': 'Marked as paid', 'v.conv': 'Invoice draft created from the quote',
  'x.nif': 'Check the client’s NIF/CIF: the control letter or digit does not match.', 'x.mynif': 'Check your NIF in Settings.', 'x.lines': 'Add at least one item with an amount.',
  'x.order': last => `The date cannot be earlier than the last issued invoice in the series (${last}). Numbering must be sequential.`, 'x.client': 'Choose a client.',
  'c.title': 'Clients', 'c.new': 'New client', 'c.edit': 'Edit client', 'c.name': 'Name or company name', 'c.nif': 'NIF / NIE / CIF', 'c.type': 'Type',
  'c.company': 'Company', 'c.freelance': 'Freelancer', 'c.person': 'Private person', 'c.addr': 'Address', 'c.city': 'Postcode and city', 'c.email': 'Email', 'c.phone': 'Phone',
  'c.nifOk': 'Valid NIF/CIF ✓', 'c.nifBad': 'Wrong control letter or digit', 'c.used': 'Has documents: cannot be deleted.', 'c.docs': n => `${n} docs`, 'c.billed': 'Invoiced',
  'i.title': 'Services and products', 'i.new': 'New service', 'i.desc': 'Description', 'i.price': 'Price excl. VAT', 'i.unit': 'Unit',
  'g.title': 'Expenses', 'g.new': 'New expense', 'g.vendor': 'Supplier', 'g.concept': 'Item', 'g.base': 'Net amount', 'g.date': 'Date', 'g.iva': 'VAT', 'g.total': 'Total', 'g.q': 'Quarter',
  'a.title': 'Settings', 'a.me': 'Your details (shown on invoices)', 'a.name': 'Full name', 'a.trade': 'Business activity', 'a.nif': 'NIF', 'a.addr': 'Address', 'a.city': 'Postcode and city',
  'a.email': 'Email', 'a.phone': 'Phone', 'a.iban': 'IBAN for transfers', 'a.irpf': 'Default IRPF withholding', 'a.irpf15': '15% (standard)', 'a.irpf7': '7% (first 3 years)', 'a.irpf0': '0% (not applicable)',
  'a.terms': 'Payment terms (days)', 'a.color': 'Invoice colour', 'a.logo': 'Logo', 'a.logoDel': 'Remove logo', 'a.data': 'Your data', 'a.csv': 'Export for accountant (CSV)', 'a.json': 'Backup copy',
  'a.import': 'Restore backup', 'a.reset': 'Back to sample data', 'a.wipe': 'Start from scratch', 'a.sure': 'Are you sure? Data in this browser will be erased.', 'a.done': 'Done', 'a.bad': 'This file is not a valid backup',
  'a.more': 'More sections', 'cancel': 'Cancel', 'save': 'Save', 'del': 'Delete', 'ok': 'OK', 'wa.send': (n, num, tot) => `Hola ${n}, te envío la ${num} por un total de ${tot}. Te la adjunto en PDF. ¡Gracias!`
},
ru: {
  'me.badge': 'Мои данные', 'me.start': 'Начните с ваших данных: имя, NIF, адрес и IBAN — они печатаются в каждом счёте.', 'me.go': 'Заполнить мои данные', 'me.backup': d => `Последняя резервная копия: ${d}. Раз в неделю сохраняйте копию в «Файлы» или iCloud.`, 'me.never': 'Резервной копии ещё нет. Ваши данные живут только на этом устройстве.', 'me.do': 'Сделать копию', 'me.demo': 'Ваши данные хранятся только на этом устройстве и никуда не отправляются. Регулярно делайте резервную копию.',
  tag: 'Для автономо · Испания', local: 'Данные — только в этом браузере',
  demo: 'Концепт-проект для портфолио: автономо, клиенты и суммы вымышлены. Данные хранятся только в этом браузере. Это не сертифицированная программа VeriFactu и не замена гестору.',
  'n.dash': 'Панель', 'n.inv': 'Счета', 'n.quo': 'Сметы', 'n.cli': 'Клиенты', 'n.srv': 'Услуги', 'n.exp': 'Расходы', 'n.set': 'Настройки', 'n.more': 'Ещё',
  'd.title': 'Здравствуйте, ', 'd.sub': 'Итоги квартала', 'd.billed': 'Выставлено (без IVA)', 'd.paid': 'Оплачено', 'd.pending': 'Ждёт оплаты', 'd.overdue': 'Просрочено',
  'd.inv': n => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'счёт' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'счёта' : 'счетов'}`, 'd.chart': 'Выставлено за 12 месяцев', 'd.lpaid': 'Оплачено', 'd.lpend': 'Ждёт оплаты',
  'd.tax': 'Налоги за квартал (оценка)', 'd.ivaRep': 'IVA с продаж', 'd.ivaSop': 'IVA с расходов', 'd.m303': 'Форма 303 · к уплате', 'd.m303b': 'Форма 303 · к зачёту',
  'd.rend': 'Доход с начала года', 'd.ret': 'Удержано клиентами (год)', 'd.m130': 'Форма 130 · платёж за квартал',
  'd.taxNote': 'Ориентировочный расчёт (общий режим, прямая оценка). Перед подачей сверьте с гестором.',
  'd.owe': 'Просроченные счета', 'd.oweNone': 'Просроченных счетов нет. 👌', 'd.days': n => `просрочен на ${n} дн.`,
  'd.remind': 'Напомнить в WhatsApp', 'd.markPaid': 'Отметить оплату',
  'wa.remind': (n, num, tot, due) => `Hola ${n}, te escribo para recordarte que la factura ${num} de ${tot} venció el ${due}. ¿Podrías revisarlo, por favor? ¡Gracias!`,
  'l.inv': 'Счета', 'l.quo': 'Сметы', 'l.new': 'Новый счёт', 'l.newq': 'Новая смета', 'l.search': 'Клиент или номер…', 'l.all': 'Все',
  'l.num': 'Номер', 'l.cli': 'Клиент', 'l.date': 'Дата', 'l.due': 'Срок', 'l.total': 'Итого', 'l.status': 'Статус', 'l.empty': 'Пока пусто.',
  's.draft': 'Черновик', 's.issued': 'Выставлен', 's.paid': 'Оплачен', 's.overdue': 'Просрочен', 's.sent': 'Отправлена', 's.accepted': 'Принята', 's.rejected': 'Отклонена', 's.rect': 'Исправительный',
  'e.title': 'Черновик счёта', 'e.titleq': 'Смета', 'e.titler': 'Исправительный счёт', 'e.client': 'Клиент', 'e.newcli': '+ Новый клиент', 'e.date': 'Дата выставления', 'e.due': 'Оплатить до',
  'e.lines': 'Позиции', 'e.desc': 'Услуга / товар', 'e.qty': 'Кол-во', 'e.price': 'Цена €', 'e.disc': 'Скидка %', 'e.iva': 'IVA', 'e.add': '+ Добавить строку', 'e.irpf': 'Удержание IRPF',
  'e.irpfHint': 'Только если клиент — фирма или автономо.', 'e.pay': 'Способ оплаты', 'e.notes': 'Примечание (видно в документе)', 'e.reason': 'Причина исправления',
  'e.save': 'Сохранить', 'e.saved': 'Сохранено', 'e.preview': 'Лист A4 · меняется прямо во время ввода', 'e.ref': 'Исправляет счёт',
  'p.transfer': 'Перевод', 'p.bizum': 'Bizum', 'p.cash': 'Наличные', 'p.card': 'Карта',
  'v.edit': 'Изменить', 'v.issue': 'Выставить счёт', 'v.pdf': 'PDF / печать', 'v.mail': 'Отправить на e-mail', 'v.wa': 'WhatsApp', 'v.paid': 'Отметить оплату', 'v.unpaid': 'Снять «оплачен»',
  'v.rect': 'Исправительный счёт', 'v.dup': 'Копия', 'v.del': 'Удалить черновик', 'v.toInv': 'Сделать счёт', 'v.acc': 'Принята', 'v.rej': 'Отклонена', 'v.sent': 'Отправлена', 'v.delq': 'Удалить',
  'v.locked': 'Счёт выставлен: менять его уже нельзя. Чтобы исправить — сделайте исправительный счёт (так требует испанский закон).',
  'v.issuedOk': n => `Счёт ${n} выставлен`, 'v.paidOk': 'Отмечено: оплачено', 'v.conv': 'Из сметы создан черновик счёта',
  'x.nif': 'Проверьте NIF/CIF клиента: не сходится контрольная буква или цифра.', 'x.mynif': 'Проверьте свой NIF в настройках.', 'x.lines': 'Добавьте хотя бы одну позицию с суммой.',
  'x.order': last => `Дата не может быть раньше последнего выставленного счёта серии (${last}). Номера идут строго по порядку.`, 'x.client': 'Выберите клиента.',
  'c.title': 'Клиенты', 'c.new': 'Новый клиент', 'c.edit': 'Клиент', 'c.name': 'Имя или название фирмы', 'c.nif': 'NIF / NIE / CIF', 'c.type': 'Тип',
  'c.company': 'Фирма', 'c.freelance': 'Автономо', 'c.person': 'Частное лицо', 'c.addr': 'Адрес', 'c.city': 'Индекс и город', 'c.email': 'E-mail', 'c.phone': 'Телефон',
  'c.nifOk': 'NIF/CIF верный ✓', 'c.nifBad': 'Не сходится контрольная буква или цифра', 'c.used': 'Есть документы — удалить нельзя.', 'c.docs': n => `${n} док.`, 'c.billed': 'Выставлено',
  'i.title': 'Услуги и товары', 'i.new': 'Новая услуга', 'i.desc': 'Название', 'i.price': 'Цена без IVA', 'i.unit': 'Единица',
  'g.title': 'Расходы', 'g.new': 'Новый расход', 'g.vendor': 'Поставщик', 'g.concept': 'За что', 'g.base': 'Сумма без IVA', 'g.date': 'Дата', 'g.iva': 'IVA', 'g.total': 'Итого', 'g.q': 'Квартал',
  'a.title': 'Настройки', 'a.me': 'Ваши данные (печатаются в счетах)', 'a.name': 'Имя и фамилия', 'a.trade': 'Деятельность', 'a.nif': 'NIF', 'a.addr': 'Адрес', 'a.city': 'Индекс и город',
  'a.email': 'E-mail', 'a.phone': 'Телефон', 'a.iban': 'IBAN для переводов', 'a.irpf': 'Удержание IRPF по умолчанию', 'a.irpf15': '15 % (обычно)', 'a.irpf7': '7 % (первые 3 года)', 'a.irpf0': '0 % (не применяется)',
  'a.terms': 'Срок оплаты (дней)', 'a.color': 'Цвет счетов', 'a.logo': 'Логотип', 'a.logoDel': 'Убрать логотип', 'a.data': 'Данные', 'a.csv': 'Таблица для гестора (CSV)', 'a.json': 'Резервная копия',
  'a.import': 'Восстановить копию', 'a.reset': 'Вернуть пример', 'a.wipe': 'Начать с нуля', 'a.sure': 'Точно? Данные в этом браузере будут стёрты.', 'a.done': 'Готово', 'a.bad': 'Это не резервная копия',
  'a.more': 'Другие разделы', 'cancel': 'Отмена', 'save': 'Сохранить', 'del': 'Удалить', 'ok': 'Хорошо', 'wa.send': (n, num, tot) => `Hola ${n}, te envío la ${num} por un total de ${tot}. Te la adjunto en PDF. ¡Gracias!`
},
uk: {
  'me.badge': 'Мої дані', 'me.start': 'Почніть зі своїх даних: імʼя, NIF, адреса та IBAN — вони друкуються в кожному рахунку.', 'me.go': 'Заповнити мої дані', 'me.backup': d => `Остання резервна копія: ${d}. Раз на тиждень зберігайте копію у «Файли» або iCloud.`, 'me.never': 'Резервної копії ще немає. Ваші дані живуть лише на цьому пристрої.', 'me.do': 'Зробити копію', 'me.demo': 'Ваші дані зберігаються лише на цьому пристрої й нікуди не надсилаються. Регулярно робіть резервну копію.',
  tag: 'Для автономо · Іспанія', local: 'Дані — лише в цьому браузері',
  demo: 'Концепт-проєкт для портфоліо: автономо, клієнти та суми вигадані. Дані зберігаються лише в цьому браузері. Це не сертифікована програма VeriFactu і не заміна гестору.',
  'n.dash': 'Панель', 'n.inv': 'Рахунки', 'n.quo': 'Кошториси', 'n.cli': 'Клієнти', 'n.srv': 'Послуги', 'n.exp': 'Витрати', 'n.set': 'Налаштування', 'n.more': 'Ще',
  'd.title': 'Вітаємо, ', 'd.sub': 'Підсумки кварталу', 'd.billed': 'Виставлено (без IVA)', 'd.paid': 'Сплачено', 'd.pending': 'Чекає оплати', 'd.overdue': 'Прострочено',
  'd.inv': n => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'рахунок' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'рахунки' : 'рахунків'}`, 'd.chart': 'Виставлено за 12 місяців', 'd.lpaid': 'Сплачено', 'd.lpend': 'Чекає оплати',
  'd.tax': 'Податки за квартал (оцінка)', 'd.ivaRep': 'IVA з продажів', 'd.ivaSop': 'IVA з витрат', 'd.m303': 'Форма 303 · до сплати', 'd.m303b': 'Форма 303 · до заліку',
  'd.rend': 'Дохід з початку року', 'd.ret': 'Утримано клієнтами (рік)', 'd.m130': 'Форма 130 · платіж за квартал',
  'd.taxNote': 'Орієнтовний розрахунок (загальний режим, пряма оцінка). Перед поданням звірте з гестором.',
  'd.owe': 'Прострочені рахунки', 'd.oweNone': 'Прострочених рахунків немає. 👌', 'd.days': n => `прострочено на ${n} дн.`,
  'd.remind': 'Нагадати у WhatsApp', 'd.markPaid': 'Позначити оплату',
  'wa.remind': (n, num, tot, due) => `Hola ${n}, te escribo para recordarte que la factura ${num} de ${tot} venció el ${due}. ¿Podrías revisarlo, por favor? ¡Gracias!`,
  'l.inv': 'Рахунки', 'l.quo': 'Кошториси', 'l.new': 'Новий рахунок', 'l.newq': 'Новий кошторис', 'l.search': 'Клієнт або номер…', 'l.all': 'Усі',
  'l.num': 'Номер', 'l.cli': 'Клієнт', 'l.date': 'Дата', 'l.due': 'Термін', 'l.total': 'Разом', 'l.status': 'Статус', 'l.empty': 'Поки порожньо.',
  's.draft': 'Чернетка', 's.issued': 'Виставлено', 's.paid': 'Сплачено', 's.overdue': 'Прострочено', 's.sent': 'Надіслано', 's.accepted': 'Прийнято', 's.rejected': 'Відхилено', 's.rect': 'Виправний',
  'e.title': 'Чернетка рахунку', 'e.titleq': 'Кошторис', 'e.titler': 'Виправний рахунок', 'e.client': 'Клієнт', 'e.newcli': '+ Новий клієнт', 'e.date': 'Дата виставлення', 'e.due': 'Сплатити до',
  'e.lines': 'Позиції', 'e.desc': 'Послуга / товар', 'e.qty': 'К-сть', 'e.price': 'Ціна €', 'e.disc': 'Знижка %', 'e.iva': 'IVA', 'e.add': '+ Додати рядок', 'e.irpf': 'Утримання IRPF',
  'e.irpfHint': 'Лише якщо клієнт — фірма або автономо.', 'e.pay': 'Спосіб оплати', 'e.notes': 'Примітка (видно в документі)', 'e.reason': 'Причина виправлення',
  'e.save': 'Зберегти', 'e.saved': 'Збережено', 'e.preview': 'Аркуш A4 · змінюється під час введення', 'e.ref': 'Виправляє рахунок',
  'p.transfer': 'Переказ', 'p.bizum': 'Bizum', 'p.cash': 'Готівка', 'p.card': 'Картка',
  'v.edit': 'Змінити', 'v.issue': 'Виставити рахунок', 'v.pdf': 'PDF / друк', 'v.mail': 'Надіслати на e-mail', 'v.wa': 'WhatsApp', 'v.paid': 'Позначити оплату', 'v.unpaid': 'Зняти «сплачено»',
  'v.rect': 'Виправний рахунок', 'v.dup': 'Копія', 'v.del': 'Видалити чернетку', 'v.toInv': 'Зробити рахунок', 'v.acc': 'Прийнято', 'v.rej': 'Відхилено', 'v.sent': 'Надіслано', 'v.delq': 'Видалити',
  'v.locked': 'Рахунок виставлено: змінювати його вже не можна. Щоб виправити — зробіть виправний рахунок (так вимагає іспанське законодавство).',
  'v.issuedOk': n => `Рахунок ${n} виставлено`, 'v.paidOk': 'Позначено: сплачено', 'v.conv': 'З кошторису створено чернетку рахунку',
  'x.nif': 'Перевірте NIF/CIF клієнта: не збігається контрольна літера або цифра.', 'x.mynif': 'Перевірте свій NIF у налаштуваннях.', 'x.lines': 'Додайте хоча б одну позицію із сумою.',
  'x.order': last => `Дата не може бути ранішою за останній виставлений рахунок серії (${last}). Номери йдуть суворо по порядку.`, 'x.client': 'Оберіть клієнта.',
  'c.title': 'Клієнти', 'c.new': 'Новий клієнт', 'c.edit': 'Клієнт', 'c.name': 'Імʼя або назва фірми', 'c.nif': 'NIF / NIE / CIF', 'c.type': 'Тип',
  'c.company': 'Фірма', 'c.freelance': 'Автономо', 'c.person': 'Приватна особа', 'c.addr': 'Адреса', 'c.city': 'Індекс і місто', 'c.email': 'E-mail', 'c.phone': 'Телефон',
  'c.nifOk': 'NIF/CIF вірний ✓', 'c.nifBad': 'Не збігається контрольна літера або цифра', 'c.used': 'Є документи — видалити не можна.', 'c.docs': n => `${n} док.`, 'c.billed': 'Виставлено',
  'i.title': 'Послуги й товари', 'i.new': 'Нова послуга', 'i.desc': 'Назва', 'i.price': 'Ціна без IVA', 'i.unit': 'Одиниця',
  'g.title': 'Витрати', 'g.new': 'Нова витрата', 'g.vendor': 'Постачальник', 'g.concept': 'За що', 'g.base': 'Сума без IVA', 'g.date': 'Дата', 'g.iva': 'IVA', 'g.total': 'Разом', 'g.q': 'Квартал',
  'a.title': 'Налаштування', 'a.me': 'Ваші дані (друкуються в рахунках)', 'a.name': 'Імʼя та прізвище', 'a.trade': 'Діяльність', 'a.nif': 'NIF', 'a.addr': 'Адреса', 'a.city': 'Індекс і місто',
  'a.email': 'E-mail', 'a.phone': 'Телефон', 'a.iban': 'IBAN для переказів', 'a.irpf': 'Утримання IRPF за замовчуванням', 'a.irpf15': '15 % (зазвичай)', 'a.irpf7': '7 % (перші 3 роки)', 'a.irpf0': '0 % (не застосовується)',
  'a.terms': 'Строк оплати (днів)', 'a.color': 'Колір рахунків', 'a.logo': 'Логотип', 'a.logoDel': 'Прибрати логотип', 'a.data': 'Дані', 'a.csv': 'Таблиця для гестора (CSV)', 'a.json': 'Резервна копія',
  'a.import': 'Відновити копію', 'a.reset': 'Повернути приклад', 'a.wipe': 'Почати з нуля', 'a.sure': 'Точно? Дані в цьому браузері буде стерто.', 'a.done': 'Готово', 'a.bad': 'Це не резервна копія',
  'a.more': 'Інші розділи', 'cancel': 'Скасувати', 'save': 'Зберегти', 'del': 'Видалити', 'ok': 'Добре', 'wa.send': (n, num, tot) => `Hola ${n}, te envío la ${num} por un total de ${tot}. Te la adjunto en PDF. ¡Gracias!`
}
};
const nav0 = (navigator.language || '').slice(0, 2);
let lang = store.get('factura.lang', ['uk', 'ru', 'es', 'en'].includes(nav0) ? nav0 : 'es');
const t = (k, ...a) => { const v = (T[lang] || T.es)[k]; return typeof v === 'function' ? v(...a) : v == null ? k : v; };
const LOC = { es: 'es-ES', en: 'en-GB', ru: 'ru-RU', uk: 'uk-UA' };

/* ===================== Деньги и даты ===================== */
const r2 = n => Math.round((n + Number.EPSILON) * 100) / 100;
const eur = n => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(n || 0);
const eurUI = n => lang === 'uk' ? new Intl.NumberFormat('uk-UA', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n || 0) + '\u00a0€' : new Intl.NumberFormat(LOC[lang], { style: 'currency', currency: 'EUR' }).format(n || 0);   // uk: Intl может дать «EUR» — пишем «€» вручную
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => iso(new Date());
const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return iso(d); };
const fdate = s => s ? pd(s).toLocaleDateString(LOC[lang], { day: 'numeric', month: 'short', year: 'numeric' }).replace(/\s?р\.$/, '') : '—';
const fdateES = s => s ? pd(s).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—';
const QT = n => lang === 'uk' ? n + '\u00a0кв.' : n + 'T';   // «4T» = trimestre; в uk — «4 кв.»
const qOf = s => Math.floor((pd(s).getMonth()) / 3) + 1;
const daysBetween = (a, b) => Math.round((pd(b) - pd(a)) / 864e5);

/* ===================== Проверка NIF / NIE / CIF ===================== */
function nifCheck(raw) {
  const s = String(raw || '').toUpperCase().replace(/[\s-.]/g, '');
  const L = 'TRWAGMYFPDXBNJZSQVHLCKE';
  if (/^\d{8}[A-Z]$/.test(s)) return L[+s.slice(0, 8) % 23] === s[8];
  if (/^[XYZ]\d{7}[A-Z]$/.test(s)) return L[+(('XYZ'.indexOf(s[0])) + s.slice(1, 8)) % 23] === s[8];
  if (/^[ABCDEFGHJNPQRSUVW]\d{7}[0-9A-J]$/.test(s)) {
    const d = s.slice(1, 8);
    let a = 0, b = 0;
    for (let i = 0; i < 7; i++) { const x = +d[i]; if (i % 2) a += x; else { const y = x * 2; b += Math.floor(y / 10) + y % 10; } }
    const c = (10 - (a + b) % 10) % 10, ctrl = s[8];
    if ('PQRSNW'.includes(s[0])) return ctrl === 'JABCDEFGHI'[c];
    if ('ABEH'.includes(s[0])) return ctrl === String(c);
    return ctrl === String(c) || ctrl === 'JABCDEFGHI'[c];
  }
  return false;
}
const normNif = s => String(s || '').toUpperCase().replace(/[\s-.]/g, '');

/* ===================== Состояние ===================== */
let S = store.get(KEY, null);
const EMPTY = () => { const d = window.DEMO(new Date()); return { v: 1, profile: { ...d.profile, name: '', trade: '', nif: '', address: '', city: '', email: '', phone: '', iban: '', logo: '' }, clients: [], items: [], docs: [], expenses: [], seq: {} }; };
if (!S || S.v !== 1) { S = ME ? EMPTY() : window.DEMO(new Date()); store.set(KEY, S); }
const save = () => { if (!store.set(KEY, S)) toast('⚠ localStorage'); };
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const client = id => S.clients.find(c => c.id === id);
const docById = id => S.docs.find(d => d.id === id);

/* Расчёт документа: база по каждой ставке IVA, IRPF, итог */
function calc(doc) {
  const groups = {};
  let base = 0;
  const lines = (doc.lines || []).map(l => {
    const net = r2((+l.q || 0) * (+l.p || 0) * (1 - (+l.disc || 0) / 100));
    base += net;
    groups[l.iva] = (groups[l.iva] || 0) + net;
    return { ...l, net };
  });
  base = r2(base);
  const ivas = Object.keys(groups).map(Number).sort((a, b) => b - a).map(rate => ({ rate, base: r2(groups[rate]), cuota: r2(groups[rate] * rate / 100) }));
  const iva = r2(ivas.reduce((a, g) => a + g.cuota, 0));
  const irpfRate = irpfOf(doc);
  const irpf = r2(base * irpfRate / 100);
  return { lines, base, ivas, iva, irpfRate, irpf, total: r2(base + iva - irpf) };
}
function irpfOf(doc) {
  if (doc.irpf != null) return +doc.irpf;
  const c = doc.snap ? doc.snap.client : client(doc.client);
  return c && c.type !== 'person' ? +S.profile.irpf : 0;
}
function statusOf(doc) {
  if (doc.kind === 'P') return doc.status === 'draft' ? 'draft' : doc.status;
  if (doc.status === 'draft') return 'draft';
  if (doc.status === 'paid') return 'paid';
  return doc.due && doc.due < today() ? 'overdue' : 'issued';
}
const isInvoice = d => d.kind === 'F' || d.kind === 'R';
const issued = () => S.docs.filter(d => isInvoice(d) && d.status !== 'draft');
const chip = d => { const s = statusOf(d); return `<span class="chip st-${s}">${t('s.' + s)}</span>${d.kind === 'R' ? ` <span class="chip st-rect">${t('s.rect')}</span>` : ''}`; };

/* ===================== Иконки ===================== */
const IC = {
  dash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>',
  inv: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 2h9l4 4v16H6z"/><path d="M9 11h7M9 15h7M9 7h4"/></svg>',
  quo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 4h16v12H8l-4 4z"/><path d="M8 9h8M8 12h5"/></svg>',
  cli: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.8c1.7.8 2.7 2.5 3 5.2"/></svg>',
  srv: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
  exp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/></svg>',
  set: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 5v14M5 12h14"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 18l-6-6 6-6"/></svg>'
};

/* ===================== Навигация ===================== */
function renderNav() {
  const overdue = issued().filter(d => statusOf(d) === 'overdue').length || '';
  const r = route()[0];
  const cur = k => (r === k || (k === 'f' && ['doc', 'edit', 'new'].includes(r) && !curIsQuote()) || (k === 'p' && curIsQuote())) ? ' aria-current="page"' : '';
  const items = [['', 'dash', 'n.dash'], ['f', 'inv', 'n.inv', overdue], ['p', 'quo', 'n.quo'], ['c', 'cli', 'n.cli'], ['s', 'srv', 'n.srv'], ['g', 'exp', 'n.exp'], ['a', 'set', 'n.set']];
  $('#nav').innerHTML = items.map(([k, ic, lbl, cnt]) => `<a href="#/${k}"${cur(k)}>${IC[ic]}<span>${t(lbl)}</span>${k === 'f' ? `<i class="cnt">${cnt || ''}</i>` : ''}</a>`).join('');
  const more = ['s', 'g', 'a'].includes(r) ? ' aria-current="page"' : '';
  $('#bar').innerHTML = [['', 'dash', 'n.dash'], ['f', 'inv', 'n.inv'], ['p', 'quo', 'n.quo'], ['c', 'cli', 'n.cli']].map(([k, ic, lbl]) => `<a href="#/${k}"${cur(k)}>${IC[ic]}<span>${t(lbl)}</span>${k === 'f' ? `<i class="cnt">${overdue}</i>` : ''}</a>`).join('') +
    `<a href="#/a"${more}>${IC.more}<span>${t('n.more')}</span></a>`;
}
const route = () => (location.hash.replace(/^#\/?/, '') || '').split('/');
function curIsQuote() { const [r, id] = route(); if (r === 'new') return id === 'P'; if (r === 'doc' || r === 'edit') { const d = docById(id); return d && d.kind === 'P'; } return false; }
function go(h) { if (location.hash === h) render(); else location.hash = h; }

/* ===================== Лист A4 (одинаковый на экране и в PDF) ===================== */
function sheet(doc) {
  const p = doc.snap ? doc.snap.profile : S.profile, c = (doc.snap ? doc.snap.client : client(doc.client)) || {}, k = calc(doc);
  const title = doc.kind === 'P' ? 'PRESUPUESTO' : doc.kind === 'R' ? 'FACTURA RECTIFICATIVA' : 'FACTURA';
  const num = doc.number || 'Borrador';
  const ref = doc.kind === 'R' && doc.refNumber ? `<div class="rect">Rectifica la factura ${esc(doc.refNumber)}</div>` : '';
  const payTxt = { transfer: `Transferencia bancaria · IBAN ${esc(p.iban)}`, bizum: `Bizum · ${esc(p.phone)}`, cash: 'Efectivo', card: 'Tarjeta' }[doc.pay || 'transfer'];
  return `<div class="sheet" style="--doc:${esc(p.color || '#B4532A')}">
    ${doc.status === 'draft' ? '<div class="draft">BORRADOR</div>' : ''}
    ${isInvoice(doc) && doc.status === 'paid' ? '<div class="stamp">PAGADA</div>' : ''}
    <div class="top">
      <div class="em">${p.logo ? `<img src="${p.logo}" alt="">` : ''}<b>${esc(p.name)}</b>${esc(p.trade)}<br>NIF ${esc(p.nif)}<br>${esc(p.address)}<br>${esc(p.city)}<br>${esc(p.email)} · ${esc(p.phone)}</div>
      <div class="ti"><h3>${title}</h3><div class="n">${esc(num)}</div>${ref}</div>
    </div>
    <div class="meta"><div><h4>Cliente</h4><b>${esc(c.name || '—')}</b><br>${c.nif ? 'NIF/CIF ' + esc(c.nif) + '<br>' : ''}${esc(c.address || '')}<br>${esc(c.city || '')}</div><div></div></div>
    <div class="dates"><div><small>Fecha de expedición</small>${fdateES(doc.date)}</div><div><small>${doc.kind === 'P' ? 'Válido hasta' : 'Vencimiento'}</small>${fdateES(doc.due)}</div>${doc.kind === 'R' && doc.reason ? `<div><small>Motivo</small>${esc(doc.reason)}</div>` : ''}</div>
    <table><thead><tr><th>Concepto</th><th class="r">Cant.</th><th class="r">Precio</th><th class="r">IVA</th><th class="r">Importe</th></tr></thead><tbody>
      ${k.lines.map(l => `<tr><td>${esc(l.d)}${+l.disc ? `<br><small style="color:#888">Dto. ${+l.disc} %</small>` : ''}</td><td class="r mono">${+l.q}</td><td class="r mono">${eur(+l.p)}</td><td class="r mono">${+l.iva} %</td><td class="r mono">${eur(l.net)}</td></tr>`).join('') || '<tr><td colspan="5" style="color:#aaa">—</td></tr>'}
    </tbody></table>
    <div class="tots">
      <div><span>Base imponible</span><span class="mono">${eur(k.base)}</span></div>
      ${k.ivas.map(g => `<div><span>${g.rate ? `IVA ${g.rate} %` : 'IVA 0 % (exento)'}${k.ivas.length > 1 ? ` s/ ${eur(g.base)}` : ''}</span><span class="mono">${eur(g.cuota)}</span></div>`).join('')}
      ${k.irpf ? `<div><span>Retención IRPF ${k.irpfRate} %</span><span class="mono">−${eur(k.irpf)}</span></div>` : ''}
      <div class="big"><span>Total</span><span class="mono">${eur(k.total)}</span></div>
    </div>
    <div class="foot">${doc.notes ? `<div>${esc(doc.notes)}</div>` : ''}${doc.kind === 'P' ? '<div>Presupuesto sin valor de factura.</div>' : `<div>Forma de pago: ${payTxt}</div>`}${k.ivas.some(g => !g.rate) ? '<div>Operación exenta de IVA (indique el artículo de la Ley 37/1992 aplicable).</div>' : ''}</div>
  </div>`;
}

/* ===================== Страницы ===================== */
const V = () => $('#view');
function head(title, sub, acts = '') { return `<div class="head"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div><div class="acts">${acts}</div></div>`; }

/* --- Панель --- */
let qSel = null;
function pageDash() {
  const now = today(), y = +now.slice(0, 4), cq = qOf(now);
  const q = qSel || cq;
  const inQ = d => +d.date.slice(0, 4) === y && qOf(d.date) === q;
  const inv = issued();
  const qInv = inv.filter(inQ);
  const sum = (arr, f) => r2(arr.reduce((a, d) => a + f(d), 0));
  const billed = sum(qInv, d => calc(d).base);
  const paidQ = sum(qInv.filter(d => d.status === 'paid'), d => calc(d).total);
  const pending = inv.filter(d => d.status !== 'paid');
  const overdue = pending.filter(d => statusOf(d) === 'overdue');
  // график 12 месяцев
  const months = [...Array(12)].map((_, i) => { const d = pd(now); d.setDate(1); d.setMonth(d.getMonth() - 11 + i); return d; });
  const per = months.map(m => { const key = iso(m).slice(0, 7); const ds = inv.filter(d => d.date.slice(0, 7) === key); return { m, paid: sum(ds.filter(d => d.status === 'paid'), d => calc(d).base), pend: sum(ds.filter(d => d.status !== 'paid'), d => calc(d).base) }; });
  const max = Math.max(1, ...per.map(p => p.paid + p.pend));
  // налоги: 303 за квартал, 130 — накопительно с начала года
  const ivaRep = sum(qInv, d => calc(d).iva);
  const exQ = S.expenses.filter(e => +e.date.slice(0, 4) === y && qOf(e.date) === q);
  const ivaSop = r2(exQ.reduce((a, e) => a + e.base * e.iva / 100, 0));
  const m303 = r2(ivaRep - ivaSop);
  const ytd = qq => { const ds = inv.filter(d => +d.date.slice(0, 4) === y && qOf(d.date) <= qq), es = S.expenses.filter(e => +e.date.slice(0, 4) === y && qOf(e.date) <= qq);
    const rend = r2(sum(ds, d => calc(d).base) - es.reduce((a, e) => a + e.base, 0)), ret = sum(ds, d => calc(d).irpf);
    return { rend, ret, acc: Math.max(0, r2(rend * .2 - ret)) }; };
  const cur = ytd(q), prev = q > 1 ? ytd(q - 1) : { acc: 0 };
  const m130 = Math.max(0, r2(cur.acc - prev.acc));
  const qs = [1, 2, 3, 4].map(n => `<button type="button" data-q="${n}" aria-pressed="${n === q}"${n > cq ? ' disabled style="opacity:.35"' : ''}>${QT(n)}</button>`).join('');
  const meBox = !ME ? '' : !S.profile.name || !nifCheck(S.profile.nif) ? `<div class="lock" style="margin-bottom:16px;background:var(--acc-soft);color:var(--acc-2);align-items:center"><span>${t('me.start')}</span><a class="btn acc sm" href="#/a" style="margin-left:auto">${t('me.go')}</a></div>`
    : S.docs.length && (!S.backupAt || daysBetween(S.backupAt, now) > 7) ? `<div class="lock" style="margin-bottom:16px;background:var(--warn-soft);color:var(--warn);align-items:center"><span>${S.backupAt ? t('me.backup', fdate(S.backupAt)) : t('me.never')}</span><button class="btn sm" type="button" id="bk" style="margin-left:auto">${t('me.do')}</button></div>` : '';
  V().innerHTML = meBox + head(esc(t('d.title') + (S.profile.name.split(' ')[0] || '')), `${t('d.sub')} · ${QT(q)} ${y}`, `<a class="btn acc" href="#/new/F">${IC.plus}${t('l.new')}</a>`) +
  `<div class="kpis">
    <div class="card kpi"><small>${t('d.billed')}</small><b class="num">${eurUI(billed)}</b><span>${t('d.inv', qInv.length)}</span></div>
    <div class="card kpi"><small>${t('d.paid')}</small><b class="num" style="color:var(--ok)">${eurUI(paidQ)}</b><span>${QT(q)} ${y}</span></div>
    <div class="card kpi"><small>${t('d.pending')}</small><b class="num">${eurUI(sum(pending, d => calc(d).total))}</b><span>${t('d.inv', pending.length)}</span></div>
    <div class="card kpi${overdue.length ? ' hot' : ''}"><small>${t('d.overdue')}</small><b class="num">${eurUI(sum(overdue, d => calc(d).total))}</b><span>${t('d.inv', overdue.length)}</span></div>
  </div>
  <div class="dash">
    <div class="card pad"><h2>${t('d.chart')}</h2>
      <div class="chart">${per.map((p, i) => `<div class="col"><em class="num">${p.paid + p.pend ? Math.round((p.paid + p.pend) / 100) / 10 + 'k' : ''}</em><div class="bars" style="height:${((p.paid + p.pend) / max * 100).toFixed(1)}%;animation-delay:${i * 40}ms"><i style="flex:${p.paid}"></i><i class="p" style="flex:${p.pend}"></i></div><span>${p.m.toLocaleDateString(LOC[lang], { month: 'short' }).replace('.', '')}</span></div>`).join('')}</div>
      <div class="legend"><span><i style="background:var(--acc)"></i>${t('d.lpaid')}</span><span><i style="background:#E3B59C"></i>${t('d.lpend')}</span></div>
    </div>
    <div class="card pad"><h2>${t('d.tax')}<span class="qsel" id="qsel">${qs}</span></h2>
      <div class="tax">
        <div class="row"><span>${t('d.ivaRep')}</span><b>${eurUI(ivaRep)}</b></div>
        <div class="row"><span>${t('d.ivaSop')}</span><b>−${eurUI(ivaSop)}</b></div>
        <div class="row tot"><span>${m303 >= 0 ? t('d.m303') : t('d.m303b')}</span><b>${eurUI(Math.abs(m303))}</b></div>
        <div class="row" style="margin-top:8px"><span>${t('d.rend')}</span><b>${eurUI(cur.rend)}</b></div>
        <div class="row"><span>${t('d.ret')}</span><b>−${eurUI(cur.ret)}</b></div>
        <div class="row tot"><span>${t('d.m130')}</span><b>${eurUI(m130)}</b></div>
      </div><p class="note">${t('d.taxNote')}</p>
    </div>
  </div>
  <div class="card pad" style="margin-top:16px"><h2>${t('d.owe')}<small>${overdue.length ? eurUI(sum(overdue, d => calc(d).total)) : ''}</small></h2>
    ${overdue.length ? `<div class="owe">${overdue.map(d => { const c = client(d.client) || {}, k = calc(d); return `<div class="it"><div><b>${esc(c.name)}</b><br><small>${esc(d.number)} · ${t('d.days', daysBetween(d.due, now))}</small></div><span class="num">${eurUI(k.total)}</span>
      <div class="acts"><a class="btn wa sm" target="_blank" rel="noopener" href="${waHref(c.phone, t('wa.remind', c.name.split(' ')[0], d.number, eur(k.total), fdateES(d.due)))}">${t('d.remind')}</a><button class="btn ghost sm" type="button" data-paid="${d.id}">${t('d.markPaid')}</button><a class="btn ghost sm" href="#/doc/${d.id}">${esc(d.number)}</a></div></div>`; }).join('')}</div>` : `<p class="empty">${t('d.oweNone')}</p>`}
  </div>`;
  if ($('#bk')) $('#bk').addEventListener('click', backup);
  $('#qsel').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b) { qSel = +b.dataset.q; pageDash(); } });
  V().addEventListener('click', onPaidBtn);
}
function onPaidBtn(e) { const b = e.target.closest('[data-paid]'); if (!b) return; const d = docById(b.dataset.paid); d.status = 'paid'; d.paidAt = today(); save(); toast(t('v.paidOk')); render(); }
const waHref = (phone, text) => `https://wa.me/${String(phone || '').replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;

/* --- Списки счетов и смет --- */
const LF = { F: { st: 'all', q: '' }, P: { st: 'all', q: '' } };          // фильтр у счетов и смет свой
let lf = LF.F;
function pageList(kind) {
  const isP = kind === 'P';
  lf = LF[kind];
  const sts = isP ? ['all', 'draft', 'sent', 'accepted', 'rejected'] : ['all', 'draft', 'issued', 'overdue', 'paid'];
  if (!sts.includes(lf.st)) lf.st = 'all';
  const rows = S.docs.filter(d => isP ? d.kind === 'P' : isInvoice(d))
    .filter(d => lf.st === 'all' || statusOf(d) === lf.st)
    .filter(d => { if (!lf.q) return true; const c = client(d.client) || {}; return (c.name + ' ' + (d.number || '')).toLowerCase().includes(lf.q.toLowerCase()); })
    .sort((a, b) => (b.date + (b.number || 'zz')).localeCompare(a.date + (a.number || 'zz')));
  V().innerHTML = head(t(isP ? 'l.quo' : 'l.inv'), '', `<a class="btn acc" href="#/new/${kind}">${IC.plus}${t(isP ? 'l.newq' : 'l.new')}</a>`) +
    `<div class="toolbar"><div class="seg" id="seg">${sts.map(s => `<button type="button" data-st="${s}" aria-pressed="${lf.st === s}">${s === 'all' ? t('l.all') : t('s.' + s)}</button>`).join('')}</div>
     <input class="in" id="q" type="search" placeholder="${t('l.search')}" value="${esc(lf.q)}"></div>
    <div class="card">${rows.length ? `<table class="tbl list"><thead><tr><th>${t('l.num')}</th><th>${t('l.cli')}</th><th>${t('l.date')}</th><th>${t('l.due')}</th><th>${t('l.status')}</th><th class="r">${t('l.total')}</th></tr></thead><tbody>
      ${rows.map(d => { const c = client(d.client) || {}; return `<tr data-go="${d.id}"><td><b class="num">${esc(d.number || t('s.draft'))}</b><small class="mob">${fdate(d.date)}</small></td><td class="hide-m">${esc(c.name)}</td><td class="hide-m">${fdate(d.date)}</td><td class="hide-m">${fdate(d.due)}</td><td class="hide-m">${chip(d)}</td>
        <td class="r"><b class="num">${eurUI(calc(d).total)}</b><small class="mob">${chip(d)}</small></td>
        <td class="mob" style="grid-column:1/-1;color:var(--ink-2);font-size:13px">${esc(c.name)}</td></tr>`; }).join('')}</tbody></table>` : `<p class="empty">${t('l.empty')}</p>`}</div>`;
  $('#seg').addEventListener('click', e => { const b = e.target.closest('[data-st]'); if (b) { lf.st = b.dataset.st; pageList(kind); } });
  $('#q').addEventListener('input', e => { lf.q = e.target.value; const pos = e.target.selectionStart; pageList(kind); const i = $('#q'); i.focus(); i.setSelectionRange(pos, pos); });
  V().querySelector('tbody') && V().querySelector('tbody').addEventListener('click', e => { const tr = e.target.closest('[data-go]'); if (tr) go('#/doc/' + tr.dataset.go); });
}

/* --- Просмотр документа --- */
function pageDoc(id) {
  const d = docById(id); if (!d) return go('#/f');
  const c = client(d.client) || {}, k = calc(d), s = statusOf(d);
  const b = (txt, attr, cls = 'ghost') => `<button class="btn ${cls}" type="button" ${attr}>${txt}</button>`;
  let acts = '';
  if (d.kind === 'P') acts = b(t('v.edit'), 'data-a="edit"') + (s === 'draft' ? b(t('v.sent'), 'data-a="sent"') : '') + b(t('v.acc'), 'data-a="acc"') + b(t('v.rej'), 'data-a="rej"') + b(t('v.toInv'), 'data-a="conv"', 'acc') + b(t('v.dup'), 'data-a="dup"') + b(t('v.delq'), 'data-a="del"', 'danger');
  else if (s === 'draft') acts = b(t('v.edit'), 'data-a="edit"') + b(t('v.issue'), 'data-a="issue"', 'acc') + b(t('v.del'), 'data-a="del"', 'danger');
  else acts = (d.status === 'paid' ? b(t('v.unpaid'), 'data-a="unpaid"') : b(t('v.paid'), 'data-a="paid"', 'ok')) + (d.kind === 'F' ? b(t('v.rect'), 'data-a="rect"') : '') + b(t('v.dup'), 'data-a="dup"');
  const send = s === 'draft' && d.kind !== 'P' ? '' : `<button class="btn" type="button" data-a="pdf">${t('v.pdf')}</button>
    <a class="btn ghost" href="mailto:${esc(c.email)}?subject=${encodeURIComponent((d.kind === 'P' ? 'Presupuesto ' : 'Factura ') + (d.number || ''))}&body=${encodeURIComponent(t('wa.send', (c.name || '').split(' ')[0], (d.kind === 'P' ? 'presupuesto ' : 'factura ') + (d.number || ''), eur(k.total)))}">${t('v.mail')}</a>
    <a class="btn wa" target="_blank" rel="noopener" href="${waHref(c.phone, t('wa.send', (c.name || '').split(' ')[0], (d.kind === 'P' ? 'presupuesto ' : 'factura ') + (d.number || ''), eur(k.total)))}">${t('v.wa')}</a>`;
  V().innerHTML = `<a class="btn ghost sm" href="#/${d.kind === 'P' ? 'p' : 'f'}" style="margin-bottom:14px">${IC.back}${t(d.kind === 'P' ? 'l.quo' : 'l.inv')}</a>` +
    head(`<span class="num">${esc(d.number || t('s.draft'))}</span>`, `${esc(c.name || '')} · ${chip(d)}`, '') +
    `<div class="ed"><div class="form">
      ${isInvoice(d) && s !== 'draft' ? `<div class="lock">${IC.lock}<span>${t('v.locked')}</span></div>` : ''}
      <div class="card pad" style="display:grid;gap:10px">
        <div class="tax">
          <div class="row"><span>${t('l.date')}</span><b>${fdate(d.date)}</b></div>
          <div class="row"><span>${t('l.due')}</span><b>${fdate(d.due)}</b></div>
          <div class="row"><span>Base</span><b>${eurUI(k.base)}</b></div>
          <div class="row"><span>IVA</span><b>${eurUI(k.iva)}</b></div>
          ${k.irpf ? `<div class="row"><span>IRPF ${k.irpfRate} %</span><b>−${eurUI(k.irpf)}</b></div>` : ''}
          <div class="row tot"><span>${t('l.total')}</span><b>${eurUI(k.total)}</b></div>
        </div>
      </div>
      <div class="acts" id="docActs">${send}${acts}</div>
    </div>
    <div class="sheet-wrap"><div class="lbl"><span>A4</span><span>${esc(d.number || '')}</span></div>${sheet(d)}</div></div>`;
  $('#docActs').addEventListener('click', e => { const a = e.target.closest('[data-a]'); if (a) docAction(d, a.dataset.a); });
}
function nextNumber(kind, date) {
  const y = date.slice(0, 4), k = kind + y;
  return { k, n: (S.seq[k] || 0) + 1, str: `${kind}${y}/${String((S.seq[k] || 0) + 1).padStart(4, '0')}` };
}
function issue(d) {
  const c = client(d.client);
  if (!c) return toast(t('x.client'));
  if (!nifCheck(S.profile.nif)) return toast(t('x.mynif'));
  if (!nifCheck(c.nif)) return toast(t('x.nif'));
  const k = calc(d); if (!k.lines.some(l => l.net !== 0)) return toast(t('x.lines'));
  const y = d.date.slice(0, 4);
  const last = S.docs.filter(x => x.kind === d.kind && x.status !== 'draft' && x.date.slice(0, 4) === y).sort((a, b) => b.date.localeCompare(a.date))[0];
  if (last && d.date < last.date) return toast(t('x.order', `${last.number} · ${fdate(last.date)}`));
  const nn = nextNumber(d.kind, d.date);
  S.seq[nn.k] = nn.n; d.number = nn.str; d.status = 'issued'; d.irpf = irpfOf(d);
  d.snap = { client: { ...c }, profile: { ...S.profile } };        // данные на момент выставления — как в законе
  save(); toast(t('v.issuedOk', d.number)); render();
}
function docAction(d, a) {
  if (a === 'edit') return go('#/edit/' + d.id);
  if (a === 'issue') return issue(d);
  if (a === 'pdf') return printDoc(d);
  if (a === 'paid') { d.status = 'paid'; d.paidAt = today(); save(); toast(t('v.paidOk')); return render(); }
  if (a === 'unpaid') { d.status = 'issued'; delete d.paidAt; save(); return render(); }
  if (a === 'sent' || a === 'acc' || a === 'rej') { d.status = { sent: 'sent', acc: 'accepted', rej: 'rejected' }[a]; save(); return render(); }
  if (a === 'del') { S.docs = S.docs.filter(x => x !== d); save(); return go('#/' + (d.kind === 'P' ? 'p' : 'f')); }
  if (a === 'dup' || a === 'conv') {
    const kind = a === 'conv' ? 'F' : d.kind;
    const n = { id: uid(kind), kind, client: d.client, date: today(), due: addDays(today(), +S.profile.terms || 30), status: 'draft', lines: d.lines.map(l => ({ ...l })), notes: d.notes, pay: d.pay, irpf: null };
    if (kind === 'P') { const nn = nextNumber('P', n.date); S.seq[nn.k] = nn.n; n.number = nn.str; }
    if (a === 'conv') { d.status = 'accepted'; toast(t('v.conv')); }
    S.docs.push(n); save(); return go('#/edit/' + n.id);
  }
  if (a === 'rect') {
    const n = { id: uid('R'), kind: 'R', client: d.client, date: today(), due: today(), status: 'draft', ref: d.id, refNumber: d.number, reason: 'Anulación de la factura',
      lines: d.lines.map(l => ({ ...l, q: -(+l.q) })), notes: '', pay: d.pay, irpf: d.irpf };
    S.docs.push(n); save(); return go('#/edit/' + n.id);
  }
}
function printDoc(d) {
  $('#print').innerHTML = sheet(d);
  const title = document.title; document.title = (d.number || 'borrador').replace('/', '-');
  setTimeout(() => { window.print(); document.title = title; }, 60);
}

/* --- Редактор с живым листом --- */
function pageEdit(id, newKind) {
  let d;
  if (newKind) {
    d = { id: uid(newKind), kind: newKind, client: S.clients[0] && S.clients[0].id, date: today(), due: addDays(today(), +S.profile.terms || 30), status: 'draft', lines: [{ d: '', q: 1, p: 0, disc: 0, iva: +S.profile.iva || 21 }], notes: '', pay: 'transfer', irpf: null };
    if (newKind === 'P') { const nn = nextNumber('P', d.date); S.seq[nn.k] = nn.n; d.number = nn.str; }
    S.docs.push(d); save();
    history.replaceState(null, '', '#/edit/' + d.id);
  } else d = docById(id);
  if (!d) return go('#/f');
  if (isInvoice(d) && d.status !== 'draft') return go('#/doc/' + d.id);
  const title = d.kind === 'P' ? t('e.titleq') + ' ' + (d.number || '') : d.kind === 'R' ? t('e.titler') : t('e.title');
  const ivaOpts = v => [21, 10, 4, 0].map(r => `<option value="${r}"${+v === r ? ' selected' : ''}>${r} %</option>`).join('');
  const lineHTML = (l, i) => `<div class="ln" data-i="${i}">
    <label class="f dsc">${t('e.desc')}<input class="in" data-k="d" list="cat" value="${esc(l.d)}"></label>
    <label class="f">${t('e.qty')}<input class="in num" data-k="q" type="number" step="any" inputmode="decimal" value="${+l.q}"></label>
    <label class="f">${t('e.price')}<input class="in num" data-k="p" type="number" step="0.01" inputmode="decimal" value="${+l.p}"></label>
    <label class="f">${t('e.disc')}<input class="in num" data-k="disc" type="number" step="any" min="0" max="100" inputmode="decimal" value="${+l.disc || 0}"></label>
    <label class="f">${t('e.iva')}<select class="in" data-k="iva">${ivaOpts(l.iva)}</select></label>
    <button class="rm" type="button" data-rm="${i}" aria-label="×">×</button><div class="sum"></div></div>`;
  V().innerHTML = `<a class="btn ghost sm" href="#/${d.kind === 'P' ? 'p' : 'f'}" style="margin-bottom:14px">${IC.back}${t(d.kind === 'P' ? 'l.quo' : 'l.inv')}</a>` +
    head(esc(title), d.kind === 'R' && d.refNumber ? `${t('e.ref')} ${esc(d.refNumber)}` : '', `<button class="btn ghost" type="button" id="eSave">${t('e.save')}</button>${d.kind === 'P' ? '' : `<button class="btn acc" type="button" id="eIssue">${t('v.issue')}</button>`}`) +
    `<datalist id="cat">${S.items.map(it => `<option value="${esc(it.d)}">`).join('')}</datalist>
    <div class="ed"><div class="form">
      <div class="card pad" style="display:grid;gap:12px">
        <label class="f">${t('e.client')}<div style="display:flex;gap:8px"><select class="in" id="eCli">${S.clients.map(c => `<option value="${c.id}"${c.id === d.client ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}</select><button class="btn ghost" type="button" id="eNewCli" style="flex:none">${t('e.newcli')}</button></div><span class="hintx" id="eCliInfo"></span></label>
        <div class="grid2"><label class="f">${t('e.date')}<input class="in" id="eDate" type="date" value="${d.date}"></label><label class="f">${d.kind === 'P' ? t('l.due') : t('e.due')}<input class="in" id="eDue" type="date" value="${d.due}"></label></div>
        ${d.kind === 'R' ? `<label class="f">${t('e.reason')}<input class="in" id="eReason" value="${esc(d.reason || '')}"></label>` : ''}
      </div>
      <div class="card pad" style="display:grid;gap:12px"><h2>${t('e.lines')}</h2><div class="lines" id="lines">${d.lines.map(lineHTML).join('')}</div>
        <button class="btn ghost" type="button" id="eAdd" style="justify-self:start">${t('e.add')}</button></div>
      <div class="card pad" style="display:grid;gap:12px">
        <div class="grid2">
          <label class="f">${t('e.irpf')}<select class="in" id="eIrpf"><option value="">${lang === 'uk' ? 'Авто' : 'Auto'}</option>${[15, 7, 0].map(r => `<option value="${r}"${d.irpf != null && +d.irpf === r ? ' selected' : ''}>${r} %</option>`).join('')}</select><span class="hintx">${t('e.irpfHint')}</span></label>
          <label class="f">${t('e.pay')}<select class="in" id="ePay">${['transfer', 'bizum', 'cash', 'card'].map(p => `<option value="${p}"${d.pay === p ? ' selected' : ''}>${t('p.' + p)}</option>`).join('')}</select></label>
        </div>
        <label class="f">${t('e.notes')}<textarea class="in" id="eNotes" rows="2">${esc(d.notes || '')}</textarea></label>
      </div>
    </div>
    <div class="sheet-wrap"><div class="lbl"><span>${t('e.preview')}</span></div><div id="live">${sheet(d)}</div></div></div>`;

  const refresh = () => {
    $('#live').innerHTML = sheet(d);
    $$('#lines .ln').forEach((el, i) => { const l = d.lines[i]; if (l) el.querySelector('.sum').textContent = eurUI(r2((+l.q || 0) * (+l.p || 0) * (1 - (+l.disc || 0) / 100))); });
    const c = client(d.client); $('#eCliInfo').innerHTML = c ? `${esc(c.nif)} · ${t('c.' + c.type)} ${nifCheck(c.nif) ? '' : `<span class="errx">— ${t('c.nifBad')}</span>`}` : '';
    save();
  };
  const redrawLines = () => { $('#lines').innerHTML = d.lines.map(lineHTML).join(''); refresh(); };
  $('#lines').addEventListener('input', e => {
    const el = e.target.closest('[data-k]'), ln = e.target.closest('.ln'); if (!el || !ln) return;
    const l = d.lines[+ln.dataset.i], k = el.dataset.k;
    l[k] = k === 'd' ? el.value : +el.value;
    if (k === 'd') { const it = S.items.find(x => x.d === el.value); if (it) { l.p = it.p; l.iva = it.iva; ln.querySelector('[data-k=p]').value = it.p; ln.querySelector('[data-k=iva]').value = it.iva; } }
    refresh();
  });
  $('#lines').addEventListener('change', e => { if (e.target.dataset.k === 'iva') { const ln = e.target.closest('.ln'); d.lines[+ln.dataset.i].iva = +e.target.value; refresh(); } });
  $('#lines').addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (b) { d.lines.splice(+b.dataset.rm, 1); if (!d.lines.length) d.lines.push({ d: '', q: 1, p: 0, disc: 0, iva: 21 }); redrawLines(); } });
  $('#eAdd').addEventListener('click', () => { d.lines.push({ d: '', q: 1, p: 0, disc: 0, iva: +S.profile.iva || 21 }); redrawLines(); const ins = $$('#lines [data-k=d]'); ins[ins.length - 1].focus(); });
  $('#eCli').addEventListener('change', e => { d.client = e.target.value; refresh(); });
  $('#eDate').addEventListener('change', e => { d.date = e.target.value || today(); if (d.kind !== 'R') { d.due = addDays(d.date, +S.profile.terms || 30); $('#eDue').value = d.due; } refresh(); });
  $('#eDue').addEventListener('change', e => { d.due = e.target.value; refresh(); });
  $('#eIrpf').addEventListener('change', e => { d.irpf = e.target.value === '' ? null : +e.target.value; refresh(); });
  $('#ePay').addEventListener('change', e => { d.pay = e.target.value; refresh(); });
  $('#eNotes').addEventListener('input', e => { d.notes = e.target.value; refresh(); });
  if ($('#eReason')) $('#eReason').addEventListener('input', e => { d.reason = e.target.value; refresh(); });
  $('#eNewCli').addEventListener('click', () => editClient(null, c => { d.client = c.id; pageEdit(d.id); }));
  $('#eSave').addEventListener('click', () => { save(); toast(t('e.saved')); go('#/doc/' + d.id); });
  if ($('#eIssue')) $('#eIssue').addEventListener('click', () => { issue(d); if (d.status !== 'draft') go('#/doc/' + d.id); });
  refresh();
}

/* --- Клиенты --- */
function pageClients() {
  V().innerHTML = head(t('c.title'), '', `<button class="btn acc" type="button" id="cNew">${IC.plus}${t('c.new')}</button>`) +
    `<div class="card"><table class="tbl list"><thead><tr><th>${t('c.name')}</th><th>${t('c.nif')}</th><th>${t('c.type')}</th><th class="r">${t('c.billed')}</th></tr></thead><tbody>
    ${S.clients.map(c => { const ds = issued().filter(d => d.client === c.id); return `<tr data-c="${c.id}"><td><b>${esc(c.name)}</b><small>${esc(c.city || '')}</small></td><td class="num">${esc(c.nif)} ${nifCheck(c.nif) ? '' : '⚠'}</td><td class="hide-m">${t('c.' + c.type)}</td><td class="r num">${eurUI(ds.reduce((a, d) => a + calc(d).base, 0))}<small>${t('c.docs', ds.length)}</small></td></tr>`; }).join('')}</tbody></table></div>`;
  $('#cNew').addEventListener('click', () => editClient(null, () => pageClients()));
  V().querySelector('tbody').addEventListener('click', e => { const tr = e.target.closest('[data-c]'); if (tr) editClient(tr.dataset.c, () => pageClients()); });
}
function editClient(id, done) {
  const c = id ? { ...client(id) } : { id: uid('c'), type: 'company', name: '', nif: '', address: '', city: '', email: '', phone: '' };
  const used = id && S.docs.some(d => d.client === id);
  dlg(`<h3>${t(id ? 'c.edit' : 'c.new')}</h3>
    <label class="f">${t('c.name')}<input class="in" name="name" required value="${esc(c.name)}"></label>
    <div class="grid2"><label class="f">${t('c.nif')}<input class="in num" name="nif" value="${esc(c.nif)}" autocapitalize="characters"><span class="hintx" id="nifMsg"></span></label>
      <label class="f">${t('c.type')}<select class="in" name="type">${['company', 'freelance', 'person'].map(x => `<option value="${x}"${c.type === x ? ' selected' : ''}>${t('c.' + x)}</option>`).join('')}</select></label></div>
    <label class="f">${t('c.addr')}<input class="in" name="address" value="${esc(c.address)}"></label>
    <label class="f">${t('c.city')}<input class="in" name="city" value="${esc(c.city)}"></label>
    <div class="grid2"><label class="f">${t('c.email')}<input class="in" name="email" type="email" value="${esc(c.email)}"></label><label class="f">${t('c.phone')}<input class="in" name="phone" type="tel" value="${esc(c.phone)}"></label></div>
    <div class="acts">${id && !used ? `<button class="btn danger" type="button" data-del>${t('del')}</button>` : ''}<button class="btn ghost" type="button" data-x>${t('cancel')}</button><button class="btn acc" type="submit">${t('save')}</button></div>`,
  f => {
    const v = Object.fromEntries(new FormData(f));
    if (!v.name.trim()) { f.name.setAttribute('aria-invalid', 'true'); f.name.focus(); return false; }
    Object.assign(c, v, { nif: normNif(v.nif), name: v.name.trim() });
    const i = S.clients.findIndex(x => x.id === c.id); if (i >= 0) S.clients[i] = c; else S.clients.push(c);
    save(); done && done(c); return true;
  }, f => {
    const chk = () => { const v = f.nif.value; const ok = nifCheck(v); $('#nifMsg').innerHTML = !v ? '' : ok ? `<span style="color:var(--ok)">${t('c.nifOk')}</span>` : `<span class="errx">${t('c.nifBad')}</span>`; f.nif.setAttribute('aria-invalid', String(!!v && !ok)); };
    f.nif.addEventListener('input', chk); chk();
    const del = f.querySelector('[data-del]'); if (del) del.addEventListener('click', () => { S.clients = S.clients.filter(x => x.id !== id); save(); $('#dlg').close(); done && done(); });
  });
}

/* --- Услуги --- */
function pageItems() {
  V().innerHTML = head(t('i.title'), '', `<button class="btn acc" type="button" id="iNew">${IC.plus}${t('i.new')}</button>`) +
    `<div class="card"><table class="tbl list"><thead><tr><th>${t('i.desc')}</th><th>${t('i.unit')}</th><th>IVA</th><th class="r">${t('i.price')}</th></tr></thead><tbody>
    ${S.items.map(it => `<tr data-it="${it.id}"><td><b>${esc(it.d)}</b></td><td class="hide-m">${esc(it.unit || '')}</td><td class="hide-m num">${it.iva} %</td><td class="r num"><b>${eurUI(it.p)}</b><small class="mob">IVA ${it.iva} %</small></td></tr>`).join('')}</tbody></table></div>`;
  $('#iNew').addEventListener('click', () => editItem(null));
  V().querySelector('tbody').addEventListener('click', e => { const tr = e.target.closest('[data-it]'); if (tr) editItem(tr.dataset.it); });
}
function editItem(id) {
  const it = id ? { ...S.items.find(x => x.id === id) } : { id: uid('i'), d: '', p: 0, iva: 21, unit: 'ud' };
  dlg(`<h3>${t(id ? 'i.title' : 'i.new')}</h3>
    <label class="f">${t('i.desc')}<input class="in" name="d" value="${esc(it.d)}"></label>
    <div class="grid3"><label class="f">${t('i.price')}<input class="in num" name="p" type="number" step="0.01" value="${it.p}"></label>
      <label class="f">IVA<select class="in" name="iva">${[21, 10, 4, 0].map(r => `<option value="${r}"${it.iva === r ? ' selected' : ''}>${r} %</option>`).join('')}</select></label>
      <label class="f">${t('i.unit')}<input class="in" name="unit" value="${esc(it.unit || '')}"></label></div>
    <div class="acts">${id ? `<button class="btn danger" type="button" data-del>${t('del')}</button>` : ''}<button class="btn ghost" type="button" data-x>${t('cancel')}</button><button class="btn acc" type="submit">${t('save')}</button></div>`,
  f => { const v = Object.fromEntries(new FormData(f)); if (!v.d.trim()) return false; Object.assign(it, { d: v.d.trim(), p: +v.p || 0, iva: +v.iva, unit: v.unit });
    const i = S.items.findIndex(x => x.id === it.id); if (i >= 0) S.items[i] = it; else S.items.push(it); save(); pageItems(); return true; },
  f => { const del = f.querySelector('[data-del]'); if (del) del.addEventListener('click', () => { S.items = S.items.filter(x => x.id !== id); save(); $('#dlg').close(); pageItems(); }); });
}

/* --- Расходы --- */
let gq = 'all';
function pageExpenses() {
  const y = today().slice(0, 4);
  const list = S.expenses.filter(e => gq === 'all' || (e.date.slice(0, 4) === y && qOf(e.date) === +gq)).sort((a, b) => b.date.localeCompare(a.date));
  const tot = list.reduce((a, e) => a + e.base, 0), ivaT = list.reduce((a, e) => a + e.base * e.iva / 100, 0);
  V().innerHTML = head(t('g.title'), `${t('g.base')}: ${eurUI(tot)} · IVA: ${eurUI(ivaT)}`, `<button class="btn acc" type="button" id="gNew">${IC.plus}${t('g.new')}</button>`) +
    `<div class="toolbar"><div class="seg" id="gseg">${['all', 1, 2, 3, 4].map(q => `<button type="button" data-g="${q}" aria-pressed="${String(gq) === String(q)}">${q === 'all' ? t('l.all') : QT(q) + ' ' + y}</button>`).join('')}</div></div>
    <div class="card">${list.length ? `<table class="tbl list"><thead><tr><th>${t('g.vendor')}</th><th>${t('g.date')}</th><th>IVA</th><th class="r">${t('g.total')}</th></tr></thead><tbody>
    ${list.map(e => `<tr data-e="${e.id}"><td><b>${esc(e.vendor)}</b><small>${esc(e.concept)}</small></td><td class="hide-m">${fdate(e.date)}</td><td class="hide-m num">${eurUI(e.base * e.iva / 100)}</td><td class="r num"><b>${eurUI(e.base * (1 + e.iva / 100))}</b><small class="mob">${fdate(e.date)}</small></td></tr>`).join('')}</tbody></table>` : `<p class="empty">${t('l.empty')}</p>`}</div>`;
  $('#gseg').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) { gq = b.dataset.g; pageExpenses(); } });
  $('#gNew').addEventListener('click', () => editExpense(null));
  const tb = V().querySelector('tbody'); if (tb) tb.addEventListener('click', e => { const tr = e.target.closest('[data-e]'); if (tr) editExpense(tr.dataset.e); });
}
function editExpense(id) {
  const ex = id ? { ...S.expenses.find(x => x.id === id) } : { id: uid('e'), date: today(), vendor: '', concept: '', base: 0, iva: 21 };
  dlg(`<h3>${t(id ? 'g.title' : 'g.new')}</h3>
    <div class="grid2"><label class="f">${t('g.vendor')}<input class="in" name="vendor" value="${esc(ex.vendor)}"></label><label class="f">${t('g.date')}<input class="in" name="date" type="date" value="${ex.date}"></label></div>
    <label class="f">${t('g.concept')}<input class="in" name="concept" value="${esc(ex.concept)}"></label>
    <div class="grid2"><label class="f">${t('g.base')}<input class="in num" name="base" type="number" step="0.01" value="${ex.base}"></label>
      <label class="f">IVA<select class="in" name="iva">${[21, 10, 4, 0].map(r => `<option value="${r}"${ex.iva === r ? ' selected' : ''}>${r} %</option>`).join('')}</select></label></div>
    <div class="acts">${id ? `<button class="btn danger" type="button" data-del>${t('del')}</button>` : ''}<button class="btn ghost" type="button" data-x>${t('cancel')}</button><button class="btn acc" type="submit">${t('save')}</button></div>`,
  f => { const v = Object.fromEntries(new FormData(f)); if (!v.vendor.trim()) return false; Object.assign(ex, { vendor: v.vendor.trim(), concept: v.concept, date: v.date || today(), base: +v.base || 0, iva: +v.iva });
    const i = S.expenses.findIndex(x => x.id === ex.id); if (i >= 0) S.expenses[i] = ex; else S.expenses.push(ex); save(); pageExpenses(); return true; },
  f => { const del = f.querySelector('[data-del]'); if (del) del.addEventListener('click', () => { S.expenses = S.expenses.filter(x => x.id !== id); save(); $('#dlg').close(); pageExpenses(); }); });
}

/* --- Настройки --- */
function pageSettings() {
  const p = S.profile;
  const fld = (k, lbl, type = 'text', extra = '') => `<label class="f">${t(lbl)}<input class="in${type === 'text' && /nif|iban/.test(k) ? ' num' : ''}" name="${k}" type="${type}" value="${esc(p[k])}" ${extra}></label>`;
  V().innerHTML = head(t('a.title'), '') +
    `<div class="card pad mobmore"><h2>${t('a.more')}</h2><div class="acts"><a class="btn ghost" href="#/s">${IC.srv}${t('n.srv')}</a><a class="btn ghost" href="#/g">${IC.exp}${t('n.exp')}</a></div></div>
    <form class="card pad" id="prof" style="display:grid;gap:12px"><h2>${t('a.me')}</h2>
      <div class="grid2">${fld('name', 'a.name')}${fld('trade', 'a.trade')}</div>
      <div class="grid2">${fld('nif', 'a.nif')}${fld('iban', 'a.iban')}</div>
      <div class="grid2">${fld('address', 'a.addr')}${fld('city', 'a.city')}</div>
      <div class="grid2">${fld('email', 'a.email', 'email')}${fld('phone', 'a.phone', 'tel')}</div>
      <div class="grid3"><label class="f">${t('a.irpf')}<select class="in" name="irpf">${[15, 7, 0].map(r => `<option value="${r}"${+p.irpf === r ? ' selected' : ''}>${t('a.irpf' + r)}</option>`).join('')}</select></label>
        ${fld('terms', 'a.terms', 'number', 'min="0" max="120"')}
        <label class="f">${t('a.color')}<input class="in" name="color" type="color" value="${esc(p.color)}" style="padding:4px;height:42px"></label></div>
      <label class="f">${t('a.logo')}<input class="in" type="file" accept="image/*" id="logo">${p.logo ? `<span style="display:flex;align-items:center;gap:10px"><img src="${p.logo}" alt="" style="max-height:40px"><button class="btn ghost sm" type="button" id="logoDel">${t('a.logoDel')}</button></span>` : ''}</label>
      <span class="hintx" id="nifHint"></span>
    </form>
    <div class="card pad" style="display:grid;gap:12px;margin-top:16px"><h2>${t('a.data')}</h2>
      <div class="acts"><button class="btn" type="button" id="csv">${t('a.csv')}</button><button class="btn ghost" type="button" id="json">${t('a.json')}</button>
        <label class="btn ghost" style="cursor:pointer">${t('a.import')}<input type="file" accept="application/json,.json" id="imp" hidden></label></div>
      <div class="acts">${ME ? '' : `<button class="btn ghost" type="button" id="reset">${t('a.reset')}</button>`}<button class="btn danger" type="button" id="wipe">${t('a.wipe')}</button></div>
    </div>`;
  const f = $('#prof');
  const nifH = () => { $('#nifHint').innerHTML = nifCheck(f.nif.value) ? '' : `<span class="errx">${t('a.nif')}: ${t('c.nifBad')}</span>`; };
  f.addEventListener('input', e => { const el = e.target; if (!el.name) return; p[el.name] = ['irpf', 'terms'].includes(el.name) ? +el.value : el.name === 'nif' ? normNif(el.value) : el.value; save(); nifH(); });
  nifH();
  $('#logo').addEventListener('change', e => {
    const file = e.target.files[0]; if (!file) return;
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const s = Math.min(1, 360 / img.width, 160 / img.height), c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); p.logo = c.toDataURL('image/png'); URL.revokeObjectURL(url); save(); pageSettings(); toast(t('a.done')); };
    img.src = url;
  });
  if ($('#logoDel')) $('#logoDel').addEventListener('click', () => { p.logo = ''; save(); pageSettings(); });
  $('#csv').addEventListener('click', exportCSV);
  $('#json').addEventListener('click', backup);
  $('#imp').addEventListener('change', e => { const file = e.target.files[0]; if (!file) return; file.text().then(txt => { try { const o = JSON.parse(txt); if (o.v !== 1 || !Array.isArray(o.docs)) throw 0; S = o; save(); toast(t('a.done')); go('#/'); } catch (x) { toast(t('a.bad')); } }); });
  if ($('#reset')) $('#reset').addEventListener('click', () => { if (confirm(t('a.sure'))) { S = window.DEMO(new Date()); save(); toast(t('a.done')); go('#/'); } });
  $('#wipe').addEventListener('click', () => { if (confirm(t('a.sure'))) { S = EMPTY(); save(); toast(t('a.done')); go('#/a'); } });
}
function backup() { S.backupAt = today(); save(); download(`factura-copia-${today()}.json`, JSON.stringify(S, null, 1), 'application/json'); toast(t('a.done')); if (route()[0] === '') render(); }
function exportCSV() {
  const num = n => String(r2(n)).replace('.', ',');
  const rows = [['Número', 'Tipo', 'Fecha', 'Cliente', 'NIF', 'Base imponible', 'Cuota IVA', 'Retención IRPF', 'Total', 'Estado', 'Fecha cobro']];
  issued().sort((a, b) => a.date.localeCompare(b.date) || a.number.localeCompare(b.number)).forEach(d => { const c = (d.snap && d.snap.client) || client(d.client) || {}, k = calc(d);
    rows.push([d.number, d.kind === 'R' ? 'Rectificativa' : 'Factura', fdateES(d.date), c.name, c.nif, num(k.base), num(k.iva), num(k.irpf), num(k.total), d.status === 'paid' ? 'Cobrada' : 'Pendiente', d.paidAt ? fdateES(d.paidAt) : '']); });
  rows.push([]); rows.push(['Gastos']); rows.push(['Fecha', 'Proveedor', 'Concepto', 'Base imponible', 'IVA %', 'Cuota IVA', 'Total']);
  S.expenses.slice().sort((a, b) => a.date.localeCompare(b.date)).forEach(e => rows.push([fdateES(e.date), e.vendor, e.concept, num(e.base), e.iva, num(e.base * e.iva / 100), num(e.base * (1 + e.iva / 100))]));
  const csv = '﻿' + rows.map(r => r.map(x => { const s = String(x == null ? '' : x); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(';')).join('\r\n');
  download(`facturas-${today()}.csv`, csv, 'text/csv;charset=utf-8');
}
function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }

/* ===================== Окно-форма и уведомление ===================== */
function dlg(html, onSubmit, onOpen) {
  const D = $('#dlg');
  $('#dlgIn').innerHTML = `<form class="dlg" novalidate>${html}</form>`;
  const f = $('#dlgIn form');
  f.addEventListener('submit', e => { e.preventDefault(); if (onSubmit(f) !== false) D.close(); });
  f.querySelector('[data-x]') && f.querySelector('[data-x]').addEventListener('click', () => D.close());
  onOpen && onOpen(f);
  D.showModal();
  const first = f.querySelector('input'); if (first && matchMedia('(pointer:fine)').matches) first.focus();
}
$('#dlg').addEventListener('click', e => { if (e.target.id === 'dlg') e.target.close(); });
let toastT = 0;
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 3200); }

/* ===================== Маршрутизатор и язык ===================== */
function render() {
  const [r, a] = route();
  renderNav();
  V().classList.remove('view'); void V().offsetWidth; V().classList.add('view');
  if (r === '' ) pageDash();
  else if (r === 'f') pageList('F');
  else if (r === 'p') pageList('P');
  else if (r === 'c') pageClients();
  else if (r === 's') pageItems();
  else if (r === 'g') pageExpenses();
  else if (r === 'a') pageSettings();
  else if (r === 'doc') pageDoc(a);
  else if (r === 'edit') pageEdit(a);
  else if (r === 'new') pageEdit(null, ['F', 'P'].includes(a) ? a : 'F');
  else pageDash();
  window.scrollTo(0, 0);
}
function applyLang() {
  document.documentElement.lang = lang;
  $$('[data-i]').forEach(el => { el.textContent = t(el.dataset.i); });
  if (ME) { $('.demo-note').textContent = t('me.demo'); $$('.logo small').forEach(el => { el.textContent = t('me.badge'); }); }
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  render();
}
$$('.lang button').forEach(b => b.addEventListener('click', () => { lang = b.dataset.lang; store.set('factura.lang', lang); applyLang(); }));
addEventListener('hashchange', render);
window.__factura = { nifCheck, calc, state: () => S };   // для автотестов
applyLang();
})();
