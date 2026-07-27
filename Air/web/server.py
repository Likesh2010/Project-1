#!/usr/bin/env python3
"""
Simple HTTP Server for Air Pollution Monitoring System
Serves the web application on http://localhost:8000
"""

import http.server
import socketserver
import os
from pathlib import Path

# Get the directory of this script
WEB_DIR = Path(__file__).parent.absolute()

class MyHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WEB_DIR), **kwargs)
    
    def log_message(self, format, *args):
        """Override to show more detailed logging"""
        print(f"[{self.log_date_time_string()}] {format % args}")
    
    def end_headers(self):
        """Add headers to prevent caching and CORS issues"""
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
        self.send_header('Access-Control-Allow-Origin', '*')
        super().end_headers()

def start_server(port=8000):
    """Start the HTTP server"""
    handler = MyHTTPRequestHandler
    
    with socketserver.TCPServer(("", port), handler) as httpd:
        print(f"✓ Server running at http://localhost:{port}")
        print(f"✓ Serving files from: {WEB_DIR}")
        print(f"✓ Open http://localhost:{port}/index.html in your browser")
        print(f"✓ Press Ctrl+C to stop the server\n")
        
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n✓ Server stopped")

if __name__ == '__main__':
    start_server()
