#!/usr/bin/env python3
"""WI·RAY sensor — reads your Wi-Fi signal and streams it to the WI·RAY page.

    python3 wiray.py                      # RSSI of this computer's Wi-Fi (Linux / macOS / Windows)
    python3 wiray.py --serial /dev/ttyUSB0 [--serial COM4 ...]   # full CSI from ESP32 boards (esp-csi)
    python3 wiray.py --replay rec.jsonl   # play back a recording
    python3 wiray.py --record rec.jsonl   # also save what is measured

Opens http://localhost:8787 — the page and a WebSocket (/ws) on this computer only (127.0.0.1).
Nothing is sent to the internet. Only the standard library is needed; pyserial for --serial.
Concept for a portfolio — use only at home and tell the people you live with.
"""
import argparse, asyncio, base64, hashlib, json, locale, math, os, platform, random, re, shutil
import socket, struct, subprocess, sys, threading, time, urllib.request, webbrowser

VERSION = '1.2'
PORT = 8787
WEB_BASE = 'https://womegaw.github.io/portfolio/wiray/'
WEB_FILES = ('index.html', 'engine.js', 'myplan.js', 'app.js')
ORIGINS = ('http://localhost:', 'http://127.0.0.1:', 'http://[::1]:', 'https://womegaw.github.io')
WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11'
MAC_RE = re.compile(r'^([0-9a-fA-F]{2}[:-]){5}[0-9a-fA-F]{2}$')

RU = (locale.getlocale()[0] or os.environ.get('LANG', '')).lower().startswith('ru')
MSG = {
    'start': ('WI·RAY {v}: источник — {src}, {rate} изм./с', 'WI·RAY {v}: source — {src}, {rate} samples/s'),
    'open': ('Откройте в браузере: {url}   (остановить — Ctrl+C)', 'Open in your browser: {url}   (stop with Ctrl+C)'),
    'noiface': ('Не нашёл Wi-Fi. Компьютер подключён к Wi-Fi? Можно подключить ESP32: --serial ПОРТ',
                'No Wi-Fi found. Is this computer on Wi-Fi? You can also use an ESP32: --serial PORT'),
    'slow': ('Внимание: эта система обновляет уровень сигнала редко (~{rate} раз/с) — будут видны только медленные изменения.',
             'Note: this system updates the signal level rarely (~{rate}/s) — only slow changes will show.'),
    'mac': ('macOS: для быстрого чтения поставьте  pip3 install pyobjc-framework-CoreWLAN', 'macOS: for fast readings run  pip3 install pyobjc-framework-CoreWLAN'),
    'serial': ('Для --serial нужна библиотека pyserial:  pip3 install pyserial', '--serial needs pyserial:  pip3 install pyserial'),
    'web': ('Скачиваю страницу в {d} …', 'Downloading the page to {d} …'),
    'webfail': ('Не удалось скачать страницу ({e}). Откройте {url} — она подключится к программе сама.',
                'Could not download the page ({e}). Open {url} — it will connect to this program.'),
    'busy': ('Порт {p} занят — программа уже запущена? Попробуйте --port 8788', 'Port {p} is busy — already running? Try --port 8788'),
    'client': ('Страница подключилась ({n})', 'Page connected ({n})'),
    'bye': ('Остановлено.', 'Stopped.'),
    'location': ('Windows не даёт прочитать уровень Wi-Fi, пока выключена геолокация. Сейчас откроются настройки:\n'
                 '  включите «Службы определения местоположения» и «Разрешить классическим приложениям доступ к местоположению»,\n'
                 '  затем запустите программу снова. (Само местоположение программа не читает — так устроена Windows 11.)',
                 'Windows won\'t report the Wi-Fi level while Location is off. Opening settings:\n'
                 '  turn on “Location services” and “Let desktop apps access your location”, then run the program again.\n'
                 '  (The program never reads your location — this is how Windows 11 works.)'),
}
def say(key, **kw):
    print(MSG[key][0 if RU else 1].format(**kw), flush=True)


# ─────────────────────────── Разбор вывода системы ───────────────────────────
def parse_proc_wireless(text):
    """/proc/net/wireless → (iface, level dBm) или None."""
    for line in text.splitlines()[2:]:
        if ':' not in line:
            continue
        iface, rest = line.split(':', 1)
        parts = rest.split()
        if len(parts) >= 3:
            try:
                lvl = float(parts[2].rstrip('.'))
            except ValueError:
                continue
            if lvl > 0:                 # старые драйверы: 0..255 → dBm
                lvl = lvl - 256 if lvl > 63 else lvl / 2 - 100
            if lvl < -1:
                return iface.strip(), lvl
    return None

def parse_netsh(text):
    """Windows `netsh wlan show interfaces` → dBm. Названия полей бывают на разных языках."""
    text = text or ''
    m = re.search(r'^\s*Rssi\s*:\s*(-?\d+)', text, re.M | re.I)
    if m:
        return float(m.group(1))
    if re.search(r':\s*(disconnected|отключено|desconectado)', text, re.I):
        return None
    for line in text.splitlines():
        m = re.match(r'^\s*[^:]{2,40}:\s*(\d{1,3})\s*%\s*$', line)
        if m:
            return int(m.group(1)) / 2 - 100
    return None

def netsh_needs_location(text):
    """Windows 11 24H2+: netsh wlan молчит без разрешения на геолокацию."""
    t = text.lower()
    return 'location' in t and ('permission' in t or 'privacy' in t) or 'расположен' in t and 'разрешен' in t

def parse_airport(text):
    m = re.search(r'agrCtlRSSI:\s*(-?\d+)', text)
    return float(m.group(1)) if m else None

def parse_system_profiler(text):
    m = re.search(r'Signal / Noise:\s*(-?\d+)\s*dBm', text)
    return float(m.group(1)) if m else None

def parse_csi_line(line):
    """Строка ESP32 (esp-csi csi_recv / ESP32-CSI-Tool): CSI_DATA,...,MAC,RSSI,...,[i r i r …] → (mac, rssi, [amp…])."""
    if 'CSI_DATA' not in line or '[' not in line:
        return None
    head, _, body = line.partition('[')
    body = body.split(']')[0]
    try:
        raw = [int(x) for x in re.split(r'[,\s]+', body.strip()) if x]
    except ValueError:
        return None
    if len(raw) < 8:
        return None
    fields = [f.strip().strip('"') for f in head.split(',')]
    mac, rssi = None, None
    for i, f in enumerate(fields):
        if MAC_RE.match(f):
            mac = f.lower()
            for g in fields[i + 1:]:
                if re.fullmatch(r'-\d{1,3}', g) and -100 <= int(g) < 0:
                    rssi = int(g)
                    break
            break
    raw = raw[:128]                                   # только LLTF (64 поднесущие)
    amp = [math.hypot(raw[i], raw[i + 1]) for i in range(0, len(raw) - 1, 2)]   # ESP32: мнимая, затем действительная
    return mac or 'esp', rssi, amp

def parse_gateway_linux(text):
    for line in text.splitlines()[1:]:
        p = line.split()
        if len(p) > 2 and p[1] == '00000000':
            return socket.inet_ntoa(struct.pack('<L', int(p[2], 16)))
    return None


# ─────────────────────────── Источники ───────────────────────────
def decode_out(raw):
    """Вывод системных команд: UTF-8, а если нет — кодировка консоли Windows (cp866 и т. п.)."""
    if not raw:
        return ''
    try:
        return raw.decode('utf-8')
    except UnicodeDecodeError:
        for enc in ('oem', locale.getpreferredencoding(False), 'cp866'):
            try:
                return raw.decode(enc, 'replace')
            except LookupError:
                continue
        return raw.decode('latin-1')

def run(cmd, timeout=3):
    try:
        return decode_out(subprocess.run(cmd, capture_output=True, timeout=timeout,
                                         creationflags=getattr(subprocess, 'CREATE_NO_WINDOW', 0)).stdout)
    except (OSError, ValueError, subprocess.SubprocessError):
        return ''

def find_gateway():
    sysname = platform.system()
    try:
        if sysname == 'Linux':
            with open('/proc/net/route') as f:
                return parse_gateway_linux(f.read())
        if sysname == 'Darwin':
            m = re.search(r'gateway:\s*([\d.]+)', run(['route', '-n', 'get', 'default']))
            return m.group(1) if m else None
        if sysname == 'Windows':
            m = re.search(r'0\.0\.0\.0\s+0\.0\.0\.0\s+([\d.]+)', run(['route', 'print', '0.0.0.0']))
            return m.group(1) if m else None
    except OSError:
        return None
    return None

class RssiReader:
    """Выбирает самый быстрый способ узнать уровень сигнала на этой системе."""
    def __init__(self):
        self.rate, self.how, self.read = 20, None, None
        sysname = platform.system()
        if sysname == 'Linux' and os.path.exists('/proc/net/wireless'):
            self.how = 'linux /proc/net/wireless'
            def rd():
                with open('/proc/net/wireless') as f:
                    r = parse_proc_wireless(f.read())
                return r[1] if r else None
            self.read = rd
        elif sysname == 'Darwin':
            try:
                import CoreWLAN  # type: ignore
                iface = CoreWLAN.CWWiFiClient.sharedWiFiClient().interface()
                self.how, self.rate = 'macOS CoreWLAN', 10
                self.read = lambda: (float(iface.rssiValue()) or None)
            except Exception:  # noqa: BLE001 — pyobjc может не быть
                air = '/System/Library/PrivateFrameworks/Apple80211.framework/Versions/Current/Resources/airport'
                say('mac')
                if os.path.exists(air) and parse_airport(run([air, '-I'])) is not None:
                    self.how, self.rate = 'macOS airport', 4
                    self.read = lambda: parse_airport(run([air, '-I']))
                else:
                    self.how, self.rate = 'macOS system_profiler', 0.3
                    self.read = lambda: parse_system_profiler(run(['system_profiler', 'SPAirPortDataType'], 15))
        elif sysname == 'Windows':
            self.how, self.rate = 'windows netsh', 2
            self.read = lambda: parse_netsh(run(['netsh', 'wlan', 'show', 'interfaces']))
        if self.read is None and shutil.which('iw'):
            self.how, self.rate = 'iw', 5
            def rd_iw():
                dev = re.search(r'Interface\s+(\S+)', run(['iw', 'dev']))
                m = dev and re.search(r'signal:\s*(-?\d+)', run(['iw', 'dev', dev.group(1), 'link']))
                return float(m.group(1)) if m else None
            self.read = rd_iw

class Pinger(threading.Thread):
    """Маленькие DNS-запросы к роутеру: создают трафик (чтобы RSSI обновлялся) и меряют задержку."""
    def __init__(self, gw, rate):
        super().__init__(daemon=True)
        self.gw, self.period, self.rtt = gw, 1 / max(1, rate), None
        self.sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        self.sock.settimeout(0.25)
    def run(self):
        while True:
            t0 = time.perf_counter()
            qid = random.randint(0, 65535)
            pkt = struct.pack('>HHHHHH', qid, 0x0100, 1, 0, 0, 0) + b'\x00' + struct.pack('>HH', 1, 1)
            try:
                self.sock.sendto(pkt, (self.gw, 53))
                data = self.sock.recv(512)
                if data[:2] == struct.pack('>H', qid):
                    self.rtt = round((time.perf_counter() - t0) * 1000, 2)
            except OSError:
                self.rtt = None
            time.sleep(max(0.0, self.period - (time.perf_counter() - t0)))

class SerialCSI(threading.Thread):
    def __init__(self, port, baud, sink):
        super().__init__(daemon=True)
        self.port, self.baud, self.sink, self.masks = port, baud, sink, {}
    def run(self):
        import serial  # type: ignore
        name = os.path.basename(self.port)
        while True:
            try:
                with serial.Serial(self.port, self.baud, timeout=1) as s:
                    while True:
                        r = parse_csi_line(s.readline().decode('ascii', 'ignore'))
                        if not r:
                            continue
                        mac, rssi, amp = r
                        key = (mac, len(amp))
                        if key not in self.masks:          # нулевые (защитные) поднесущие отбрасываем раз и навсегда
                            self.masks[key] = [i for i, a in enumerate(amp) if a > 0]
                        amp = [round(amp[i], 2) for i in self.masks[key]]
                        if len(amp) >= 8:
                            self.sink(f'{name}·{mac[-5:]}' if mac != 'esp' else name, rssi, amp)
            except Exception as e:  # noqa: BLE001 — переподключение к плате
                print(f'{self.port}: {e}', file=sys.stderr, flush=True)
                time.sleep(2)


# ─────────────────────────── WebSocket и страница ───────────────────────────
def ws_accept(key):
    return base64.b64encode(hashlib.sha1((key + WS_GUID).encode()).digest()).decode()

def ws_frame(payload, opcode=1):
    data = payload.encode() if isinstance(payload, str) else payload
    n = len(data)
    head = bytes([0x80 | opcode])
    if n < 126:
        head += bytes([n])
    elif n < 65536:
        head += bytes([126]) + struct.pack('>H', n)
    else:
        head += bytes([127]) + struct.pack('>Q', n)
    return head + data

def origin_ok(origin):
    return not origin or any(origin.startswith(o) for o in ORIGINS)

TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.py': 'text/x-python; charset=utf-8',
         '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp'}

def web_root():
    here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    if all(os.path.exists(os.path.join(here, f)) for f in WEB_FILES):
        return here
    cache = os.path.join(os.path.expanduser('~'), '.wiray', 'web')
    have = all(os.path.exists(os.path.join(cache, f)) for f in WEB_FILES)
    os.makedirs(cache, exist_ok=True)
    if not have:
        say('web', d=cache)
    try:  # каждый запуск — свежая страница с сайта; без интернета — прошлая копия
        got = {}
        for f in WEB_FILES:
            with urllib.request.urlopen(WEB_BASE + f, timeout=15) as r:
                got[f] = r.read()
        for f, body in got.items():
            with open(os.path.join(cache, f), 'wb') as out:
                out.write(body)
    except OSError as e:
        if not have:
            say('webfail', e=e, url=WEB_BASE)
            return None
    return cache

class Hub:
    def __init__(self, root, hello):
        self.root, self.hello, self.clients = root, hello, set()

    async def handle(self, reader, writer):
        try:
            head = await asyncio.wait_for(reader.readuntil(b'\r\n\r\n'), 10)
        except (asyncio.IncompleteReadError, asyncio.LimitOverrunError, asyncio.TimeoutError, ConnectionError):
            writer.close(); return
        lines = head.decode('latin-1').split('\r\n')
        try:
            method, path, _ = lines[0].split(' ', 2)
        except ValueError:
            writer.close(); return
        hdr = {k.strip().lower(): v.strip() for k, v in (l.split(':', 1) for l in lines[1:] if ':' in l)}
        path = path.split('?', 1)[0]
        if path == '/ws' and hdr.get('upgrade', '').lower() == 'websocket':
            await self.websocket(reader, writer, hdr)
        else:
            await self.static(writer, method, path)

    async def static(self, writer, method, path):
        if path in ('', '/'):
            path = '/index.html'
        rel = os.path.normpath(path.lstrip('/'))
        full = os.path.join(self.root or '', rel)
        ok = self.root and method in ('GET', 'HEAD') and not rel.startswith('..') and not os.path.isabs(rel) and os.path.isfile(full)
        if not ok:
            if self.root is None and path == '/index.html':      # страница не скачалась — отправим на сайт
                writer.write(f'HTTP/1.1 302 Found\r\nLocation: {WEB_BASE}\r\nContent-Length: 0\r\n\r\n'.encode())
            else:
                writer.write(b'HTTP/1.1 404 Not Found\r\nContent-Length: 9\r\nConnection: close\r\n\r\nnot found')
        else:
            with open(full, 'rb') as f:
                body = f.read()
            ctype = TYPES.get(os.path.splitext(full)[1], 'application/octet-stream')
            writer.write(f'HTTP/1.1 200 OK\r\nContent-Type: {ctype}\r\nContent-Length: {len(body)}\r\nCache-Control: no-store\r\n'
                         f'X-Content-Type-Options: nosniff\r\nConnection: close\r\n\r\n'.encode() + (body if method == 'GET' else b''))
        try:
            await writer.drain()
        finally:
            writer.close()

    async def websocket(self, reader, writer, hdr):
        if not origin_ok(hdr.get('origin', '')) or 'sec-websocket-key' not in hdr:
            writer.write(b'HTTP/1.1 403 Forbidden\r\nContent-Length: 0\r\n\r\n'); await writer.drain(); writer.close(); return
        writer.write(('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n'
                      f'Sec-WebSocket-Accept: {ws_accept(hdr["sec-websocket-key"])}\r\n\r\n').encode())
        writer.write(ws_frame(json.dumps(self.hello)))
        await writer.drain()
        self.clients.add(writer)
        say('client', n=len(self.clients))
        try:
            while True:
                b = await reader.readexactly(2)
                op, n = b[0] & 0x0F, b[1] & 0x7F
                if n == 126:
                    n = struct.unpack('>H', await reader.readexactly(2))[0]
                elif n == 127:
                    n = struct.unpack('>Q', await reader.readexactly(8))[0]
                if n > 1 << 16:
                    break
                mask = await reader.readexactly(4) if b[1] & 0x80 else b'\0\0\0\0'
                data = bytes(x ^ mask[i % 4] for i, x in enumerate(await reader.readexactly(n)))
                if op == 8:
                    break
                if op == 9:
                    writer.write(ws_frame(data, 10)); await writer.drain()
        except (asyncio.IncompleteReadError, ConnectionError):
            pass
        finally:
            self.clients.discard(writer)
            writer.close()

    def broadcast(self, msg):
        frame = ws_frame(msg)
        for w in list(self.clients):
            try:
                if w.transport.get_write_buffer_size() < 1 << 20:   # медленный клиент — пропускаем кадр
                    w.write(frame)
            except Exception:  # noqa: BLE001
                self.clients.discard(w)


# ─────────────────────────── Главный цикл ───────────────────────────
async def produce(hub, args, src):
    t0, period = time.monotonic(), 1 / src['rate']
    rec = open(args.record, 'a', encoding='utf-8') if args.record else None
    nxt = time.monotonic()
    try:
        while True:
            frame = await asyncio.get_running_loop().run_in_executor(None, src['next'])
            if frame is not None:
                frame['t'] = round(time.monotonic() - t0, 3)
                msg = json.dumps(frame, separators=(',', ':'))
                hub.broadcast(msg)
                if rec:
                    rec.write(msg + '\n')
            nxt += period
            await asyncio.sleep(max(0.0, nxt - time.monotonic()))
            if nxt < time.monotonic() - 1:
                nxt = time.monotonic()
    finally:
        if rec:
            rec.close()

def make_source(args):
    if args.replay:
        with open(args.replay, encoding='utf-8') as f:
            frames = [json.loads(l) for l in f if l.strip()]
        it = {'i': 0}
        def nxt():
            fr = dict(frames[it['i'] % len(frames)]); it['i'] += 1
            return fr
        kind = 'csi' if any('amp' in l for l in frames[0].get('links', [])) else 'rssi'
        return {'name': 'replay ' + os.path.basename(args.replay), 'kind': kind, 'rate': args.rate or 20, 'next': nxt}
    if args.serial:
        try:
            import serial  # type: ignore  # noqa: F401
        except ImportError:
            say('serial'); sys.exit(2)
        latest, lock = {}, threading.Lock()
        def sink(lid, rssi, amp):
            with lock:
                latest[lid] = {'id': lid, 'rssi': rssi, 'amp': amp}
        for p in args.serial:
            SerialCSI(p, args.baud, sink).start()
        def nxt():
            with lock:
                links = list(latest.values()); latest.clear()
            return {'links': links} if links else None
        return {'name': 'ESP32 CSI ' + ', '.join(args.serial), 'kind': 'csi', 'rate': args.rate or 20, 'next': nxt}
    rd = RssiReader()
    if rd.read is None or rd.read() is None:
        if platform.system() == 'Windows' and netsh_needs_location(run(['netsh', 'wlan', 'show', 'interfaces'])):
            say('location')
            try:
                os.startfile('ms-settings:privacy-location')  # type: ignore[attr-defined]
            except OSError:
                pass
            sys.exit(1)
        say('noiface'); sys.exit(1)
    rate = args.rate or rd.rate
    if rate < 5:
        say('slow', rate=rate)
    gw = find_gateway()
    pinger = Pinger(gw, max(rate, 10)) if gw else None
    if pinger:
        pinger.start()
    def nxt():
        v = rd.read()
        if v is None:
            return None
        return {'links': [{'id': 'router-pc', 'rssi': v}], 'rtt': pinger.rtt if pinger else None}
    return {'name': rd.how, 'kind': 'rssi', 'rate': rate, 'next': nxt}

async def main_async(args):
    src = make_source(args)
    hub = Hub(web_root() if not args.no_page else None, {'type': 'hello', 'version': VERSION, 'source': src['kind'], 'name': src['name'],
                                                         'rate': src['rate'], 'platform': platform.system()})
    try:
        server = await asyncio.start_server(hub.handle, '127.0.0.1', args.port)
    except OSError:
        say('busy', p=args.port); sys.exit(3)
    url = f'http://localhost:{args.port}/'
    say('start', v=VERSION, src=src['name'], rate=src['rate'])
    say('open', url=url)
    if not args.no_browser:
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    async with server:
        await asyncio.gather(server.serve_forever(), produce(hub, args, src))

def main():
    ap = argparse.ArgumentParser(description='WI·RAY sensor: Wi-Fi signal → the WI·RAY page (http://localhost:8787)')
    ap.add_argument('--serial', action='append', help='ESP32 serial port with esp-csi firmware (repeatable)')
    ap.add_argument('--baud', type=int, default=921600)
    ap.add_argument('--replay', help='play back a .jsonl recording')
    ap.add_argument('--record', help='append measured frames to a .jsonl file')
    ap.add_argument('--rate', type=float, help='frames per second (default: depends on the source)')
    ap.add_argument('--port', type=int, default=PORT)
    ap.add_argument('--no-browser', action='store_true', help='do not open the browser')
    ap.add_argument('--no-page', action='store_true', help='do not serve/download the page, WebSocket only')
    args = ap.parse_args()
    try:
        asyncio.run(main_async(args))
    except KeyboardInterrupt:
        say('bye')

if __name__ == '__main__':
    main()
