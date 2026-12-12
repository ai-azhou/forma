"""Forma / Aperture. A 30-bar score, 4/4, 120 BPM, 50 fps.
Python 3 with NumPy, SciPy and FFmpeg. All instruments are synthesized.
The V5 instrument rack is included here so this session can run on its own.
Cue time is in seconds. At 50 fps, one quarter note lasts exactly 25 frames.
"""

import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import butter, lfilter, oaconvolve, sosfilt

ROOT = Path(__file__).parent
SR = 48000
N = 60 * SR
TAU = 2 * np.pi
rng = np.random.default_rng(1205006)
music, room, fx, air = [np.zeros((N, 2), np.float32) for _ in range(4)]
pulse = np.ones(N, np.float32)


def seconds(d):
    return np.arange(round(d * SR), dtype=np.float64) / SR


def hz(note):
    return 440 * 2 ** ((note - 69) / 12)


def gate(t, duration):
    p = np.clip(t / duration, 0, 1)
    return p * p * (3 - 2 * p)


def envelope(t, attack, decay):
    return gate(t, attack) * np.exp(-t / decay) * gate(t[-1] - t, min(0.065, t[-1] * 0.26))


def filtered(x, freq, mode="bandpass", order=2):
    return sosfilt(butter(order, freq, btype=mode, fs=SR, output="sos"), x, axis=0)


def noise(t, lo, hi):
    y = filtered(rng.standard_normal(t.size), (lo, hi))
    return y / (np.std(y) + 0.00001)


def put(at, source, gain, pan=0.0, send=0.3, effect=False):
    """Equal-power pan, separate early and late room sends. at is absolute film time."""
    start = round(at * SR)
    i, j = max(0, -start), min(len(source), N - start)
    if i >= j:
        return
    dest = slice(start + i, start + j)
    wet, dry = (air, fx) if effect else (room, music)
    mono = np.asarray(source[i:j], np.float32) * gain
    p = pan if np.isscalar(pan) else pan[i:j]
    for ch, sign in enumerate((-1, 1)):
        signal = mono * np.sqrt(0.5 + sign * p * 0.49)
        dry[dest, ch] += signal
        if send:
            wet[dest, ch] += signal * send


def felt(at, note, v=0.14, sustain=1.7, pan=0, reverse=False, effect=False):
    """Two slightly inharmonic strings, felt and soundboard noise, hand damping."""
    t = seconds(sustain)
    f = hz(note)
    x = np.zeros_like(t)
    for k, w in enumerate((1.0, 0.48, 0.28, 0.16, 0.085, 0.048, 0.017, 0.013, 0.007), 1):
        if k * f > 14800:
            break
        p = TAU * (k * f * np.sqrt(1 + 0.000136 * k * k)) * t
        detune = 1 + 0.00078 * np.cos(0.83 * k + 0.21 * note)
        # Rapid attenuation of high partials gives a soft bloom behind the hammer.
        x += w * (np.sin(p) + 0.58 * np.sin(p * detune + 0.43)) * np.exp(-t * (0.29 + k * 0.99))
    x *= gate(t, 0.004) * gate(t[-1] - t, min(0.55, sustain * 0.6))
    x += noise(t, 470, 3020) * 0.086 * envelope(t, 0.0007, 0.019)
    x += noise(t, 140, 537) * 0.16 * envelope(t, 0.002, 0.038)
    if reverse:
        put(at - sustain, x[::-1], v, pan, 0.61, effect)
    else:
        put(at, x, v, pan, 0.72, effect)
        put(at + 0.033, filtered(x, 2100, "low"), v * 0.14, -pan, 0.5, effect)


def phrase(notes, length=1.9, lift=1):
    for at, n, level in notes:
        felt(at, n, level * lift, length * rng.uniform(0.83, 1.2), np.clip((n - 61) / 32, -0.65, 0.65))


def bowed(at, d, note, volume, pan, attack, brass=False):
    # A narrow, staggered desk of independently breathing players. Sample a
    # pre-integrated overtone table at the continuous pitch of each bow.
    t = seconds(d)
    base = hz(note)
    partials = min(14, int(15000 / base))
    phase = np.linspace(0, TAU, 4097)
    table = np.zeros_like(phase)
    for k in range(1, partials + 1):
        weight = k ** (-1.19 if brass else -1.47)
        weight *= 1 + 0.35 * np.exp(-(((k * base - 1200) / 500) ** 2))
        table += weight * np.sin(k * phase + (0.17 * k if brass else rng.uniform(-1.6, 1.6)))
    if brass:
        table = np.tanh(table * 1.54)
    for i, offset in enumerate([-0.0034, 0.00021, 0.00316]):
        speed = rng.uniform(4.33, 5.38)
        cc = rng.random() * TAU
        p = t * base * (1 + offset)
        p += 0.000062 * base * np.sin(TAU * speed * t + cc) * gate(t, 0.44)
        p += 0.00015 * base * np.sin(TAU * 0.67 * t + cc)
        p -= (0.00032 if brass else 0.00016) * base * gate(t, 0.088)
        idx = np.mod(p + 0.447 * i, 1.0) * 4096
        ix = idx.astype(np.int32)
        s = table[ix] + (table[ix + 1] - table[ix]) * (idx - ix)
        s *= 0.87 + 0.13 * np.sin(TAU * 0.64 * t + cc)
        s += 0.014 * noise(t, 950, 3240)
        s *= gate(t, attack * rng.uniform(0.88, 1.25)) * gate(d - t, min(0.62, d * 0.35))
        put(at + rng.uniform(-0.008, 0.023), s, volume * 0.52, pan * 0.66 + (i - 1) * 0.34, 0.52)


def harmony(at, d, notes, v=0.11, swell=0.56, brass=False):
    for i, note in enumerate(notes):
        bowed(
            at,
            d,
            note,
            v * (0.86 if i == 0 else 1) * (1 - 0.055 * i),
            (-0.54, 0.28, -0.32, 0.61, 0.24, -0.18, 0.45)[i],
            swell,
            brass,
        )


def low(at, note, d, v=0.3, rise=0.035):
    t = seconds(d)
    a = TAU * (hz(note) * t + 0.097 * (1 - np.exp(-32 * t)))
    body = np.sin(a) + 0.34 * np.sin(2 * a + 0.45) + 0.13 * np.sin(3 * a + 0.66)
    x = np.tanh(1.3 * body) * gate(t, rise) * gate(d - t, min(0.42, d * 0.26))
    put(at, x * (0.77 + 0.23 * np.exp(-3 * t)), v, 0, 0.052)


def bowStroke(at, n, v, duration=0.37, pan=-0.25):
    t = seconds(duration)
    a = TAU * hz(n) * (t + 0.00025 * (1 - np.exp(-26 * t)))
    x = np.sin(a) + 0.65 * np.sin(2.001 * a) + 0.23 * np.sin(3.004 * a + 0.34)
    x += (0.44 * np.sin(4 * a) + 0.19 * np.sin(6 * a)) * np.exp(-16 * t)
    x += 0.091 * noise(t, 730, 2510) * np.exp(-23 * t)
    put(at - 0.015, x * envelope(t, 0.031, 0.151), v, pan, 0.44)


def drum(at, n=30, v=0.52, d=0.5, deep=False, pan=0):
    """Low drumskin plus a sympathetic hoop resonance and a dry beater."""
    t = seconds(d)
    rise = 0.004 if deep else 0.0017
    a = TAU * (hz(n) * t + 2.36 * (1 - np.exp(-t / 0.041)) + 0.42 * (1 - np.exp(-t / 0.003)))
    x = np.tanh(1.29 * np.sin(a) + 0.26 * np.cos(1.497 * a) + 0.14 * np.sin(2.16 * a))
    x *= envelope(t, rise, 0.47 if deep else 0.125)
    x += 0.37 * noise(t, 90, 376) * envelope(t, 0.002, 0.101 if deep else 0.048)
    x += 0.15 * noise(t, 1380, 6390) * envelope(t, 0.0004, 0.009)
    put(at, x, v, pan, 0.38 if deep else 0.13)
    i, j = int(at * SR), min(N, int(at * SR) + t.size)
    pulse[i:j] *= 1 - 0.095 * np.exp(-t[: j - i] * 8.5)
    if deep:
        put(at + 0.032, noise(t, 79, 860) * envelope(t, 0.021, 0.52), v * 0.26, -0.38, 0.69)
        put(at + 0.04, noise(t, 108, 1212) * envelope(t, 0.027, 0.47), v * 0.23, 0.35, 0.71)


def brush(at, level, pan=0.18, long=False):
    t = seconds(0.45)
    x = noise(t, 2900, 11000) * envelope(t, 0.001, 0.078 if long else 0.024)
    if long:
        x += 0.71 * noise(t, 570, 3200) * envelope(t, 0.002, 0.053)
        x += 0.81 * np.sin(TAU * 187 * t) * envelope(t, 0.002, 0.051)
    put(at, x, level, pan, 0.33)


def sweep(at, d, amount, pan=0.66, lowcut=150, upper=3900, effect=True):
    """Cloth and air, with independent dark and bright layers at different speeds."""
    t = seconds(d * 1.59)
    z = t / d - 1.0
    dark = noise(t, lowcut, max(1.2 * lowcut, min(upper * 0.54, 910)))
    top = noise(t, upper * 0.48, upper)
    x = dark * np.exp(-np.abs(z + 0.017) * 5.67)
    x += 0.32 * top * np.exp(-np.abs(z - 0.023) * 9.9)
    put(
        at - d,
        x * gate(t, 0.12 * d) * gate(t[-1] - t, 0.13 * d),
        amount,
        np.tanh(z * 3.5) * pan,
        0.53,
        effect,
    )


def key(at, amount=0.16, pitch=1, pan=0, heavy=False):
    """Short broadband switch impulse, machined housing modes, spring return."""
    t = seconds(0.273)
    a = TAU * pitch * t
    x = 0.57 * noise(t, 1300, 8450) * envelope(t, 0.00018, 0.0048)
    x += (0.72 * np.sin(396 * a) + 0.38 * np.sin(717 * a)) * envelope(t, 0.00032, 0.014)
    x += 0.41 * (np.sin(2986 * a) + 0.49 * np.sin(4412 * a)) * envelope(t, 0.00021, 0.006)
    x += 0.64 * noise(t, 140, 1110) * envelope(t, 0.00044, 0.016)
    put(at, x, amount, pan, 0.22, True)
    if heavy:
        y = noise(t, 98, 502) * envelope(t, 0.002, 0.042) + np.sin(a * 215) * envelope(t, 0.0012, 0.054)
        put(at + 0.0098, y, amount * 0.77, pan, 0.23, True)
        put(at + 0.024, x, amount * 0.56, -pan, 0.21, True)
    put(at + (0.118 if heavy else 0.053) + rng.uniform(-0.012, 0.013), x, amount * 0.37, pan, 0.33, True)


def lock(at, n, v, pan):
    """Damped glass partials, dropping below the edit before the next cut."""
    t = seconds(0.695)
    p = TAU * hz(n) * t
    x = np.sin(p) + 0.29 * np.sin(2.756 * p) * np.exp(-t * 15) + 0.121 * np.sin(5.19 * p) * np.exp(-t * 44)
    x += 0.095 * noise(t, 1200, 5900) * np.exp(-t * 56)
    put(at, x * envelope(t, 0.0019, 0.134), v, pan, 0.69, True)


def space(send, duration, cutoff, start):
    # Two independent decays, with binaural early reflections and darkening tails.
    t = seconds(duration)
    out = np.zeros_like(send)
    for c in [0, 1]:
        field = noise(t, 164, cutoff) * np.exp(-7.5 * t / duration)
        field += noise(t, 390, 11370) * 0.38 * np.exp(-13 * t / duration)
        field *= gate(t - start, 0.051)
        field *= 0.68 / np.sqrt(np.sum(field**2))
        for dt, g in [(0.012, 0.122), (0.021, -0.121), (0.046, 0.141), (0.056, 0.083)]:
            field[int((start + dt + rng.uniform(-0.004, 0.004)) * SR)] += g
        out[:, c] = oaconvolve(0.68 * send[:, c] + 0.32 * send[:, 1 - c], field, mode="full")[:N]
    return out


def integrated(x):
    # K weighting and gated 400 ms blocks at a fixed 48 kHz.
    a = lfilter(
        [1.53512485958697, -2.69169618940638, 1.19839281085285],
        [1, -1.69065929318241, 0.73248077421585],
        x,
        axis=0,
    )
    a = lfilter([1, -2, 1], [1, -1.99004745483398, 0.99007225036621], a, axis=0)
    blocks = np.sum(a.reshape(-1, SR // 10, 2) ** 2, axis=(1, 2)) / (SR // 10)
    e = np.convolve(blocks, np.ones(4) * 0.25, "valid")
    e = e[e > 10 ** ((-70 + 0.691) / 10)]
    return -0.691 + 10 * np.log10(np.mean(e[e > np.mean(e) * 0.1]))


BEAT = 0.5


def lacquer(at, note, velocity=0.114, pan=0, linger=1.49):
    """Damped steel over a resonating wooden plate. The two lengths beat slowly."""
    t = seconds(linger)
    f = hz(note)
    x = np.zeros_like(t)
    for ratio, amp, life in [
        (1, 0.72, 0.59),
        (1.0027, 0.44, 0.32),
        (2.001, 0.55, 0.23),
        (3.004, 0.23, 0.17),
        (4.153, 0.105, 0.088),
        (5.465, 0.055, 0.063),
        (7.71, 0.023, 0.042),
    ]:
        x += amp * np.sin(TAU * f * ratio * t + 0.107) * np.exp(-t / life)
    x *= gate(t, 0.008) * gate(linger - t, 0.18)
    x += 0.061 * noise(t, 870, 5300) * envelope(t, 0.0025, 0.011)
    x += 0.16 * noise(t, 163, 637) * envelope(t, 0.003, 0.041)
    put(at, x, velocity, pan, 0.59)
    # Filtered dotted-eighth reflection, caught on the other side of the cinema.
    put(at + BEAT * 0.75, filtered(x, 1640, 'low'), velocity * 0.18, -pan, 0.57)


def weight(at, root, velocity=0.76, ring=1.38):
    """Overlapping low membrane, loose wires and two distant answers."""
    drum(at, root, velocity, ring, True)
    t = seconds(ring)
    for i in range(2):
        pan = (-0.53, 0.61)[i]
        a = TAU * ((105 + 22 * i) * t + 1.8 * (1 - np.exp(-31 * t)))
        thud = np.sin(a) + 0.33 * np.sin(1.612 * a + 0.17)
        thud = thud * envelope(t, 0.009, 0.141) + noise(t, 143, 650) * envelope(t, 0.01, 0.131) * 0.69
        thud += 0.21 * noise(t, 1910, 7000) * envelope(t, 0.003, 0.046)
        put(at + 0.008 + i * 0.011, thud, velocity * 0.31, pan, 0.54)
        put(at + 0.112 + i * 0.015, thud, velocity * 0.072, -pan, 0.69)


def choir(at, d, note, level, sense):
    """Unvoiced air between string desks. Slow formant movement, no sung text."""
    t = seconds(d)
    f = hz(note)
    for k, pan in enumerate((-0.66, 0.72)):
        x = np.zeros_like(t)
        p = TAU * f * (t * (1 + (k - 0.5) * 0.006) + 0.00018 * np.sin(TAU * (4.19 + 0.3 * k) * t))
        drift = np.sin(4.1 * t + rng.random() * TAU)
        for i in range(1, 9):
            peak = np.exp(-((i * f - 930 - 145 * drift) / 310) ** 2)
            x += (0.83 / i + peak * 0.18) * np.sin(p * i + 1.42 * i * i)
        x += noise(t, 1095, 3270) * 0.045
        x *= gate(t, sense) * gate(d - t, 0.67)
        put(at, x, level * 0.7, pan, 0.71)


def rise(at, duration, amount, direction):
    """Long reverse bow, head rush, then leave a gap before the hit."""
    sweep(at - 0.045, duration * 0.86, amount, direction, 103, 4200, False)
    t = seconds(duration)
    shape = gate(t, duration) ** 3 * gate(duration - t, 0.095)
    s = noise(t, 640, 3830) * 0.38 + noise(t, 3300, 12960) * 0.18
    put(at - duration, s * shape, amount, np.cos(3.14159 * t / duration) * direction, 0.54)


def strings(at, duration, root, chord, level, growth=0.38, energy=1):
    harmony(at - 0.104, duration + 0.34, chord, level, min(growth, duration * 0.71))
    low(at, root, duration * 0.9, energy * 0.29, 0.052)
    if duration >= 1.9:
        low(at + duration - 0.58, root + 12, 0.51, energy * 0.12, 0.095)


def entrance():
    # B minor. The cut starts inside a sound. Keep the middle dark so
    # the alternating thin polished edges in the Foley track are legible.
    weight(0.035, 35, 0.91)
    low(0, 35, 1.39, 0.41)
    harmony(-0.09, 1.84, [47, 54, 62, 66, 73], 0.095, 0.36)
    choir(-0.28, 3.5, 66, 0.054, 1.44)
    lacquer(0.022, 74, 0.15, -0.38, 2.1)
    lacquer(0.536, 78, 0.13, 0.44)
    lacquer(0.762, 76, 0.106, -0.13)
    drum(1.523, 42, 0.42, 0.63)
    bowStroke(1.52, 59, 0.185, 0.48, 0.16)
    bowStroke(1.773, 66, 0.14, 0.32, -0.49)
    weight(2.002, 31, 0.65, 1.29)
    strings(2, 1.6, 31, [43, 50, 59, 66, 69], 0.091, 0.27, 1.17)
    felt(2.033, 71, 0.18, 2.1, 0.13)
    for n, p in [(62, 0.43), (71, -0.63), (78, 0.15)]:
        felt(3.898, n, 0.094, 1.32, p, True)
    rise(3.965, 1.39, 0.18, -0.74)
    # Light changes: a 3 + 3 + 4 + 3 + 1 partition over fourteen beats.
    lens = [
        (4, 1.5, 35, [47, 54, 57, 62, 73]),
        (5.5, 1.5, 33, [45, 50, 57, 62, 66]),
        (7, 2, 31, [43, 50, 54, 59, 69]),
        (9, 1.5, 30, [42, 49, 57, 59, 64]),
    ]
    for i, (at, d, root, chord) in enumerate(lens):
        strings(at, d, root, chord, 0.116, 0.29)
        if i in (0, 2):
            weight(at, root, 0.73, 1.42)
        else:
            drum(at + 0.004, root + 12, 0.46, 0.69)
        for j in range(int(d * 4)):
            if j != 3:
                n = chord[(0, 2, 3, 1, 0, 3, 4, 1)[j]]
                bowStroke(at + j / 4 + rng.uniform(-0.005, 0.011), n,
                          (0.154 if j % 2 == 0 else 0.08), 0.41, (-1) ** j * 0.37)
        brush(at + 0.749, 0.062, 0.47, True)
    phrase([(4, 74, 0.187), (4.52, 78, 0.125), (4.75, 76, 0.124), (5.51, 69, 0.178),
            (6.277, 71, 0.095), (7.017, 74, 0.177), (7.513, 81, 0.134), (7.771, 78, 0.128),
            (8.531, 76, 0.113), (9.009, 73, 0.164), (9.767, 71, 0.118)])
    drum(10.493, 42, 0.4, 0.42)
    rise(10.91, 1.1, 0.12, 0.68)


def fabric():
    # Dissolve the close percussive image into a wide, translucent sustained chord.
    strings(11, 2.5, 33, [50, 57, 61, 64, 66], 0.088, 0.95, 0.58)
    strings(13.5, 2.45, 31, [43, 54, 57, 59, 62, 69], 0.095, 0.89, 0.61)
    choir(10.51, 3.61, 69, 0.086, 1.41)
    choir(12.15, 3.89, 74, 0.089, 1.81)
    for i, n in enumerate([78, 76, 73, 69, 66, 69, 71, 74, 78, 81]):
        lacquer(11 + i / 2 + 0.009 * np.sin(i * 5), n, 0.133 - 0.045 * (i % 2), 0.56 * np.sin(1.28 * i))
    low(15.16, 30, 0.745, 0.265, 0.59)
    rise(15.92, 1.71, 0.163, -0.84)


def press():
    # Lightly swung, woody attacks, with braking room between the typesetter hits.
    for bar, (root, chord) in enumerate([
            (35, [47, 54, 59, 62, 73]), (33, [45, 52, 57, 61, 69]), (31, [43, 50, 54, 59, 69])]):
        at = 16 + bar * 2
        for j, beat in enumerate(([0, 3, 6, 10, 12], [0, 6, 9, 14], [0, 2, 6, 8, 12])[bar]):
            when = at + beat / 8
            drum(when, root if j == 0 else root + 5, 0.59 if j == 0 else 0.375, 0.57)
            low(when, root + (12 if j == 2 else 0), 0.35, 0.276 if not j else 0.197)
        for j in range(16):
            when = at + j / 8 + (0.012 if j % 2 else 0) + rng.uniform(-0.004, 0.004)
            if j in [4, 12]:
                brush(when, 0.125, -0.14, True)
            elif j not in [0, 5, 9, 11, 15]:
                brush(when, (0.027 + rng.random() * 0.028), np.sin(1.38 * j) * 0.53)
            if j in (0, 3, 6, 8, 10, 12, 14):
                n = chord[(0, 2, 3, 4, 1, 3, 1)[(0, 3, 6, 8, 10, 12, 14).index(j)]]
                bowStroke(when, n, 0.186 if j % 4 == 0 else 0.127, 0.326, np.cos(j) * 0.48)
        harmony(at - 0.11, 2.17, chord[1:], 0.075, 0.91)
    for i, (t, n) in enumerate([(16, 62), (16.752, 66), (17.01, 64), (17.755, 59), (18.012, 61),
                                  (18.755, 64), (19.271, 69), (20.012, 71), (20.493, 74), (21.255, 78)]):
        lacquer(t, n, 0.172, 0.26 if i % 2 else -0.39)
    rise(21.97, 1.34, 0.13, 0.54)
    # Dry frame pulls. Let the score fragment into individual notes.
    weight(22, 38, 0.66, 1.7)
    strings(22, 2.41, 38, [50, 57, 62, 66, 76], 0.108, 0.35, 0.81)
    strings(24.5, 2.19, 30, [42, 54, 57, 61, 69], 0.119, 0.36, 0.82)
    for t, n in [(22, 74), (22.526, 78), (23.267, 76), (24.482, 69), (25.241, 73), (26.011, 69)]:
        felt(t, n, 0.164, 1.87, rng.uniform(-0.39, 0.38))
    for t, n in [(23, 50), (23.375, 47), (24.5, 42), (25.51, 47), (26.261, 45)]:
        drum(t, n, 0.36, 0.43)
    rise(26.964, 1.11, 0.176, -0.69)


def gallery():
    # Camera arcs and planes, 18 beats, alternating four- and two-beat gestures.
    for section, (at, d, root, chord) in enumerate([
        (27, 2, 31, [43, 50, 59, 66, 69]), (29, 2, 33, [45, 52, 57, 61, 69]),
        (31, 2, 35, [47, 54, 59, 62, 73]), (33, 1, 37, [49, 57, 61, 64, 69]),
        (34, 2, 38, [50, 57, 62, 66, 76])]):
        strings(at, d, root, chord, 0.123, 0.375, 1.11)
        if section != 3:
            weight(at, root, 0.59 if section in (1, 2) else 0.78)
        for i in range(4 * d):
            t = at + i * 0.25 + rng.uniform(-0.005, 0.005)
            if 35.61 < t:
                break
            if i in (2, 5, 7):
                drum(t, root + 4, 0.36, 0.354, False, 0.18)
            if i in (2, 6):
                brush(t, 0.098, -0.31, True)
            if i in (1, 3, 6, 7):
                brush(t + 0.134, 0.054, 0.57 * np.sin(t * 4.18))
            n = chord[(0, 1, 2, 4, 3, 2, 4, 1)[i]]
            bowStroke(t, n, (0.133, 0.156, 0.117)[i % 3], 0.389, -0.4 if i % 3 == 0 else 0.28)
    phrase([(27, 74, 0.186), (27.478, 78, 0.171), (27.78, 76, 0.154), (28.51, 71, 0.125),
            (29.014, 69, 0.184), (29.755, 76, 0.157), (30.52, 73, 0.14), (31, 74, 0.196),
            (31.502, 78, 0.143), (31.762, 81, 0.181), (32.517, 83, 0.118), (33, 81, 0.163),
            (33.52, 76, 0.151), (34.013, 78, 0.196), (34.749, 74, 0.143)], 1.83)
    choir(30.312, 3.84, 74, 0.071, 1.76)
    choir(33.703, 1.96, 81, 0.053, 0.62)
    rise(35.69, 1.17, 0.151, -0.67)


def touch():
    # The counter-melody is close to the ear. Leave space for switches and shuttles.
    for i, (at, root, chord) in enumerate([
        (36, 35, [47, 54, 62]), (38, 30, [42, 49, 57]),
        (40, 31, [43, 50, 59]), (42, 33, [45, 52, 61])]):
        for j in (0, 3, 6):
            t = at + j * 0.25
            drum(t, root, 0.38 if j else 0.51, 0.48)
            low(t, root, 0.62 if not j else 0.353, 0.285 if not j else 0.23)
            lacquer(t + 0.011, chord[j // 3], 0.142, (j - 3) / 8, 1.21)
        for j in [2, 4, 7]:
            brush(at + j / 4, 0.053 if not i else 0.067, np.sin(j * at) * 0.43, j == 2)
        if i >= 1:
            harmony(at - 0.1, 2.25, chord, 0.081 + i * 0.009, 0.86)
    for i, (t, n) in enumerate([(36, 74), (36.75, 78), (37.5, 76), (38.025, 69), (38.647, 66),
                                 (39.31, 64), (40.015, 67), (40.725, 71), (41.517, 74),
                                 (42.012, 73), (42.518, 76), (43.263, 81)]):
        lacquer(t, n, 0.16, np.sin(i * 1.92) * 0.51)
    rise(43.974, 2.17, 0.187, 0.71)


def finale():
    # An ascending harmonic inversion at the data convergence pivots through F#
    # into a parallel B major. Bring back the first three pitches a semitone brighter.
    for at, d, root, chord in [
        (44, 1.5, 31, [43, 50, 54, 59, 69]),
        (45.5, 1.5, 33, [45, 52, 57, 61, 69]),
        (47, 1.5, 35, [47, 54, 59, 62, 73]),
        (48.5, 1.5, 30, [42, 49, 58, 61, 66]),
        (50, 2, 32, [44, 51, 59, 63, 66, 73]),
        (52, 2, 28, [40, 47, 56, 59, 66, 71]),
        (54, 2, 30, [42, 49, 58, 61, 66, 73]),
    ]:
        wall = at >= 50
        strings(at, d, root, chord, 0.149 if wall else 0.122, 0.25, 1.13 if wall else 1)
        if wall:
            harmony(at - 0.025, d + 0.117, [chord[0], chord[2], chord[3]], 0.117, 0.36, True)
        weight(at, root, 0.83 if wall else 0.59, 1.524)
        for i in range(int(d * 8)):
            t = at + i / 8 + rng.uniform(-0.004, 0.004)
            if 49.6 < t < 49.97 or t >= 55.677:
                continue
            if i % 2 == 0:
                n = chord[(0, 2, 1, 3, 4, 2, 1, 4)[i // 2]]
                bowStroke(t, n, 0.174 if wall else 0.145, 0.348, np.sin(i + t) * 0.48)
                if wall:
                    bowStroke(t + 0.0073, chord[(i // 2 + 3) % 5], 0.117, 0.3, -np.sin(i + t) * 0.61)
            if i in (3, 6, 8, 11, 14):
                drum(t, root + 7, 0.39 if wall else 0.32, 0.41, False, np.sin(i) * 0.24)
            if i % 8 == 4:
                brush(t + 0.0008, 0.116 if wall else 0.086, -0.085, True)
            elif i % 3 and i % 2:
                brush(t, 0.063 if wall else 0.046, 0.63 * np.sin(i * 2))
    phrase([(44, 74, 0.161), (44.531, 78, 0.173), (44.768, 76, 0.16), (45.519, 69, 0.135),
            (46.277, 73, 0.163), (47, 74, 0.177), (47.386, 78, 0.155), (47.751, 76, 0.153),
            (48.521, 73, 0.181), (49.245, 70, 0.158), (50, 75, 0.219), (50.523, 78, 0.17),
            (50.775, 76, 0.175), (51.488, 71, 0.174), (52, 76, 0.225), (52.745, 80, 0.183),
            (53.52, 78, 0.18), (54, 82, 0.215), (54.76, 85, 0.18), (55.278, 78, 0.163)], 1.69)
    choir(46.77, 2.95, 73, 0.067, 1.54)
    choir(49.813, 2.62, 75, 0.085, 0.47)
    choir(51.76, 2.68, 76, 0.082, 0.43)
    choir(53.785, 2.34, 78, 0.107, 0.51)
    rise(49.98, 1.38, 0.23, 0.6)
    rise(55.806, 2.34, 0.186, -0.61)
    # Three engraved lands, the gap, then the final ninth.
    for i, n in enumerate((59, 66, 75)):
        at = 56 + i / 2
        weight(at, (35, 42, 47)[i], 0.62, 0.69)
        bowStroke(at, n, 0.205, 0.471, 0.33 * (i - 1))
        lacquer(at, n + (12 if i == 0 else 0), 0.183, 0.44 * (1 - i), 0.89)
    low(56, 35, 1.446, 0.296)
    harmony(55.94, 1.63, [47, 54, 59, 66, 73], 0.131, 0.207)
    rise(57.737, 0.83, 0.125, 0.43)
    weight(58, 35, 0.82, 1.74)
    low(58.011, 35, 1.764, 0.347)
    harmony(57.977, 1.967, [47, 54, 59, 63, 66, 73], 0.153, 0.26)
    for i, n in enumerate((59, 66, 75, 78, 83)):
        felt(58.009 + 0.013 * i, n, 0.227 - i * 0.025, 1.89, 0.17 * (i - 2))


def contact(at, gain, pitch=1, pan=0, finish='metal'):
    """An impulse excites the non-harmonic eigenmodes of a sliding contact."""
    t = seconds(0.49)
    modes = {
        'metal': [(361, .82, .036), (938, .43, .066), (1436, .21, .068), (3122, .14, .029), (6517, .09, .017)],
        'glass': [(697, .32, .034), (1767, .27, .125), (3186, .21, .076), (6633, .12, .028)],
        'wood': [(213, .86, .042), (309, .56, .021), (1157, .19, .034), (2870, .12, .018)],
    }
    x = noise(t, 537, 8290) * envelope(t, 0.00051, 0.006) * 0.68
    for f, a, dur in modes[finish]:
        x += a * np.sin(TAU * t * f * pitch) * envelope(t, 0.00068, dur / np.sqrt(pitch))
    x += 0.63 * noise(t, 117, 517) * envelope(t, 0.002, 0.032)
    put(at, x, gain, pan, 0.394, True)
    put(at + 0.0184, filtered(x, 1594, 'low'), gain * 0.318, -pan, 0.23, True)


def slide(at, length, gain, direction, pitch=1):
    """A brushed rail drops in speed until the latch takes its weight."""
    t = seconds(length)
    u = t / length
    speed = gate(t, 0.114 * length) * (1 - u * 0.96) ** 1.25 * gate(length - t, 0.029)
    phase = TAU * pitch * length * (275 * u - 107 * u * u)
    x = (noise(t, 232, 1331) + 0.36 * noise(t, 1962, 7201)) * (0.66 + 0.34 * np.cos(phase))
    x += 0.31 * np.cos(phase * 2.43) * np.sin(phase * 1.71)
    put(at, x * speed, gain, direction * (2 * u - 1), 0.32, True)


def paper(at, scale, side):
    t = seconds(0.349)
    x = noise(t, 603, 4079) + noise(t, 6570, 11300) * 0.26
    crackle = np.zeros_like(t)
    for _ in range(15):
        crackle += rng.uniform(0.13, 0.56) * np.exp(-((t - rng.uniform(0, 0.182)) / 0.0027) ** 2)
    x *= crackle * 0.72 + envelope(t, 0.016, 0.061)
    x += noise(t, 93, 540) * envelope(t, 0.014, 0.047)
    put(at - 0.016, x * gate(t, 0.003), scale, side * np.tanh((t - 0.031) * 23), 0.19, True)


def foley():
    # Metallic split, refractive glass, cloth, lockup.
    slide(-0.027, 1.421, 0.246, 0.65, 0.63)
    contact(0.02, 0.24, 0.65, -0.24)
    sweep(0.43, 0.57, 0.19, 0.58, 120, 3500)
    contact(1.516, 0.21, 0.79, -0.15)
    contact(1.581, 0.19, 1.117, 0.43, 'glass')
    sweep(1.58, 0.376, 0.188, -0.66, 213, 7163)
    sweep(2.36, 0.538, 0.211, 0.74, 113, 2800)
    contact(3.055, 0.237, 0.88, 0, 'wood')
    contact(3.087, 0.11, 1.127, 0.24)
    # Dampened iris stops, rack, rim, key, fill and aperture.
    sweep(3.987, 0.742, 0.24, 0.82, 90, 6900)
    contact(4.001, 0.31, 0.63, 0.18)
    slide(4.035, 1.2, 0.179, -0.76, 0.91)
    for i in range(13):
        q = i / 12
        key(4.049 + 0.28 * q + 0.31 * q ** 2, 0.054 * (1 - q * 0.54), 1.22 - q * 0.63, 0.62 - q)
    sweep(5.5, 0.524, 0.221, -0.64)
    for i in range(3):
        contact(5.517 + 0.048 * i, 0.13, 0.7 + 0.221 * i, i / 2 - 0.5, 'glass')
    slide(5.565, 0.884, 0.136, 0.68)
    for t, g, p in [(7, 0.205, 0.71), (8, 0.136, -0.61), (8.88, 0.143, 0.67), (9.57, 0.11, -0.58)]:
        sweep(t, 0.658, g, p, 127, 7140)
        contact(t + 0.003, g * 0.77, 1.2 + 0.3 * p, p * 0.42, 'glass')
    key(10.481, 0.24, 0.73, 0.11, True)
    slide(10.485, 0.421, 0.236, 0.39, 0.83)
    # Six backgrounds alternate fine gauze, paper, metallic and crystalline edges.
    for i, t in enumerate((11, 12, 12.84, 13.6, 14.38, 15.1)):
        sweep(t, 0.44 + i * 0.031, 0.125, (-1) ** i * 0.75, 150, 2488 + i * 774)
    paper(12.013, 0.081, -0.51)
    contact(12.854, 0.117, 0.86, 0.24)
    contact(13.615, 0.092, 1.15, -0.35, 'glass')
    slide(14.383, 0.46, 0.113, 0.44)
    # Typesetting and substrate.
    for i, t in enumerate((16, 16.9, 17.54, 18.18, 19, 19.76, 20.86, 21.5, 21.74)):
        p = 0.35 * np.cos(1.31 * i)
        contact(t, 0.138 + 0.06 * (i % 3 == 0), 0.824 + 0.064 * i, p, 'wood' if i % 2 else 'metal')
        if i in [1, 4, 5]:
            for j in range(7):
                key(t + 0.045 + j * 0.026 + 0.003 * j * j, 0.079 - j * 0.006, 1.2 - 0.069 * j, -0.54 + j * 0.15)
    for j, at in enumerate([22, 22.86, 23.38, 23.94, 24.5, 25.34, 26.16]):
        paper(at, (0.18, 0.13, 0.15)[j % 3], (-1) ** j * 0.67)
        if j in (0, 2, 4):
            contact(at, 0.176, 0.74, 0.14, 'wood')
            slide(at + 0.063, 0.339, 0.13, -0.67, 1.173)
    # Changes of perspective, shorter for each consecutive plane.
    for i, at in enumerate([27, 28.34, 29.34, 30.5, 31.5, 32.52, 33.44, 34.26, 35.16]):
        p = 0.77 if i % 2 else -0.61
        sweep(at, 0.92 - i * 0.06, 0.211 if not i % 2 else 0.165, p, 104, 2900 + 305 * i)
        contact(at + 0.024, 0.124, 0.793 + i * 0.075, -p / 2, 'glass' if i % 2 else 'wood')
    # Mechanical response and soft magnetic attraction.
    for i, at in enumerate([36, 36.73, 37.52, 38, 38.73, 39.504, 40, 40.72, 41.5, 42, 43.01, 43.46]):
        p = 0.44 * np.sin(i * 1.614)
        if i % 3 == 0:
            sweep(at, 0.296, 0.124, 0.69)
            key(at, 0.189, 0.76 + 0.06 * (i % 4), p, True)
        else:
            contact(at, 0.139, 0.88 + i * 0.031, p, 'glass' if i % 2 else 'wood')
        if i in [1, 6, 9]:
            for j in range(12):
                q = j / 11
                key(at + 0.06 + 0.459 * (1 - (1 - q) ** 2), 0.043, 0.873 + q * 0.461, 0.45 - q)
    # Data clusters gradually converge to a single event.
    for at, p in [(44, -0.53), (45.5, 0.54), (47, -0.79), (48.5, 0.7)]:
        sweep(at, 0.57, 0.147, p)
        contact(at, 0.143, 0.79, p, 'glass')
        for j in range(6):
            key(at + 0.14 + 0.454 * (1 - (1 - j / 6) ** 2), 0.051, 0.75 + 0.07 * j, -p * (1 - j / 6))
    # 189 tiny, individually panned apertures, grouped as 1 + 8 + 180.
    for count, start, length, gain in [(1, 50, 0, 0.283), (8, 51.51, 0.62, 0.098), (180, 52.34, 2.94, 0.026)]:
        for j in range(count):
            q = j / max(count - 1, 1)
            t = start + length * (1 - (1 - q) ** 1.72)
            t += rng.uniform(-0.015, 0.015) if count > 8 else 0
            pan = 0 if count == 1 else 0.79 * (j % 9 - 4) / 4
            key(t, gain * (1 - q * 0.653), rng.uniform(0.65, 1.44), pan)
    for t, p in [(50, -0.79), (52, 0.74), (54, -0.71)]:
        sweep(t, 0.94, 0.219, p, 92, 5300)
        contact(t, 0.185, 0.693, -p * 0.38)
    # Registered emblem, three pieces and a dry heel just before the reveal.
    for i, t in enumerate((56, 56.5, 57)):
        p = 0.55 * (i - 1)
        sweep(t, 0.41, 0.184, -p, 95, 4027)
        contact(t + 0.004, 0.261, 0.72 + i * 0.16, p)
        slide(t + 0.017, 0.31, 0.103, -p)
    contact(57.563, 0.139, 0.67, 0, 'wood')
    contact(58.003, 0.239, 0.78, 0)
    lock(58.021, 78, 0.082, -0.43)
    lock(58.061, 83, 0.051, 0.31)


def wav(name, x):
    tmp = ROOT / (name + '.staging.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2',
                    '-i', '-', '-c:a', 'pcm_s24le', str(tmp)],
                   input=x.astype('<f4').tobytes(), check=True)
    tmp.replace(ROOT / (name + '.wav'))


def master():
    # Shared envelope avoids independently pumping stems. Side content below
    # 115 Hz is filtered for mono translation. No gain recovery in the lockup.
    raw = [music * pulse[:, None] + space(room, 2.65, 5100, 0.014), fx + space(air, 0.795, 7114, 0.009)]
    t = seconds(60)
    env = gate(t, 0.019) * gate(60 - t, 0.61)
    for a, b, fall, amount in [(3.47, 3.997, 0.148, 0.49), (10.54, 10.994, 0.105, 0.46),
                               (35.44, 35.999, 0.141, 0.81), (49.58, 49.996, 0.096, 0.637),
                               (55.64, 55.997, 0.079, 0.61), (57.442, 57.999, 0.113, 0.91)]:
        env *= 1 - amount * gate(t - a, fall) * gate(b - t, 0.062)
    stems = []
    for j, x in enumerate(raw):
        x = filtered(x, 26, 'high')
        mid = np.mean(x, axis=1)
        side = filtered(0.5 * (x[:, 0] - x[:, 1]), 115, 'high')
        x = np.column_stack([mid + side, mid - side]) * env[:, None]
        x *= 10 ** (((-15.44 if j == 0 else -23.48) - integrated(x)) / 20)
        stems.append(x)
    mix = stems[0] + stems[1]
    peak = np.maximum.reduce([np.abs(x).max(axis=1) for x in [*stems, mix]])
    safe = np.minimum(1.0, 0.711 / np.maximum(1e-8, maximum_filter1d(peak, size=2473)))
    gain = uniform_filter1d(safe, size=1321)
    gain *= 10 ** ((-14.78 - integrated(mix * gain[:, None])) / 20)
    for name, stem in zip(('Score', 'Foley'), stems):
        stem *= gain[:, None]
        print(name, float(integrated(stem)), 'LUFS', np.max(abs(stem)), 'peak', flush=True)
        wav(name, stem)


if __name__ == '__main__':
    from verify import check

    if '--check' not in sys.argv:
        for render in (entrance, fabric, press, gallery, touch, finale, foley, master):
            print(render.__name__, flush=True)
            render()
    check()
