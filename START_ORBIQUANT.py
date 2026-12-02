"""Orbiquant local startup -- read this file in VS Code before running if desired.

Run from anywhere: py -3 START_ORBIQUANT.py
Runs the promotional, no-trade application only. No Windows security controls disabled.
"""
from __future__ import annotations

import hashlib
import json
import os
import secrets
import shutil
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent
BACKEND = ROOT / 'backend'
FRONTEND = ROOT / 'frontend'
VENV = BACKEND / '.venv'
PYTHON = VENV / ('Scripts/python.exe' if os.name == 'nt' else 'bin/python')
PIP_MARKER = VENV / '.orbiquant_installed_hash'
NPM_MARKER = FRONTEND / 'node_modules' / '.orbiquant_installed_hash'


def show(message: str) -> None:
    print(message, flush=True)


def run(cmd: list[str], *, cwd: Path = ROOT) -> None:
    show('\n> ' + ' '.join(cmd[:3]) + (' ...' if len(cmd)>3 else ''))
    try:
        subprocess.run(cmd, cwd=str(cwd), check=True)
    except FileNotFoundError as exc:
        raise RuntimeError(f'Program missing: {cmd[0]}. Check Python/Node installation.') from exc
    except subprocess.CalledProcessError as exc:
        raise RuntimeError(f'Command failed (exit {exc.returncode}). See the error above.') from exc


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def find_program(*names: str) -> str | None:
    for name in names:
        program = shutil.which(name)
        if program:
            return program
    return None


def ensure_python() -> None:
    if sys.version_info < (3, 10):
        raise RuntimeError('Python 3.10+ required. Install from python.org and reopen VS Code.')
    if not PYTHON.exists():
        show('[1/4] Creating Python virtual environment in backend/.venv ...')
        run([sys.executable, '-m', 'venv', str(VENV)])
    req_hash = sha256(BACKEND / 'requirements.txt')
    if not PIP_MARKER.exists() or PIP_MARKER.read_text().strip() != req_hash:
        show('[2/4] Installing backend requirements (internet needed first time) ...')
        run([str(PYTHON), '-m', 'pip', 'install', '-r', str(BACKEND / 'requirements.txt')])
        PIP_MARKER.write_text(req_hash, encoding='utf-8')
    else:
        show('[2/4] Python packages already installed.')


def ensure_node() -> str:
    node = find_program('node.exe','node')
    npm = find_program('npm.cmd' if os.name == 'nt' else 'npm', 'npm')
    if not node or not npm:
        raise RuntimeError('Node.js/npm not found. Install Node.js LTS from nodejs.org, then restart VS Code.')
    result = subprocess.run([node, '--version'], capture_output=True, text=True)
    version = result.stdout.strip().lstrip('v').split('.')
    try:
        major, minor = int(version[0]), int(version[1])
    except (IndexError, ValueError):
        raise RuntimeError('Unable to detect Node.js version')
    if not ((major == 20 and minor >= 19) or (major == 22 and minor >= 12) or major >= 24):
        raise RuntimeError(f'Node.js {result.stdout.strip()} is too old for Vite 7. Install a current LTS release.')
    pkg_hash = sha256(FRONTEND / 'package.json')
    vite_bin = FRONTEND / 'node_modules' / '.bin' / ('vite.cmd' if os.name == 'nt' else 'vite')
    if not vite_bin.exists() or not NPM_MARKER.exists() or NPM_MARKER.read_text().strip() != pkg_hash:
        show('[3/4] Installing frontend packages (internet needed first time) ...')
        run([npm, 'install', '--no-audit', '--no-fund', '--fetch-retries=1', '--fetch-timeout=45000'], cwd=FRONTEND)
        NPM_MARKER.parent.mkdir(exist_ok=True)
        NPM_MARKER.write_text(pkg_hash, encoding='utf-8')
    else:
        show('[3/4] React/Vite packages already installed.')
    return npm


def ensure_local_config() -> None:
    env = BACKEND / '.env'
    if env.exists():
        show('Using existing backend/.env (not changing existing secrets).')
        return
    origins = ','.join(f'http://{host}:{port}' for host in ('127.0.0.1','localhost') for port in range(5173,5191))
    env.write_text(
        '# Orbiquant LOCAL promotional website -- never commit this file\n'
        f'ALLOWED_ORIGINS={origins}\n'
        f'PROMO_ALLOWED_ORIGINS={origins}\n'
        'APP_ENV=development\nPUBLIC_DEMO_MODE=true\nLIVE_ORDERS_ENABLED=false\n'
        'LOCAL_PRIVATE_QUOTES_ENABLED=false\nPUBLIC_MARKET_DISPLAY_AUTHORIZED=false\n'
        f'JWT_SECRET={secrets.token_urlsafe(48)}\n',
        encoding='utf-8'
    )
    show('Local backend/.env generated (random login secret). No broker tokens inserted.')


def free_port(start: int = 5173, stop: int = 5190) -> int:
    for port in range(start,stop+1):
        with socket.socket(socket.AF_INET,socket.SOCK_STREAM) as sock:
            try:
                sock.bind(('127.0.0.1',port))
                return port
            except OSError:
                pass
    raise RuntimeError('No free frontend port between 5173 and 5190. Close old Vite servers.')


def is_port_taken(port: int) -> bool:
    with socket.socket(socket.AF_INET,socket.SOCK_STREAM) as sock:
        return sock.connect_ex(('127.0.0.1',port)) == 0


def wait_for(url: str, process: subprocess.Popen, seconds: int = 25) -> bool:
    for _ in range(seconds*2):
        if process.poll() is not None:
            raise RuntimeError(f'Server stopped unexpectedly (exit {process.returncode}). See logs above.')
        try:
            with urllib.request.urlopen(url,timeout=0.5) as response:
                if response.status < 500:
                    return True
        except (urllib.error.URLError,TimeoutError,OSError):
            pass
        time.sleep(.5)
    return False


def stop(process: subprocess.Popen | None) -> None:
    if process and process.poll() is None:
        try:
            process.terminate()
            process.wait(timeout=5)
        except (OSError,subprocess.TimeoutExpired):
            try:process.kill()
            except OSError:pass


def main() -> int:
    show('=====================================================')
    show(' ORBIQUANT — ONE-CLICK VS CODE / LOCALHOST LAUNCHER')
    show(' LOGIN + ANALYTICS + PROMO. REAL ORDERS DISABLED.')
    show('=====================================================')
    for path in [BACKEND/'app'/'promo_main.py', FRONTEND/'src'/'App.jsx', FRONTEND/'package.json']:
        if not path.is_file():
            raise RuntimeError(f'Project incomplete: {path.relative_to(ROOT)} missing. Use Extract All, then open the extracted folder.')
    show('Project folder: ' + str(ROOT))
    ensure_local_config()
    ensure_python()
    npm = ensure_node()
    if is_port_taken(8000):
        raise RuntimeError('Port 8000 already in use. Stop older Orbiquant backend (or other server) and retry.')
    front_port = free_port()
    show('[4/4] Starting API and website ...')
    api = front = None
    try:
        api = subprocess.Popen(
            [str(PYTHON),'-m','uvicorn','app.promo_main:app','--host','127.0.0.1','--port','8000'],
            cwd=str(BACKEND)
        )
        if not wait_for('http://127.0.0.1:8000/api/health',api):
            raise RuntimeError('API did not start on localhost:8000. Check its error messages.')
        front = subprocess.Popen(
            [npm,'run','dev','--','--host','127.0.0.1','--port',str(front_port),'--strictPort'],
            cwd=str(FRONTEND)
        )
        website = f'http://127.0.0.1:{front_port}'
        if not wait_for(website,front):
            raise RuntimeError('React frontend did not start. Read the npm/Vite error above.')
        show('\n=====================================================')
        show('WEBSITE: ' + website)
        show('BACKEND: http://127.0.0.1:8000/api/health')
        show('Press Ctrl+C here to stop both servers.')
        show('Live broker prices require authorised API credentials.')
        show('Real trades/payments remain DISABLED.')
        show('=====================================================\n')
        try:webbrowser.open(website)
        except Exception:pass
        while True:
            if api.poll() is not None or front.poll() is not None:
                raise RuntimeError('A server exited unexpectedly; check messages above.')
            time.sleep(1)
    except KeyboardInterrupt:
        show('\nStopping Orbiquant servers ...')
        return 0
    finally:
        stop(front)
        stop(api)


if __name__ == '__main__':
    try:
        sys.exit(main())
    except Exception as exc:
        show('\nSETUP ERROR: ' + str(exc))
        show('Do not turn off Windows Smart App Control. Fix the shown error and rerun.')
        sys.exit(1)
