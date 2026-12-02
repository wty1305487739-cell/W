#!/usr/bin/env python3
"""Local static preview with byte ranges for the login background videos."""
import argparse
import functools
import http.server
import os
import re


class RangeHandler(http.server.SimpleHTTPRequestHandler):
    def send_head(self):
        self.byte_range = None
        path = self.translate_path(self.path)
        if not os.path.isfile(path) or 'Range' not in self.headers:
            return super().send_head()
        size = os.path.getsize(path)
        match = re.fullmatch(r'bytes=(\d*)-(\d*)', self.headers['Range'].strip())
        if not match or size == 0:
            self.send_error(416, 'Range not satisfiable')
            return None
        start_s, end_s = match.groups()
        start = int(start_s) if start_s else max(0, size - int(end_s or size))
        end = min(int(end_s), size - 1) if start_s and end_s else size - 1
        if start >= size or end < start:
            self.send_response(416)
            self.send_header('Content-Range', f'bytes */{size}')
            self.end_headers()
            return None
        stream = open(path, 'rb')
        stream.seek(start)
        self.byte_range = (start, end)
        self.send_response(206)
        self.send_header('Content-Type', self.guess_type(path))
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
        self.send_header('Content-Length', str(end - start + 1))
        self.end_headers()
        return stream

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def copyfile(self, source, outputfile):
        if self.byte_range is None:
            return super().copyfile(source, outputfile)
        remaining = self.byte_range[1] - self.byte_range[0] + 1
        while remaining:
            data = source.read(min(256 * 1024, remaining))
            if not data:
                break
            try:
                outputfile.write(data)
            except (BrokenPipeError, ConnectionResetError):
                break
            remaining -= len(data)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--port', type=int, default=8788)
    parser.add_argument('--directory', default='site')
    options = parser.parse_args()
    handler = functools.partial(RangeHandler, directory=os.path.abspath(options.directory))
    server = http.server.ThreadingHTTPServer(('127.0.0.1', options.port), handler)
    print(f'Local: http://127.0.0.1:{options.port}/login/', flush=True)
    server.serve_forever()
