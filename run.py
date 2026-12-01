"""Start Polyglot Mini App, Cloudflare Quick Tunnel and Telegram bot in one terminal.

Place this file in the PolyglotMiniApp project root (next to app.py and bot.py).
The script discovers cloudflared.exe in the project folder, its parent folder,
or PATH; waits for the new trycloudflare.com URL; writes it to .env; then starts
bot.py with that URL. Press Ctrl+C once to stop all child processes.
"""
from __future__ import annotations
# python run.py для запуска!!!!!
import os
import re
import shutil
import subprocess
import sys
import threading
import time
from pathlib import Path
from queue import Empty, Queue
from urllib.error import URLError
from urllib.request import urlopen

BASE_DIR = Path(__file__).resolve().parent
ENV_FILE = BASE_DIR / ".env"
APP_FILE = BASE_DIR / "app.py"
BOT_FILE = BASE_DIR / "bot.py"


def read_env_value(key: str, default: str = "") -> str:
    if not ENV_FILE.exists():
        return default
    pattern = re.compile(rf"^\s*{re.escape(key)}\s*=\s*(.*?)\s*$")
    for line in ENV_FILE.read_text(encoding="utf-8-sig").splitlines():
        match = pattern.match(line)
        if match:
            value = match.group(1).strip()
            if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
                value = value[1:-1]
            return value
    return default


def set_env_value(key: str, value: str) -> None:
    lines = ENV_FILE.read_text(encoding="utf-8-sig").splitlines() if ENV_FILE.exists() else []
    pattern = re.compile(rf"^\s*{re.escape(key)}\s*=")
    for index, line in enumerate(lines):
        if pattern.match(line):
            lines[index] = f"{key}={value}"
            break
    else:
        if lines and lines[-1].strip():
            lines.append("")
        lines.append(f"{key}={value}")
    ENV_FILE.write_text("\n".join(lines) + "\n", encoding="utf-8")


def find_cloudflared() -> Path | None:
    # Check the project directory, its parent (usually Desktop), and common
    # Windows download locations. The downloaded file may keep its original name.
    home = Path.home()
    search_dirs = [
        BASE_DIR,
        BASE_DIR.parent,
        home / "Desktop",
        home / "Downloads",
    ]
    exact_names = (
        "cloudflared.exe",
        "cloudflared-windows-amd64.exe",
        "cloudflared-windows-amd64",
        "cloudflared",
    )

    checked: set[Path] = set()
    for directory in search_dirs:
        for name in exact_names:
            candidate = directory / name
            try:
                candidate = candidate.resolve()
            except OSError:
                pass
            if candidate in checked:
                continue
            checked.add(candidate)
            if candidate.is_file():
                return candidate

        # Also detect versioned/renamed downloads such as cloudflared-windows-amd64 (1).exe.
        if directory.is_dir():
            try:
                for candidate in directory.glob("cloudflared*"):
                    if candidate.is_file() and candidate.suffix.lower() == ".exe":
                        return candidate.resolve()
            except OSError:
                pass

    found = shutil.which("cloudflared.exe") or shutil.which("cloudflared")
    return Path(found).resolve() if found else None


def wait_for_local_site(process: subprocess.Popen, port: int, timeout: int = 30) -> None:
    url = f"http://127.0.0.1:{port}/"
    deadline = time.time() + timeout
    last_error: Exception | None = None
    while time.time() < deadline:
        if process.poll() is not None:
            raise RuntimeError("Flask завершился до того, как сайт стал доступен. Проверь ошибку выше.")
        try:
            with urlopen(url, timeout=2) as response:
                if response.status < 500:
                    print(f"[Flask] Сайт доступен: {url}")
                    return
        except (URLError, TimeoutError, OSError) as exc:
            last_error = exc
        time.sleep(1)
    raise RuntimeError(f"Flask не ответил за {timeout} секунд. Последняя ошибка: {last_error}")


def stream_tunnel_logs(process: subprocess.Popen, ready: threading.Event, url_holder: dict[str, str]) -> None:
    assert process.stdout is not None
    url_pattern = re.compile(r"https://[a-z0-9-]+\.trycloudflare\.com", re.IGNORECASE)
    for line in iter(process.stdout.readline, ""):
        print("[Cloudflare] " + line.rstrip(), flush=True)
        if not ready.is_set():
            match = url_pattern.search(line)
            if match:
                url_holder["url"] = match.group(0)
                ready.set()
    process.stdout.close()


def stop_process(name: str, process: subprocess.Popen | None) -> None:
    if process is None or process.poll() is not None:
        return
    print(f"Останавливаю {name}...")
    process.terminate()
    try:
        process.wait(timeout=5)
    except subprocess.TimeoutExpired:
        process.kill()
        process.wait(timeout=5)


def main() -> int:
    missing = [str(path.name) for path in (APP_FILE, BOT_FILE) if not path.is_file()]
    if missing:
        print("Не найдены файлы в папке проекта: " + ", ".join(missing))
        print("Сохрани run.py рядом с app.py и bot.py.")
        return 1
    if not ENV_FILE.is_file():
        print("Не найден .env. Сначала скопируй .env.example в .env и заполни BOT_TOKEN.")
        return 1
    if not read_env_value("BOT_TOKEN"):
        print("В .env пустой BOT_TOKEN. Заполни его новым токеном от BotFather.")
        return 1

    cloudflared = find_cloudflared()
    if cloudflared is None:
        print("Не найден cloudflared. Проверь Desktop и Downloads либо положи cloudflared.exe прямо рядом с run.py. Поддерживаются имена cloudflared.exe и cloudflared-windows-amd64.exe.")
        return 1

    port_text = read_env_value("PORT", "5000") or "5000"
    try:
        port = int(port_text)
    except ValueError:
        print(f"Некорректный PORT в .env: {port_text!r}")
        return 1

    child_env = os.environ.copy()
    # The site is exposed publicly through a tunnel: disable the unauthenticated
    # local-test identity and Flask debug mode for this run.
    child_env["FLASK_DEBUG"] = "false"
    child_env["ALLOW_LOCAL_TEST"] = "false"
    set_env_value("ALLOW_LOCAL_TEST", "false")

    app_process = None
    tunnel_process = None
    bot_process = None

    try:
        print("\n[1/3] Запускаю Flask-сайт...")
        app_process = subprocess.Popen(
            [sys.executable, str(APP_FILE)], cwd=BASE_DIR, env=child_env
        )
        wait_for_local_site(app_process, port)

        print("\n[2/3] Запускаю Cloudflare Tunnel...")
        tunnel_process = subprocess.Popen(
            [str(cloudflared), "tunnel", "--url", f"http://127.0.0.1:{port}"],
            cwd=BASE_DIR,
            env=child_env,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            encoding="utf-8",
            errors="replace",
            bufsize=1,
        )
        tunnel_ready = threading.Event()
        tunnel_url: dict[str, str] = {}
        log_thread = threading.Thread(
            target=stream_tunnel_logs,
            args=(tunnel_process, tunnel_ready, tunnel_url),
            daemon=True,
        )
        log_thread.start()

        deadline = time.time() + 90
        while not tunnel_ready.wait(timeout=0.25):
            if tunnel_process.poll() is not None:
                raise RuntimeError("Cloudflare завершился до выдачи HTTPS-ссылки.")
            if app_process.poll() is not None:
                raise RuntimeError("Flask неожиданно завершился.")
            if time.time() > deadline:
                raise RuntimeError("Cloudflare не выдал HTTPS-ссылку за 90 секунд.")

        public_url = tunnel_url["url"]
        set_env_value("WEBAPP_URL", public_url)
        child_env["WEBAPP_URL"] = public_url
        print(f"\nПубличный адрес обновлён в .env: {public_url}")

        print("\n[3/3] Запускаю Telegram-бота...")
        bot_process = subprocess.Popen(
            [sys.executable, str(BOT_FILE)], cwd=BASE_DIR, env=child_env
        )
        time.sleep(1)
        if bot_process.poll() is not None:
            raise RuntimeError("Telegram-бот завершился при запуске. Проверь сообщение об ошибке выше.")

        print("\nPolyglot запущен. Все три компонента работают из одного терминала:")
        print(f"  Сайт:    http://127.0.0.1:{port}")
        print(f"  Telegram: {public_url}")
        print("  Бот:     запущен и ожидает сообщения")
        print("\nНе закрывай это окно. Нажми Ctrl+C, чтобы остановить всё сразу.\n")

        while True:
            for name, process in (("Flask", app_process), ("Cloudflare", tunnel_process), ("Telegram-бот", bot_process)):
                code = process.poll()
                if code is not None:
                    raise RuntimeError(f"{name} завершился с кодом {code}.")
            time.sleep(1)

    except KeyboardInterrupt:
        print("\nПолучен Ctrl+C.")
    except Exception as exc:
        print(f"\nОшибка запуска: {exc}")
        return 1
    finally:
        stop_process("Telegram-бот", bot_process)
        stop_process("Cloudflare Tunnel", tunnel_process)
        stop_process("Flask", app_process)
        print("Все процессы остановлены.")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
