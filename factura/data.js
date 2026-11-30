/* ============================================================
   ДЕМО-ДАННЫЕ — вымышленный автономо и его клиенты.
   Всё создаётся относительно сегодняшней даты, чтобы панель
   всегда показывала «живой» текущий квартал.
   Реальные данные пользователя хранятся только в его браузере (localStorage).
   ============================================================ */

window.DEMO = function (today) {
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const ago = (days) => { const d = new Date(today); d.setDate(d.getDate() - days); return iso(d); };
  const plus = (s, days) => { const [y, m, dd] = s.split('-').map(Number); const d = new Date(y, m - 1, dd + days); return iso(d); };

  const profile = {
    name: 'Lucía Ortega Ruiz',
    trade: 'Diseño de interiores',
    nif: '12345678Z',                       // демо: формат верный, человек вымышленный
    address: 'Calle Larios 00, 2.º B',
    city: '29005 Málaga',
    email: 'hola@luciaortega.example',
    phone: '+34 600 000 000',
    iban: 'ES00 0000 0000 0000 0000 0000',
    irpf: 15,                               // 15 % — обычно; 7 % — первые 3 года деятельности
    iva: 21,
    terms: 30,                              // срок оплаты, дней
    color: '#B4532A',
    logo: ''
  };

  const clients = [
    { id: 'c1', type: 'company', name: 'Restaurante La Caleta, S.L.', nif: 'B29000007', address: 'Paseo Marítimo 00', city: '29016 Málaga', email: 'admin@lacaleta.example', phone: '+34 611 000 001' },
    { id: 'c2', type: 'company', name: 'Hotel Mirador del Puerto, S.A.', nif: 'A29000007', address: 'Av. del Puerto 00', city: '29640 Fuengirola', email: 'compras@mirador.example', phone: '+34 611 000 002' },
    { id: 'c3', type: 'freelance', name: 'Javier Molina Castro', nif: '87654321X', address: 'Calle Nueva 00', city: '29620 Torremolinos', email: 'javier@molina.example', phone: '+34 611 000 003' },
    { id: 'c4', type: 'person', name: 'Ana Morales Vega', nif: 'X1234567L', address: 'Urb. Los Pinos 00', city: '29600 Marbella', email: 'ana.morales@correo.example', phone: '+34 611 000 004' },
    { id: 'c5', type: 'company', name: 'Inmobiliaria Sol y Mar, S.L.', nif: 'B29000015', address: 'Calle Real 00', city: '29680 Estepona', email: 'info@solymar.example', phone: '+34 611 000 005' }
  ];

  const items = [
    { id: 'i1', d: 'Proyecto de interiorismo (por m²)', p: 35, iva: 21, unit: 'm²' },
    { id: 'i2', d: 'Visita técnica y medición', p: 90, iva: 21, unit: 'ud' },
    { id: 'i3', d: 'Plano 3D y renders (por estancia)', p: 180, iva: 21, unit: 'ud' },
    { id: 'i4', d: 'Dirección de obra (por hora)', p: 45, iva: 21, unit: 'h' },
    { id: 'i5', d: 'Asesoría de color y materiales', p: 120, iva: 21, unit: 'ud' },
    { id: 'i6', d: 'Selección y compra de mobiliario (comisión)', p: 250, iva: 21, unit: 'ud' }
  ];

  const L = (d, q, p, extra) => Object.assign({ d, q, p, disc: 0, iva: 21 }, extra || {});
  const docs = [];
  const seq = {};
  const add = (kind, o) => {
    const doc = Object.assign({ id: kind + Math.random().toString(36).slice(2, 8), kind, notes: '', pay: 'transfer', irpf: null }, o);
    if (doc.status !== 'draft' && kind !== 'P') {
      const y = doc.date.slice(0, 4), k = kind + y;
      seq[k] = (seq[k] || 0) + 1;
      doc.number = `${kind}${y}/${String(seq[k]).padStart(4, '0')}`;
    }
    if (kind === 'P') { const y = doc.date.slice(0, 4), k = 'P' + y; seq[k] = (seq[k] || 0) + 1; doc.number = `P${y}/${String(seq[k]).padStart(4, '0')}`; }
    docs.push(doc);
    return doc;
  };

  // Счета — от старых к новым (номера идут по порядку дат)
  add('F', { client: 'c1', date: ago(160), due: plus(ago(160), 30), status: 'paid', paidAt: ago(140), lines: [L('Proyecto de interiorismo — comedor principal', 120, 35), L('Plano 3D y renders (por estancia)', 3, 180)] });
  add('F', { client: 'c4', date: ago(130), due: plus(ago(130), 15), status: 'paid', paidAt: ago(128), lines: [L('Asesoría de color y materiales', 1, 120), L('Visita técnica y medición', 1, 90)] });
  add('F', { client: 'c2', date: ago(104), due: plus(ago(104), 30), status: 'paid', paidAt: ago(80), lines: [L('Proyecto de interiorismo — lobby', 210, 35), L('Dirección de obra (por hora)', 24, 45)] });
  add('F', { client: 'c3', date: ago(76), due: plus(ago(76), 30), status: 'paid', paidAt: ago(50), lines: [L('Plano 3D y renders (por estancia)', 2, 180), L('Asesoría de color y materiales', 1, 120, { disc: 10 })] });
  add('F', { client: 'c5', date: ago(58), due: plus(ago(58), 30), status: 'issued', lines: [L('Home staging — piso piloto', 1, 650), L('Selección y compra de mobiliario (comisión)', 1, 250)] });
  add('F', { client: 'c1', date: ago(34), due: plus(ago(34), 30), status: 'paid', paidAt: ago(12), lines: [L('Dirección de obra (por hora)', 16, 45), L('Visita técnica y medición', 2, 90)] });
  add('F', { client: 'c2', date: ago(20), due: plus(ago(20), 30), status: 'issued', lines: [L('Proyecto de interiorismo — 12 habitaciones', 300, 35), L('Plano 3D y renders (por estancia)', 4, 180)] });
  add('F', { client: 'c4', date: ago(6), due: plus(ago(6), 15), status: 'issued', lines: [L('Proyecto de interiorismo — salón', 38, 35), L('Selección y compra de mobiliario (comisión)', 1, 250)] });
  add('F', { client: 'c3', date: ago(1), due: plus(ago(1), 30), status: 'draft', lines: [L('Dirección de obra (por hora)', 10, 45)] });

  // Сметы
  add('P', { client: 'c5', date: ago(9), due: plus(ago(9), 30), status: 'sent', lines: [L('Proyecto de interiorismo — oficina', 85, 35), L('Plano 3D y renders (por estancia)', 2, 180)] });
  add('P', { client: 'c2', date: ago(40), due: plus(ago(40), 30), status: 'accepted', lines: [L('Asesoría de color y materiales', 3, 120)] });

  // Расходы (для оценки IVA soportado и IRPF)
  const expenses = [
    { id: 'e1', date: ago(150), vendor: 'Coworking Soho Málaga', concept: 'Cuota mensual', base: 160, iva: 21 },
    { id: 'e2', date: ago(120), vendor: 'Tienda de muestras', concept: 'Muestras de materiales', base: 85, iva: 21 },
    { id: 'e3', date: ago(90), vendor: 'Software de diseño', concept: 'Licencia anual', base: 420, iva: 21 },
    { id: 'e4', date: ago(45), vendor: 'Coworking Soho Málaga', concept: 'Cuota mensual', base: 160, iva: 21 },
    { id: 'e5', date: ago(15), vendor: 'Papelería Centro', concept: 'Impresión de planos', base: 38, iva: 21 },
    { id: 'e6', date: ago(3), vendor: 'Gestoría', concept: 'Honorarios trimestrales', base: 90, iva: 21 }
  ];

  return { v: 1, profile, clients, items, docs, expenses, seq };
};
