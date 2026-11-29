"""Тесты wiray.py (только стандартная библиотека):  python3 -m unittest discover -s wiray/sensor"""
import asyncio, base64, json, os, socket, struct, subprocess, sys, tempfile, time, unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import wiray  # noqa: E402

PROC = """Inter-| sta-|   Quality        |   Discarded packets               | Missed | WE
 face | tus | link level noise |  nwid  crypt   frag  retry   misc | beacon | 22
wlp2s0: 0000   54.  -56.  -256        0      0      0      7     31        0
"""
NETSH_RU = """
    Имя                    : Беспроводная сеть
    Состояние              : подключено
    SSID                   : Home
    Канал                  : 6
    Сигнал                 : 88%
"""
NETSH_RSSI = "    Signal                 : 88%\n    Rssi                   : -51\n"
CSI_ESPCSI = 'CSI_DATA,0,aa:bb:cc:dd:ee:ff,-42,11,1,0,0,0,1,0,0,0,0,-93,0,6,1,123456,0,128,0,0,0,128,0,"[0,0,3,4,-6,8,5,12,0,0,8,15]"'
CSI_TOOL = 'CSI_DATA,AP,AA:BB:CC:00:11:22,-57,11,1,7,1,1,1,1,0,0,0,-91,0,11,2,99,0,0,0,0,0,64,[3 4 6 8 5 12 8 15 ]'


class ParseTests(unittest.TestCase):
    def test_proc_wireless(self):
        self.assertEqual(wiray.parse_proc_wireless(PROC), ('wlp2s0', -56.0))

    def test_proc_wireless_empty(self):
        self.assertIsNone(wiray.parse_proc_wireless(PROC.splitlines()[0] + '\n' + PROC.splitlines()[1]))

    def test_netsh_localized_percent(self):
        self.assertEqual(wiray.parse_netsh(NETSH_RU), -56.0)

    def test_netsh_prefers_rssi(self):
        self.assertEqual(wiray.parse_netsh(NETSH_RSSI), -51.0)

    def test_netsh_location(self):
        en = 'Network shell commands need location permission to access WLAN information. Turn on Location services on the Location page in Privacy & security settings.'
        self.assertTrue(wiray.netsh_needs_location(en))
        self.assertTrue(wiray.netsh_needs_location('Для команд сетевой оболочки требуется разрешение на определение расположения'))
        self.assertFalse(wiray.netsh_needs_location(NETSH_RU))

    def test_windows_console_encoding(self):
        raw = NETSH_RU.encode('cp866')
        self.assertEqual(wiray.parse_netsh(wiray.decode_out(raw)), -56.0)
        self.assertEqual(wiray.decode_out(None), '')
        self.assertIsNone(wiray.parse_netsh(None))

    def test_airport(self):
        self.assertEqual(wiray.parse_airport('     agrCtlRSSI: -61\n     agrExtRSSI: 0'), -61.0)

    def test_csi_espcsi(self):
        mac, rssi, amp = wiray.parse_csi_line(CSI_ESPCSI)
        self.assertEqual((mac, rssi), ('aa:bb:cc:dd:ee:ff', -42))
        self.assertEqual([round(a, 3) for a in amp], [0, 5, 10, 13, 0, 17])

    def test_csi_tool_spaces(self):
        mac, rssi, amp = wiray.parse_csi_line(CSI_TOOL)
        self.assertEqual((mac, rssi, [round(a) for a in amp]), ('aa:bb:cc:00:11:22', -57, [5, 10, 13, 17]))

    def test_csi_rejects_garbage(self):
        for line in ('hello', 'CSI_DATA,1,2', 'CSI_DATA,x,[1,2,a]', 'CSI_DATA,[1,2]'):
            self.assertIsNone(wiray.parse_csi_line(line))

    def test_gateway_linux(self):
        txt = 'Iface\tDestination\tGateway\tFlags\nwlp2s0\t00000000\t0101A8C0\t0003\n'
        self.assertEqual(wiray.parse_gateway_linux(txt), '192.168.1.1')


class WsTests(unittest.TestCase):
    def test_accept_rfc6455(self):
        self.assertEqual(wiray.ws_accept('dGhlIHNhbXBsZSBub25jZQ=='), 's3pPLMBiTxaQ9kYGzzhZRbK+xOo=')

    def test_frame_lengths(self):
        self.assertEqual(wiray.ws_frame('hi'), b'\x81\x02hi')
        self.assertEqual(wiray.ws_frame('x' * 300)[:4], b'\x81\x7e\x01\x2c')
        self.assertEqual(wiray.ws_frame('x' * 70000)[:2], b'\x81\x7f')

    def test_origin(self):
        self.assertTrue(wiray.origin_ok('http://localhost:8787'))
        self.assertTrue(wiray.origin_ok('https://womegaw.github.io'))
        self.assertTrue(wiray.origin_ok(''))
        self.assertFalse(wiray.origin_ok('https://evil.example'))
        self.assertFalse(wiray.origin_ok('http://localhost.evil.example'))


def free_port():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p


class ServerTests(unittest.TestCase):
    """Запускает настоящий процесс с --replay и подключается как браузер."""
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.NamedTemporaryFile('w', suffix='.jsonl', delete=False)
        for i in range(10):
            cls.tmp.write(json.dumps({'links': [{'id': 'router-pc', 'rssi': -50 - i % 3}]}) + '\n')
        cls.tmp.close()
        cls.port = free_port()
        cls.proc = subprocess.Popen([sys.executable, wiray.__file__, '--replay', cls.tmp.name, '--port', str(cls.port), '--no-browser'],
                                    stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        for _ in range(50):
            try:
                socket.create_connection(('127.0.0.1', cls.port), 0.2).close(); break
            except OSError:
                time.sleep(0.1)

    @classmethod
    def tearDownClass(cls):
        cls.proc.terminate(); cls.proc.wait(5); cls.proc.stdout.close(); os.unlink(cls.tmp.name)

    def req(self, raw):
        async def go():
            r, w = await asyncio.open_connection('127.0.0.1', self.port)
            w.write(raw); await w.drain()
            data = await asyncio.wait_for(r.read(200000), 5)
            w.close(); return data
        return asyncio.run(go())

    def test_serves_page(self):
        data = self.req(b'GET /?x=1 HTTP/1.1\r\nHost: localhost\r\n\r\n')
        self.assertTrue(data.startswith(b'HTTP/1.1 200'))
        self.assertIn(b'WI\xc2\xb7RAY', data)

    def test_no_path_traversal(self):
        for p in (b'/../CLAUDE.md', b'/..%2f..%2fetc/passwd', b'/sensor/../../index.html'):
            self.assertTrue(self.req(b'GET ' + p + b' HTTP/1.1\r\n\r\n').startswith(b'HTTP/1.1 404'), p)

    def test_ws_rejects_foreign_origin(self):
        data = self.req(b'GET /ws HTTP/1.1\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nOrigin: https://evil.example\r\n'
                        b'Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\nSec-WebSocket-Version: 13\r\n\r\n')
        self.assertTrue(data.startswith(b'HTTP/1.1 403'))

    def test_ws_stream(self):
        async def go():
            r, w = await asyncio.open_connection('127.0.0.1', self.port)
            key = base64.b64encode(os.urandom(16)).decode()
            w.write((f'GET /ws HTTP/1.1\r\nHost: localhost:{self.port}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n'
                     f'Origin: http://localhost:{self.port}\r\nSec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n').encode())
            await w.drain()
            head = await r.readuntil(b'\r\n\r\n')
            self.assertIn(wiray.ws_accept(key).encode(), head)
            msgs = []
            while len(msgs) < 6:
                b = await asyncio.wait_for(r.readexactly(2), 3)
                n = b[1] & 0x7F
                if n == 126:
                    n = struct.unpack('>H', await r.readexactly(2))[0]
                msgs.append(json.loads(await r.readexactly(n)))
            w.write(bytes([0x88, 0x80]) + b'\0\0\0\0'); await w.drain(); w.close()
            return msgs
        msgs = asyncio.run(go())
        self.assertEqual(msgs[0]['type'], 'hello')
        self.assertEqual(msgs[0]['source'], 'rssi')
        frames = msgs[1:]
        self.assertTrue(all(f['links'][0]['id'] == 'router-pc' for f in frames))
        self.assertTrue(all(b['t'] > a['t'] for a, b in zip(frames, frames[1:])))


if __name__ == '__main__':
    unittest.main()
