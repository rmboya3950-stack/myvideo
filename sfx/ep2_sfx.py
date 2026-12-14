import math, os, random, struct, wave

SR = 44100
buf = [0.0] * (SR * 30)
random.seed(2)

def tone(frame, dur, f0, f1=None, vol=0.4, kind="sine", vib=0, decay=2.0):
    f1 = f0 if f1 is None else f1
    start, n, ph = int(frame / 60 * SR), int(dur * SR), 0.0
    for i in range(n):
        if start + i >= len(buf):
            break
        p = i / n
        f = f0 + (f1 - f0) * p + vib * math.sin(2 * math.pi * 14 * i / SR)
        ph += 2 * math.pi * f / SR
        s = math.sin(ph)
        if kind == "square":
            s = 0.5 if s > 0 else -0.5
        env = min(1, i / 200) * (1 - p) ** decay
        buf[start + i] += s * env * vol

def noise(frame, dur, vol=0.3, smooth=0.3, swell=False):
    start, n, last = int(frame / 60 * SR), int(dur * SR), 0.0
    for i in range(n):
        if start + i >= len(buf):
            break
        p = i / n
        last += smooth * (random.uniform(-1, 1) - last)
        env = math.sin(math.pi * p) if swell else min(1, i / 200) * (1 - p) ** 2
        buf[start + i] += last * env * vol

# 0-4s: tiptoe xylophone, 3 plops, cheeky pop
for k, fr in enumerate(range(0, 90, 16)):
    n = [523, 659, 587, 784, 659, 880][k]
    tone(fr, 0.22, n, vol=0.35, decay=4)
    tone(fr, 0.08, n * 3, vol=0.12, decay=4)
for fr in (118, 142, 166):
    tone(fr, 0.14, 900, 250, vol=0.55)
tone(196, 0.12, 250, 1300, vol=0.6)
# 4-10s: slurp, pause, whistle, boing
noise(262, 1.1, 0.7, 0.45, True)
tone(262, 1.1, 250, 700, vol=0.15, vib=90, decay=0.5)
tone(420, 1.3, 1500, 2100, vol=0.18, vib=30, decay=0.4)
noise(420, 2.0, 0.25, 0.8, True)
tone(480, 0.9, 140, 620, vol=0.5, vib=80)
tone(560, 0.3, 120, 50, vol=0.7)
# 10-18s: footsteps, gulps, fire
for fr in range(600, 846, 11):
    noise(fr, 0.07, 0.8, 0.15)
    tone(fr, 0.07, 160, 80, vol=0.35)
for fr in (895, 912, 929, 946, 963):
    tone(fr, 0.14, 180, 420, vol=0.55)
noise(990, 1.5, 1.3, 0.09)
noise(990, 1.2, 0.35, 0.5, True)
tone(990, 1.2, 110, 50, vol=0.4, kind="square", vib=25)
# 18-25s: laughter, slip, swirl, bottle gulps
for fr in range(1092, 1250, 16):
    tone(fr, 0.16, 520, 380, vol=0.25, kind="square", vib=20)
tone(1320, 0.5, 300, 1900, vol=0.4, decay=0.7)
tone(1345, 0.8, 800, 500, vol=0.25, vib=350, decay=0.8)
tone(1380, 0.3, 130, 45, vol=0.8)
for fr in range(1422, 1496, 14):
    tone(fr, 0.18, 150, 480, vol=0.6)
# 25-30s: rocket, BONK, birds, fall, milk
noise(1505, 0.45, 0.9, 0.35, True)
tone(1505, 0.42, 200, 1600, vol=0.3, decay=0.5)
tone(1530, 0.6, 190, 110, vol=0.9, decay=3)
tone(1530, 0.25, 520, 430, vol=0.4, decay=4)
noise(1530, 0.12, 0.9, 0.5)
for fr in range(1545, 1665, 14):
    tone(fr, 0.09, 2300, 3300, vol=0.18)
    tone(fr + 6, 0.08, 3100, 2500, vol=0.14)
tone(1575, 1.05, 1700, 250, vol=0.35, decay=0.3)
tone(1640, 0.35, 110, 45, vol=0.8)
noise(1680, 1.0, 0.55, 0.4, True)
tone(1680, 1.0, 300, 560, vol=0.12, vib=80, decay=0.5)
for fr, n in ((1750, 659), (1760, 880), (1770, 1046)):
    tone(fr, 0.4, n, vol=0.25, decay=3)

os.makedirs("public", exist_ok=True)
with wave.open("public/ep2_sfx.wav", "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, s)) * 30000)) for s in buf))
print("public/ep2_sfx.wav ready")
