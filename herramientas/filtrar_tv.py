#!/usr/bin/env python3
"""Descarga las listas legales de iptv-org y deja solo los canales que responden (lo corre GitHub cada semana)."""
import subprocess
from concurrent.futures import ThreadPoolExecutor
FUENTES = {'tv-mexico.m3u': 'https://iptv-org.github.io/iptv/countries/mx.m3u',
           'tv-espanol.m3u': 'https://iptv-org.github.io/iptv/languages/spa.m3u'}
UA = 'VLC/3.0.20 LibVLC/3.0.20'
def vivo(url):
    r = subprocess.run(['curl', '-s', '-L', '-A', UA, '-o', '/dev/null', '-m', '8', '-w', '%{http_code}', url], capture_output=True, text=True)
    return r.stdout.strip() == '200'
for local, src in FUENTES.items():
    txt = subprocess.run(['curl', '-s', '-L', '-m', '60', src], capture_output=True, text=True).stdout.replace('\r', '')
    pares, inf = [], None
    for l in txt.split('\n'):
        if l.startswith('#EXTINF'): inf = l
        elif inf and l.startswith(('http://', 'https://')): pares.append((inf, l.strip())); inf = None
    with ThreadPoolExecutor(32) as ex: ok = list(ex.map(lambda p: vivo(p[1]), pares))
    vivos = [p for p, k in zip(pares, ok) if k]
    if len(vivos) > 5:
        open(local, 'w').write('#EXTM3U\n' + ''.join('%s\n%s\n' % p for p in vivos))
    print(local, len(vivos), 'de', len(pares))
