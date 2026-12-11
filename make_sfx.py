import math, random, wave, array, os, sys

SR = 44100
DUR = 15
N = SR * DUR
TAU = 2 * math.pi
buf = [0.0] * N
random.seed(7)

BONK_T = 9.2  # BONK ka time yahan badal sakte hain

def ad(p, a=0.1, k=2.0):
    return p / a if p < a else ((1 - p) / (1 - a)) ** k

def put(t0, samples, gain=1.0):
    i0 = int(t0 * SR)
    for k, v in enumerate(samples):
        j = i0 + k
        if 0 <= j < N:
            buf[j] += v * gain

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

def noise(dur, a_fn, lp_fn=None):
    n = int(dur * SR)
    out = [0.0] * n
    y = 0.0
    for i in range(n):
        p = i / n
        x = random.uniform(-1, 1)
        if lp_fn:
            y += lp_fn(p) * (x - y)
            x = y
        out[i] = x * a_fn(p)
    return out

# ---- chai slurp ----
def slurp(t0, dur):
    put(t0, sweep(dur, lambda p: 300 + 650 * p + 70 * math.sin(p * TAU * 8),
                  lambda p: 0.35 * ad(p, 0.25, 1.4), (1, 0.5, 0.25)))
    put(t0, noise(dur, lambda p: 0.9 * ad(p, 0.1, 1.2) * (0.55 + 0.45 * math.sin(p * TAU * 16)),
                  lambda p: 0.3), 0.6)

slurp(0.55, 0.85)
slurp(1.55, 0.9)

# ---- tiptoe pluck + snicker (3.0 - 5.5) ----
notes = [330, 392, 330, 392, 440, 392, 330, 294, 330]
for k, f in enumerate(notes):
    t = 3.0 + k * 0.3
    put(t, sweep(0.16, lambda p, f=f: f, lambda p: 0.4 * (1 - p) ** 3, (1, 0.4)))
    put(t, noise(0.04, lambda p: (1 - p) ** 3, lambda p: 0.3), 0.25)

for g in range(3):
    for k in range(4):
        tt = 3.85 + g * 0.52 + k * 0.11
        f0 = 640 - g * 30 - k * 15
        put(tt, sweep(0.09, lambda p, f0=f0: f0 * (1 - 0.15 * p),
                      lambda p: ad(p, 0.2, 1.3), (1, 0.8, 0.6, 0.45, 0.3, 0.2)), 0.12)
        put(tt, noise(0.09, lambda p: ad(p, 0.2, 1.3), lambda p: 0.5), 0.05)

# ---- whoosh + drumroll (6.0 - 8.5) ----
def whoosh(t0, dur, g):
    put(t0, noise(dur, lambda p: math.sin(math.pi * p), lambda p: 0.04 + 0.5 * p), g)

whoosh(6.3, 0.5, 1.2)
put(6.0, sweep(2.4, lambda p: 50 + 40 * p, lambda p: 0.5 * p * p, (1, 0.5)), 0.5)
t = 6.0
i = 0
while t < 8.4:
    prog = (t - 6.0) / 2.4
    g = 0.12 + 0.5 * prog
    put(t, noise(0.06, lambda p: (1 - p) ** 2.5, lambda p: 0.55 if i % 2 else 0.35), g)
    if i % 4 == 0:
        put(t, sweep(0.12, lambda p: 150 - 40 * p, lambda p: (1 - p) ** 2, (1,)), 0.25 * (0.4 + prog))
    t += 0.15 - 0.11 * prog
    i += 1
put(8.4, noise(0.6, lambda p: (1 - p) ** 2, lambda p: 0.9), 0.35)
whoosh(BONK_T - 0.2, 0.2, 1.2)

# ---- BONK ----
put(BONK_T, sweep(0.35, lambda p: 160 + 640 * (1 - p) ** 3,
                  lambda p: 0.9 * (1 - p) ** 2.2, (1, 0.3, 0.15)), 0.7)
put(BONK_T, noise(0.03, lambda p: (1 - p) ** 2, lambda p: 0.8), 0.6)
put(BONK_T + 0.05, sweep(0.5, lambda p: 300 + 100 * math.sin(p * TAU * 10) * (1 - p),
                         lambda p: (1 - p) ** 2, (1, 0.3)), 0.25)

# ---- dizzy birds (9.5 - 12.0) ----
t = 9.5
n = 0
while t < 11.9:
    fade = max(0.2, 1 - (t - 9.5) / 3.5)
    b = random.uniform(2200, 3000)
    if n % 2 == 0:
        for k in range(3):
            put(t + k * 0.09, sweep(0.07, lambda p, b=b: b * (1 + 0.5 * p),
                                    lambda p: math.sin(math.pi * p)), 0.18 * fade)
    else:
        put(t, sweep(0.22, lambda p, b=b: b + 500 * math.sin(p * TAU * 12),
                     lambda p: math.sin(math.pi * p), (1, 0.2)), 0.18 * fade)
    t += 0.5 + random.uniform(0, 0.1)
    n += 1

# ---- THUD (12.2) + chhota bounce ----
def thud(t0, g):
    put(t0, sweep(0.45, lambda p: 110 - 70 * p, lambda p: (1 - p) ** 2, (1, 0.3)), g)
    put(t0, noise(0.15, lambda p: (1 - p) ** 2, lambda p: 0.08), g * 1.2)

thud(12.2, 0.6)
thud(12.55, 0.25)

# ---- wapas chai slurp ----
slurp(13.5, 0.9)
slurp(14.3, 0.6)

# ---- normalize + save ----
peak = max(abs(v) for v in buf) or 1.0
k = 0.9 / peak
pcm = array.array('h', (int(max(-1.0, min(1.0, v * k)) * 32767) for v in buf))
out = sys.argv[1] if len(sys.argv) > 1 else 'out/sfx.wav'
os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
w = wave.open(out, 'wb')
w.setnchannels(1)
w.setsampwidth(2)
w.setframerate(SR)
w.writeframes(pcm.tobytes())
w.close()
print('saved', out)
