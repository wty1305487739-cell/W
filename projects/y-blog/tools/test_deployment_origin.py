"""Public origin validation without changing the running blog or its database."""
import argparse
import io
import json
import sys
import unittest
from pathlib import Path
from types import SimpleNamespace
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from blog_server import BlogHandler, public_origin

class DeploymentOriginTests(unittest.TestCase):
    def handler(self, host, origin=None, configured=()):
        handler = object.__new__(BlogHandler)
        handler.server = SimpleNamespace(server_port=8788, public_origins=frozenset(configured))
        handler.headers = {'Host': host}
        if origin is not None:
            handler.headers['Origin'] = origin
        return handler

    def test_valid_origins(self):
        self.assertEqual(public_origin('https://BLOG.example.com/'), 'https://blog.example.com')
        self.assertEqual(public_origin('https://blog.example.com:8443'), 'https://blog.example.com:8443')

    def test_reject_invalid_configuration(self):
        for value in ['http://blog.example.com', 'https://*.example.com', 'https://user:pass@example.com',
                      'https://example.com/login', 'https://example.com?x=1', 'https://example.com#home',
                      'https://example.com:0', 'https://example.com:99999', 'https://[',
                      'https://example.com\\evil', 'https://example.com\r\n']:
            with self.subTest(value=value):
                with self.assertRaises(argparse.ArgumentTypeError):
                    public_origin(value)

    def test_local_mode_unchanged(self):
        self.assertTrue(self.handler('127.0.0.1:8788', 'http://127.0.0.1:8788').request_origin_allowed())
        self.assertTrue(self.handler('localhost:8788', 'http://localhost:8788').request_origin_allowed())
        self.assertFalse(self.handler('blog.example.com', 'https://blog.example.com').request_origin_allowed())

    def test_public_source_must_match_host_exactly(self):
        allowed = ['https://blog.example.com']
        self.assertTrue(self.handler('blog.example.com', allowed[0], allowed).request_origin_allowed())
        for host, origin in [('blog.example.com', None), ('blog.example.com', 'http://blog.example.com'),
                             ('blog.example.com', 'https://evil.example'), ('evil.example', allowed[0]),
                             ('blog.example.com:8443', allowed[0])]:
            with self.subTest(host=host, origin=origin):
                self.assertFalse(self.handler(host, origin, allowed).request_origin_allowed())

    def test_secure_attributes_for_login_guest_and_clear(self):
        for host, configured, secure in [('blog.example.com', ['https://blog.example.com'], True),
                                         ('127.0.0.1:8788', [], False)]:
            handler = self.handler(host, configured=configured)
            headers = []
            handler.send_response = lambda status: None
            handler.send_header = lambda name, value: headers.append((name, value))
            handler.end_headers = lambda: None
            handler.wfile = io.BytesIO()
            handler.json_response({'ok': True}, cookie='guest-synthetic', auth_cookie='auth-synthetic', clear_cookie=True)
            cookies = [value for name, value in headers if name == 'Set-Cookie']
            self.assertEqual(len(cookies), 4)
            self.assertTrue(all(('; Secure' in value) == secure for value in cookies))
            self.assertTrue(all('HttpOnly' in value and 'SameSite=Strict' in value for value in cookies))
            self.assertEqual(json.loads(handler.wfile.getvalue()), {'ok': True})

if __name__ == '__main__':
    unittest.main(verbosity=2)
