import math, random, wave, array, os, sys

SR = 44100
DUR = 15
N = SR * DUR
TAU = 2 * math.pi
buf = [0.0] * N
random.seed(11)
HIT = 9.2

def put(t0, s, g=1.0):
    i0 = int(t0 * SR)
    for k, v in enumerate(s):
        j = i0 + k
        if 0 <= j < N:
            buf[j] += v * g

def sweep(dur, f_fn, a_fn, harm=(1.0,)):
    n = int(dur * SR)
    out = [0.0] * n
    ph = 0.0
    for i in range(n):
        p = i / n
        ph += TAU * f_fn(p) / SR
        s = 0.0
        for h, w in enumerate(harm, 1):
            s += w * math.sin(ph * h)
        out[i] = s * a_fn(p)
    return out

def modal(dur, modes):
    n = int(dur * SR)
    out = [0.0] * n
    for f, a, d in modes:
        w = TAU * f / SR
        dec = math.exp(-d / SR)
        env = a
        for i in range(n):
            out[i] += env * math.sin(w * i)
            env *= dec
    return out

def fnoise(dur, fc_fn, q, a_fn, mode='band'):
    n = int(dur * SR)
    out = [0.0] * n
    low = band = 0.0
    for i in range(n):
        p = i / n
        fc = min(fc_fn(p), SR / 6.5)
        f = 2 * math.sin(math.pi * fc / SR)
        x = random.uniform(-1, 1)
        low += f * band
        high = x - low - q * band
        band += f * high
        v = band * q if mode == 'band' else high
        out[i] = v * a_fn(p)
    return out

def vowel(dur, f0_fn, formants, a_fn):
    n = int(dur * SR)
    out = [0.0] * n
    ph = 0.0
    st = [[0.0, 0.0] for _ in formants]
    for i in range(n):
        p = i / n
        ph += f0_fn(p) / SR
        ph -= math.floor(ph)
        x = 2 * ph - 1
        s = 0.0
        for k, (fc, q) in enumerate(formants):
            f = 2 * math.sin(math.pi * fc / SR)
            low, band = st[k]
            low += f * band
            high = x - low - q * band
            band += f * high
            st[k] = [low, band]
            s += band * q
        out[i] = s * a_fn(p)
    return out

# ---------- sound building blocks ----------
def slurp(t0, dur, g=1.0):
    put(t0, fnoise(dur, lambda p: 500 + 1700 * p ** 1.3, 0.18,
                   lambda p: (math.sin(math.pi * min(1.0, p * 1.05)) ** 0.8) * (0.7 + 0.3 * math.sin(p * TAU * 9))), 1.4 * g)
    for _ in range(8):
        tb = t0 + random.uniform(0.05, dur * 0.85)
        f0 = random.uniform(250, 600)
        put(tb, sweep(0.05, lambda p, f0=f0: f0 * (1 + 1.5 * p), lambda p: math.sin(math.pi * p) ** 1.5), 0.12 * g)
    put(t0 + dur - 0.04, sweep(0.03, lambda p: 900 - 500 * p, lambda p: (1 - p) ** 2), 0.25 * g)
    put(t0 + dur - 0.04, fnoise(0.015, lambda p: 3000, 0.4, lambda p: (1 - p) ** 2), 0.3 * g)
    put(t0 + dur + 0.05, sweep(0.14, lambda p: 190 - 90 * p, lambda p: math.sin(math.pi * p) ** 1.2, (1, 0.4)), 0.35 * g)

def xylo(t0, f, g=0.5):
    put(t0, modal(0.5, [(f, 1.0, 9), (f * 3.0, 0.45, 18), (f * 6.1, 0.2, 30)]), g)
    put(t0, fnoise(0.012, lambda p: 3500, 0.5, lambda p: (1 - p) ** 2), g * 0.5)

def heh(t0, f0, g):
    put(t0, fnoise(0.03, lambda p: 2500, 0.5, lambda p: math.sin(math.pi * p)), g * 0.4)
    put(t0 + 0.02, vowel(0.09, lambda p: f0 * (1 - 0.08 * p), [(600, 0.12), (1700, 0.15)],
                         lambda p: math.sin(math.pi * p) ** 0.7), g)

def whoosh(t0, dur, g, hi=2800):
    put(t0, fnoise(dur, lambda p: 300 + hi * math.sin(math.pi * p), 0.25, lambda p: math.sin(math.pi * p) ** 1.5), g)

def boing(t0, dur, f0, g):
    put(t0, sweep(dur, lambda p: f0 * (0.6 + 0.5 * (1 - p)) * (1 + 0.35 * math.sin(p * TAU * 4.5) * (1 - p)),
                  lambda p: (1 - p) ** 1.4 * min(1.0, p * 40), (1, 0.5, 0.25)), g)

def snare(t0, g, pitch=190):
    put(t0, fnoise(0.07, lambda p: 2600, 0.35, lambda p: (1 - p) ** 2.2), g)
    put(t0, sweep(0.06, lambda p: pitch * (1.4 - 0.4 * p), lambda p: (1 - p) ** 2.5), 0.5 * g)

def scurry(a, b):
    t = a
    while t < b:
        put(t, fnoise(0.008, lambda p: 5000, 0.5, lambda p: (1 - p) ** 2), 0.08)
        t += 0.045 + random.uniform(0, 0.02)

def bonk(t0, g=1.0):
    put(t0, modal(0.6, [(310, 1.0, 22), (780, 0.7, 30), (1350, 0.45, 45), (2100, 0.25, 70)]), 0.9 * g)
    put(t0, sweep(0.22, lambda p: 520 * (1 - p) ** 3 + 170, lambda p: (1 - p) ** 2.4, (1, 0.35)), 0.8 * g)
    put(t0, fnoise(0.02, lambda p: 1800, 0.4, lambda p: (1 - p) ** 2), 1.2 * g)
    put(t0, fnoise(0.05, lambda p: 900, 0.6, lambda p: (1 - p) ** 3), 0.5 * g)
    put(t0, sweep(0.35, lambda p: 45 + 90 * (1 - p) ** 4, lambda p: (1 - p) ** 1.8 * min(1.0, p * 60)), 1.1 * g)
    put(t0 + 0.02, sweep(0.5, lambda p: 1800, lambda p: (1 - p) ** 3), 0.1 * g)

def thud(t0, g):
    put(t0, sweep(0.5, lambda p: 38 + 85 * (1 - p) ** 5, lambda p: (1 - p) ** 1.7 * min(1.0, p * 80)), 1.2 * g)
    put(t0, fnoise(0.12, lambda p: 380, 0.5, lambda p: (1 - p) ** 2.2), 0.9 * g)
    put(t0, fnoise(0.35, lambda p: 1400 - 1000 * p, 0.8, lambda p: (1 - p) ** 3), 0.25 * g)

def slide_whistle(t0, dur, fa, fb, g, vib=6):
    def fr(p):
        return fa * (fb / fa) ** (p ** 0.9) * (1 + 0.012 * math.sin(p * TAU * vib * dur))
    put(t0, sweep(dur, fr, lambda p: min(1.0, p * 12) * min(1.0, (1 - p) * 8) * 0.9, (1, 0.12)), g)
    put(t0, fnoise(dur, fr, 0.3, lambda p: 0.25 * min(1.0, p * 12) * min(1.0, (1 - p) * 8)), g)

def chirp(t0, f0, dur, g, sw=0.3, vib=0):
    put(t0, sweep(dur, lambda p: f0 * (1 + sw * p + (0.08 * math.sin(p * dur * TAU * vib) if vib else 0)),
                  lambda p: (math.sin(math.pi * p) ** 0.7) * (0.75 + 0.25 * math.sin(p * TAU * 6)), (1, 0.3)), g)

# ---------- timeline ----------
# chai slurp
slurp(0.55, 0.85)
slurp(1.55, 0.9)

# tiptoe xylophone + spider scurry
mel = [523, 659, 784, 659, 523, 659, 880, 784]
for i, fq_ in enumerate(mel):
    xylo(3.0 + i * 0.19, fq_, 0.45)
scurry(3.0, 4.5)

# snicker
for i in range(6):
    heh(3.8 + i * 0.14, 420 + 15 * (i % 2), 0.28)
for i in range(6):
    heh(4.95 + i * 0.14, 400 + 15 * (i % 2), 0.22)

# Dadi startle (4.6)
put(4.6, sweep(0.22, lambda p: 500 + 1500 * p ** 0.8, lambda p: math.sin(math.pi * min(1.0, p * 1.2)), (1, 0.4)), 0.45)
put(4.55, fnoise(0.2, lambda p: 1500 + 2500 * p, 0.3, lambda p: math.sin(math.pi * p)), 0.5)
boing(4.65, 0.4, 420, 0.35)

# foot lift + chappal grab
whoosh(6.0, 0.35, 0.5, 1800)
put(6.7, fnoise(0.03, lambda p: 1200, 0.5, lambda p: (1 - p) ** 2), 0.7)
put(6.7, sweep(0.08, lambda p: 500 - 250 * p, lambda p: (1 - p) ** 2), 0.4)

# drumroll + cymbal swell + rumble
put(6.1, fnoise(2.4, lambda p: 6000, 0.5, lambda p: p ** 2.2, 'high'), 0.16)
put(6.0, sweep(2.5, lambda p: 48 + 30 * p, lambda p: 0.3 * p * p, (1, 0.4)), 1.0)
t = 6.05
i = 0
while t < 8.55:
    pr = (t - 6.05) / 2.5
    g = (0.12 + 0.6 * pr * pr + (0.08 if i % 2 else 0)) * (0.8 + 0.4 * random.random())
    snare(t, g)
    t += 0.14 - 0.105 * pr
    i += 1

# wind-up + swing + spider jump
whoosh(8.65, 0.3, 0.6, 2200)
boing(8.95, 0.35, 520, 0.4)
whoosh(8.95, 0.25, 1.0, 3600)

# BONK
bonk(HIT)
for k_, ff in enumerate([2093, 2637, 3136]):
    put(HIT + 0.15 + k_ * 0.07, sweep(0.35, lambda p, ff=ff: ff, lambda p: (1 - p) ** 3 * min(1.0, p * 40)), 0.07)
scurry(9.3, 11.2)

# dizzy birds
t = 9.5
n = 0
while t < 11.95:
    fade = max(0.25, 1 - (t - 9.5) / 3.2)
    if n % 3 == 0:
        base = random.uniform(3200, 3700)
        for k_ in range(3):
            chirp(t + k_ * 0.1, base * (1 + 0.08 * k_), 0.07, 0.2 * fade, 0.5)
    elif n % 3 == 1:
        chirp(t, random.uniform(4200, 4800), 0.26, 0.2 * fade, 0.15, 30)
    else:
        chirp(t, random.uniform(2800, 3300), 0.14, 0.22 * fade, -0.35)
    t += 0.38 + random.uniform(0, 0.1)
    n += 1

# fall: slide whistle + THUD + bounce
slide_whistle(11.85, 0.35, 2000, 300, 0.45, 5)
thud(12.2, 0.9)
thud(12.55, 0.3)

# chai wapas
slurp(13.5, 0.9)
slurp(14.3, 0.6)

# ---------- master ----------
out = buf[:]
for d, gn in ((int(0.061 * SR), 0.12), (int(0.113 * SR), 0.07)):
    for i in range(d, N):
        out[i] += buf[i - d] * gn
peak = max(abs(v) for v in out) or 1.0
k = 1.0 / peak
pcm = array.array('h', (int(math.tanh(1.5 * v * k) / math.tanh(1.5) * 0.92 * 32767) for v in out))
path = sys.argv[1] if len(sys.argv) > 1 else 'out/sfx.wav'
os.makedirs(os.path.dirname(path) or '.', exist_ok=True)
w = wave.open(path, 'wb')
w.setnchannels(1)
w.setsampwidth(2)
w.setframerate(SR)
w.writeframes(pcm.tobytes())
w.close()
print('saved', path)
