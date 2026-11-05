"""垃圾分类小能手 —— 本地预览演示

用法：
    python demo.py                # 启动服务（默认同一局域网内均可访问）
    python demo.py --port 9000    # 指定端口
    python demo.py --no-open      # 只启动服务，不打开浏览器
    python demo.py --host 127.0.0.1  # 仅本机可访问

按 Ctrl+C 停止服务。
"""

import argparse
import http.server
import os
import socket
import socketserver
import sys
import threading
import webbrowser

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ENTRY = "index.html"


class Handler(http.server.SimpleHTTPRequestHandler):
    """以项目目录作为静态资源根目录"""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def log_message(self, fmt, *args):
        pass


def find_free_port(start):
    """从 start 开始找一个可用端口"""
    for port in range(start, start + 30):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            if sock.connect_ex(("127.0.0.1", port)) != 0:
                return port
    return start


def lan_addresses():
    """返回本机在局域网中可被其他设备访问的 IPv4 地址"""
    addresses = []
    try:
        for ip in socket.gethostbyname_ex(socket.gethostname())[2]:
            if ip.startswith("127.") or ip in addresses:
                continue
            addresses.append(ip)
    except socket.gaierror:
        pass
    # 网卡地址有时拿不到，退一步用默认路由探测
    for probe in ("8.8.8.8", "1.1.1.1"):
        try:
            with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
                sock.settimeout(0.5)
                sock.connect((probe, 9000))
                ip = sock.getsockname()[0]
        except OSError:
            continue
        if not ip.startswith("127.") and ip not in addresses:
            addresses.append(ip)
    return addresses


def main():
    parser = argparse.ArgumentParser(description="垃圾分类小能手本地预览")
    parser.add_argument("--port", type=int, default=8000, help="端口，默认 8000")
    parser.add_argument("--host", default="0.0.0.0",
                        help="监听地址，默认 0.0.0.0（同一局域网内均可访问）；仅本机用 127.0.0.1")
    parser.add_argument("--no-open", action="store_true", help="不自动打开浏览器")
    args = parser.parse_args()

    if not os.path.exists(os.path.join(BASE_DIR, ENTRY)):
        sys.exit("未找到 index.html，请在项目根目录运行 demo.py。")

    port = find_free_port(args.port)
    local_url = "http://localhost:{0}/{1}".format(port, ENTRY)

    lan_only = args.host == "127.0.0.1"
    lan_urls = [] if lan_only else [
        "http://{0}:{1}/{2}".format(ip, port, ENTRY) for ip in lan_addresses()
    ]

    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer((args.host, port), Handler) as httpd:
        print("垃圾分类小能手 · 本地预览")
        print("本机访问：{0}".format(local_url))
        if lan_urls:
            print("同一局域网内其他设备可访问：")
            for url in lan_urls:
                print("  {0}".format(url))
            print("提示：首次运行若弹出防火墙提示，请选择“允许访问”，否则其他设备连不上。")
        else:
            print("当前仅本机可访问。")
        print("按 Ctrl+C 停止服务")
        if not args.no_open:
            threading.Timer(0.6, lambda: webbrowser.open(local_url)).start()
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n已停止服务。")


if __name__ == "__main__":
    main()
