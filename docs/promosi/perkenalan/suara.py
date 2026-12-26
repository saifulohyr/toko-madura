"""Suara video. Musik dan efek dibuat dari hitungan saja.

    python3 suara.py bunyi.json keluar.wav [--vo suara-orang.wav] [--lagu lagu.mp3 --mulai DETIK]

--vo   suara orang satu berkas; dipotong per baris (BARIS) dan ditaruh di adegannya, musik mengecil sendiri saat ia bicara.
--lagu ganti musik buatan sendiri dengan lagu lain. DETIK = bagian lagu yang jatuh tepat di "Kenalin, Kaswar!".
"""
import argparse, json, subprocess, wave
import numpy as np
A = argparse.ArgumentParser(); A.add_argument('bunyi'); A.add_argument('keluar'); A.add_argument('--vo'); A.add_argument('--lagu'); A.add_argument('--mulai', type=float, default=0); A = A.parse_args()
K = json.load(open(A.bunyi)); SR = 44100; T = K['total'] + .6; N = int(T * SR); rng = np.random.default_rng(5); K_ = 60 / 111.94  # satu ketukan, sama dengan B di video.js
musik, gema, efek = (np.zeros((N, 2)) for _ in range(3))
w = lambda d: np.arange(int(d * SR)) / SR
def taruh(ke, t, s, v=1., pan=0.):
    i = int(t * SR); s = s[:max(0, N - i)]
    if i < 0 or not len(s): return
    ke[i:i + len(s), 0] += s * v * min(1, 1 - pan); ke[i:i + len(s), 1] += s * v * min(1, 1 + pan)
def saring(s, rendah, tinggi):
    F = np.fft.rfft(s); f = np.fft.rfftfreq(len(s), 1 / SR); F *= 1 / (1 + (f / tinggi) ** 4) * (1 - 1 / (1 + (f / max(rendah, 1)) ** 4)); return np.fft.irfft(F, len(s))
def sapu(a, b, d, kurva=1.): t = w(d); f = a + (b - a) * (t / d) ** kurva; return np.sin(2 * np.pi * np.cumsum(f) / SR)
def rata(s, n): c = np.cumsum(np.pad(s, (n // 2 + 1, n - n // 2), mode='edge')); return (c[n:] - c[:-n])[:len(s)] / n  # rata-rata bergeser
derau = lambda d: rng.standard_normal(int(d * SR))
luruh = lambda d, k: np.exp(-w(d) * k)
# nada: 0 = D4, tangga nada lima seperti slendro
TANGGA = [0, 2, 5, 7, 9]; nada = lambda n: 293.66 * 2 ** ((TANGGA[n % 5] + 12 * (n // 5)) / 12)
def bonang(f, d=1.1): t = w(d); s = np.sin(2*np.pi*f*t) * np.exp(-t*4.5) + .35*np.sin(2*np.pi*f*2.76*t) * np.exp(-t*9) + .22*np.sin(2*np.pi*f*5.4*t) * np.exp(-t*22) + .5*np.sin(2*np.pi*f*.5*t) * np.exp(-t*7); s[:60] *= np.linspace(0, 1, 60); return s * .5
def bas(f, d=.5): t = w(d); s = np.sin(2*np.pi*f*t) + .3*np.sin(4*np.pi*f*t) + .12*np.sin(6*np.pi*f*t); return s * np.exp(-t*5) * np.minimum(1, t*200)
def gendang(): t = w(.32); return np.sin(2*np.pi*(48*t + 9*(1-np.exp(-t*28)))) * np.exp(-t*11)
def tepuk(): d = .2; s = saring(derau(d), 900, 6500); t = w(d); return s * (np.exp(-t*26) + .6*np.exp(-np.abs(t-.012)*300)) * .5
kocok = lambda: saring(derau(.06), 5500, 14000) * luruh(.06, 70)
def kayu(f=820): t = w(.09); return (np.sin(2*np.pi*f*t) + .5*np.sin(2*np.pi*f*2.4*t)) * np.exp(-t*60)
# ---- musik ----
mulai = [a[0] for a in K['adegan']]
buka = K['adegan'][4][0]; santai = K['adegan'][11][0]; akhir = K['adegan'][12][0]
SEPI = [0, None, 3, None, 2, None, None, 1]; RAMAI = [5, None, 7, 8, None, 7, 5, None, 4, None, 5, 7, None, 5, 3, None]; BAS = [0, 0, 3, 2]
for b in range(int(buka / (K_ / 2))):
    t = b * K_ / 2; n = SEPI[b % 8]
    if n is not None: s = bonang(nada(n) * .5, .9); taruh(musik, t, s, .30, -.2); taruh(gema, t, s, .25)
    if b % 2 == 0: taruh(musik, t, kayu(620 if b % 4 else 880), .10, .35)
    if b % 8 == 0: taruh(musik, t, bas(nada(0) / 4, 1.2), .42)
d = 1.1; t = w(d); taruh(musik, buka - d, saring(derau(d), 500, 7000) * (t / d) ** 2.4, .10); taruh(musik, buka - .6, sapu(180, 720, .6, 2) * np.linspace(0, 1, int(.6 * SR)) ** 2, .10)
n16 = int((T - .9 - buka) / (K_ / 4))
for b in range(n16):
    t = buka + b * K_ / 4; tenang = santai <= t < akhir
    if b % 4 == 0 and (not tenang or b % 16 == 0): taruh(musik, t, gendang(), .62)
    if b % 8 == 4 and not tenang: taruh(musik, t, tepuk(), .30); taruh(gema, t, tepuk(), .10)
    if not tenang or b % 4 == 2: taruh(musik, t + (.012 if b % 2 else 0), kocok(), [.10, .045, .15, .05][b % 4], .25)
    if b % 2 == 0:
        n = RAMAI[(b // 2) % 16]
        if n is not None and not (tenang and b % 4): s = bonang(nada(n)); taruh(musik, t, s, .21, .18 if b % 4 else -.18); taruh(gema, t, s, .22)
        if (b // 2) % 8 in (0, 3, 6): taruh(musik, t, bas(nada(BAS[(b // 32) % 4]) / 4, .55), .5)
    if b % 32 == 0:
        dd = K_ * 8; tt = w(dd); r = BAS[(b // 32) % 4]; s = sum(np.sin(2*np.pi*nada(r + k)*.5*tt + k) for k in (0, 2, 4)) * np.minimum(1, tt*2) * np.minimum(1, (dd-tt)*2); taruh(musik, t, s, .035)
s = sum(bonang(nada(k), 2) for k in (0, 3, 5, 8)); taruh(musik, T - 1.5, s, .22); taruh(gema, T - 1.5, s, .3)
if A.lagu:
    def baca(f, *saringan): o = subprocess.run(['ffmpeg', '-v', 'error', *f, *saringan, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout; return np.frombuffer(o, '<f4').reshape(-1, 2).astype(float)
    a = A.mulai - buka; L = baca(['-ss', str(a), '-t', str(T), '-i', A.lagu]); L = np.pad(L, ((0, max(0, N - len(L))), (0, 0)))[:N]
    L = np.stack([saring(L[:, c], 60, 12000) for c in (0, 1)], 1)
    # sebelum reff: teredam seperti terdengar dari balik tembok, lalu terbuka penuh di "Kenalin, Kaswar!"
    R = np.stack([saring(L[:, c], 60, 420) for c in (0, 1)], 1); t = np.arange(N) / SR; b = np.clip((t - buka + .03) / .03, 0, 1)[:, None]
    L = R * (1 - b) * 1.15 + L * b
    diam = 1 - np.clip((t - buka + .5) / .12, 0, 1) * (t < buka - .02); L *= diam[:, None] * np.minimum(1, t / .8)[:, None]
    musik[:] = L * .74; gema[:] = 0
# ---- efek ----
def wus(d=.42, naik=True): t = w(d); return saring(derau(d), 300, 5200) * np.sin(np.pi * (t/d) ** (.7 if naik else 1.4)) ** 2
def bel(f, d=.7, k=7): t = w(d); return (np.sin(2*np.pi*f*t) + .5*np.sin(2*np.pi*f*2.01*t) + .3*np.sin(2*np.pi*f*3.9*t)*np.exp(-t*20)) * np.exp(-t*k)
def main(j, t):
    p = rng.uniform(-.3, .3)
    if j == 'ketik': taruh(efek, t, saring(derau(.022), 1500, 8000) * luruh(.022, 230), rng.uniform(.20, .30), p); taruh(efek, t, kayu(rng.uniform(1500, 1900))[:900], .05, p)
    elif j == 'letup': s = sapu(260, 940, .085, .6) * np.sin(np.pi * w(.085) / .085); taruh(efek, t, s, .34, p); taruh(gema, t, s, .1)
    elif j == 'ketuk': taruh(efek, t, kayu(1050), .34); taruh(efek, t + .02, sapu(500, 900, .06) * luruh(.06, 40), .22)
    elif j in ('wus', 'geser'): taruh(efek, t - .06, wus(.4 if j == 'wus' else .26), .18)
    elif j == 'buka': taruh(efek, t - .1, wus(.6), .26); s = np.sin(2*np.pi*(44*w(.9) + 6*(1-np.exp(-w(.9)*14)))) * luruh(.9, 4.5); taruh(efek, t, s, .7)
    elif j == 'laci': taruh(efek, t, saring(derau(.05), 2000, 9000) * luruh(.05, 60), .3); [(taruh(efek, t + .06 + q, bel(f, .9, 6), .15), taruh(gema, t + .06 + q, bel(f, .9, 6), .12)) for q, f in ((0, 2349), (.05, 2960), (.1, 3520))]
    elif j == 'koin': [taruh(efek, t + q, bel(f, .5, 10), .12, p) for q, f in ((0, 2350), (.07, 3130), (.16, 2790))]
    elif j == 'kring': [(taruh(efek, t + i * .16, np.sin(2*np.pi*f*w(.5)) * luruh(.5, 9), .30), taruh(gema, t + i * .16, np.sin(2*np.pi*f*w(.5)) * luruh(.5, 9), .1)) for i, f in enumerate((880, 1175))]
    elif j == 'kirim': taruh(efek, t, sapu(620, 1480, .13, .7) * np.sin(np.pi * w(.13) / .13), .30); taruh(efek, t, wus(.3), .14)
    elif j == 'balas': [taruh(efek, t + i * .1, np.sin(2*np.pi*f*w(.2)) * luruh(.2, 18), .28, -.2) for i, f in enumerate((1175, 988))]
    elif j == 'buk': s = np.sin(2*np.pi*(70*w(.3) + 5*(1-np.exp(-w(.3)*40)))) * luruh(.3, 14); taruh(efek, t + .06, s, .75); taruh(efek, t + .06, saring(derau(.12), 200, 2500) * luruh(.12, 35), .22)
    elif j == 'jatuh': taruh(efek, t, sapu(900, 190, .5, .8) * np.linspace(.3, 1, int(.5*SR)) * .6, .20); main('buk', t + .55)
    elif j == 'jatuhkecil': s = sapu(170, 90, .09) * luruh(.09, 30); taruh(efek, t, s, .34, p); taruh(efek, t, saring(derau(.05), 700, 5000) * luruh(.05, 70), .09, p)
    elif j == 'listrik': t_ = w(.07); taruh(efek, t, np.sign(np.sin(2*np.pi*100*t_)) * saring(derau(.07), 800, 7000) * .5, .20)
    elif j == 'nyala': taruh(efek, t, kayu(500), .35); s = bel(nada(5), 1.2, 4); taruh(efek, t, s, .10); taruh(gema, t, s, .16)
    elif j == 'gesek': taruh(efek, t, wus(.2, False), .22)
    elif j == 'jangkrik':
        for q in np.arange(0, 2.6, .43): t_ = w(.24); s = np.sin(2*np.pi*4350*t_) * np.maximum(0, np.sin(2*np.pi*27*t_)) ** 2 * np.sin(np.pi * t_ / .24); taruh(efek, t + q, s, .075 * (1 - q / 3.2), .45); taruh(efek, t + q + .19, s, .04 * (1 - q / 3.2), -.55)
    elif j == 'kertas': [taruh(efek, t + q, saring(derau(.11), 1800, 9000) * np.sin(np.pi * w(.11) / .11) ** 2, v, .15) for q, v in ((0, .22), (.09, .3), (.2, .16))]
    elif j == 'heran': s = sapu(330 + 90 * (t * 6.6 % 3), 620 + 90 * (t * 6.6 % 3), .2, 1.6) * np.sin(np.pi * w(.2) / .2); taruh(efek, t, s, .22, p); taruh(gema, t, s, .08)
    elif j == 'naik': d = 1.; q = w(d) / d; taruh(efek, t, saring(derau(d), 600, 8000) * q ** 2.6, .26); taruh(efek, t, sapu(147, 587, d, 2) * q ** 2, .16)
    elif j == 'masukbarang': taruh(efek, t, kayu(1050), .3); s = np.sin(2*np.pi*1760*w(.075)) * np.minimum(1, (.075 - w(.075)) * 120) * np.minimum(1, w(.075) * 400); taruh(efek, t + .05, s, .11)
    elif j == 'cetak': [taruh(efek, t + i * .075, saring(derau(.055), 900, 5200) * np.sin(np.pi * w(.055) / .055), .17, .2) for i in range(8)]
    elif j == 'denting': [(taruh(efek, t + q, bel(f, .8, 8), v, -.25), taruh(gema, t + q, bel(f, .8, 8), v)) for q, f, v in ((0, 2960, .16), (.13, 2349, .09))]
    elif j == 'hitung': [taruh(efek, t + 1.15 * (1 - (1 - i / 26) ** .5) * .9, kayu(1200 + i * 26)[:1400], .10 + i * .004) for i in range(26)]
    else: raise SystemExit('bunyi tidak dikenal: ' + j)
for t, j in K['bunyi']: main(j, t)
# ---- ruang, tekan musik saat ada efek, lalu ratakan ----
d = 1.3; I = np.stack([saring(derau(d), 250, 5500) * luruh(d, 5.2) for _ in range(2)], 1) * .035
n = 1 << int(np.ceil(np.log2(N + len(I)))); basah = np.stack([np.fft.irfft(np.fft.rfft(gema[:, c], n) * np.fft.rfft(I[:, c], n), n)[:N] for c in (0, 1)], 1)
t = np.arange(N) / SR
# ---- suara orang ----
# (adegan, detik di adegan, potongan di berkas suara). Potongan lebih dari satu = jeda di tengah kalimat dipendekkan
BARIS = [(0, .15, (.25, 3.18)), (1, .10, (3.5, 6.1)), (2, .08, (6.46, 8.78)), (2, 2.5, (9.07, 11.1)), (3, .12, (11.76, 12.6), (12.8, 14.72)), (4, .33, (15.19, 16.6)), (4, 2.2, (16.86, 18.8)),
         (5, .10, (19.09, 20.9)), (6, .10, (21.19, 23.16)), (7, .20, (23.43, 26.12)), (8, .12, (26.42, 28.42)), (9, .12, (28.69, 30.4)), (10, .15, (30.74, 33.0)), (11, .10, (33.35, 36.66)), (12, .25, (37.06, 40.6))]
orang = np.zeros(N); bicara = np.zeros(N)
if A.vo:
    o = subprocess.run(['ffmpeg', '-v', 'error', '-i', A.vo, '-af', f'aresample={SR},highpass=f=80,equalizer=f=260:t=q:w=1:g=-1.5,equalizer=f=3600:t=q:w=1:g=2.5,acompressor=threshold=-26dB:ratio=3:attack=6:release=110:makeup=8dB,alimiter=limit=0.7:level=false', '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout; V = np.frombuffer(o, '<f4').astype(float)
    for i, geser, *potong in BARIS:
        x0 = mulai[i] + geser
        for a, b in potong:
            s = V[int(a * SR):int(b * SR)].copy(); e = 700; s[:e] *= np.linspace(0, 1, e); s[-e * 3:] *= np.linspace(1, 0, e * 3); q = int(x0 * SR); orang[q:q + len(s)] += s; bicara[q:q + len(s)] = 1; x0 += b - a
    h = int(.16 * SR); bicara = np.clip(rata(rata(bicara, h), h), 0, 1)
# ---- timbang ----
tekan = rata(np.abs(efek).max(1), 2205); musik *= (1 - np.minimum(.4, tekan * 2.4))[:, None]
if A.vo: x = musik * (.2 - .09 * bicara)[:, None] + basah * (.75 - .3 * bicara)[:, None] + efek * (.6 - .24 * bicara)[:, None] + orang[:, None] * 1.
else: x = musik * .8 + basah + efek * .85
e = int(1.3 * SR); n_ = int(K['total'] * SR); x = x[:n_]; x[-e:] *= np.linspace(1, 0, e)[:, None] ** 1.3; x = np.tanh(x * (1. if A.vo else 1.25)); x *= .8 / np.abs(x).max()
f = wave.open(A.keluar, 'wb'); f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x * 32767).astype('<i2').tobytes()); f.close()
if A.vo: r = lambda s, m: 20 * np.log10(np.sqrt((s[m] ** 2).mean()) + 1e-9); m = bicara[:n_] > .9; g = musik[:n_].mean(1) * (.2 - .09 * bicara[:n_]); print('saat bicara: orang %.1f dB, musik %.1f dB, efek %.1f dB; saat diam: musik %.1f dB' % (r(orang[:n_], m), r(g, m), r(efek[:n_].mean(1) * .36, m), r(g, bicara[:n_] < .1)))
