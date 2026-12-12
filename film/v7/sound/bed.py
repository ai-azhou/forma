"""Forma / Afterlight — 68 pages, 204 bars. All sound generated locally.
Python 3, NumPy, SciPy, FFmpeg and FFprobe. Run from any directory.
The single deliverable in .work/v7 starts on the first page, following the 60 s film.
"""
import json
import math
import re
import subprocess
from functools import lru_cache
from pathlib import Path

import numpy as np
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import butter, lfilter, oaconvolve, sosfilt


ROOT = Path(__file__).resolve().parent
OUT = ROOT.parents[2] / '.work' / 'v7'
SR = 48000
N = 408 * SR
TAU = 2 * np.pi
rng = np.random.default_rng(703168)
dry, send = [np.zeros((N, 2), np.float32) for _ in range(2)]

# The preceding score resolves to B add9. Start on the same open fifth,
# moving the pedal from B to G# and through E Lydian. The second half borrows
# from the parallel minor before the last five pages bring back the major third.
# Every symbol is a page. A slash changes harmony within a page.
# Columns: chapter, changes, bow, figure, brush, register.
CHAPTERS = [
    ('Light fields', 'B g/E B/F g E/B c F/s B', .96, .29, .05, 0),
    ('Space', 'E g/c F/s', 1.05, .16, .01, 0),
    ('Type', 'B/F g/E c/F B E/g c/s', .76, .71, .46, 1),
    ('Interaction', 'g/E c/B E/F g c/E F/s', .67, .77, .66, 0),
    ('Gallery', 'B E/B g/F E', 1.06, .35, .12, 0),
    ('Textures', 'A/E f/D A', .81, .32, .35, 1),
    ('Transitions', 'D/A e/G A/s', .96, .51, .28, 0),
    ('Data', 'b/D G/A f/b', .77, .75, .43, 0),
    ('Classics', 'D/A G b/f e/D G/A D', .99, .46, .23, 0),
    ('Micro', 'f/b G/D e/A', .66, .77, .47, 1),
    ('Annotations', 'G D/b A', .81, .24, .06, 0),
    ('Cinema', 'b/G D/A e/f', 1.17, .43, .07, 0),
    ('Stage', 'G/D A/b f/s', .91, .58, .25, 1),
    ('Intelligence', 'g/E B/c E/F', .79, .67, .39, 1),
    ('Editorial', 'g E/c F/s', .89, .42, .17, 0),
    ('Studio', 'E/B g/F c/s', 1.1, .57, .18, 0),
    ('Camera', 'B/F', 1.01, .46, .15, 0),
    ('Lighting', 'E/g', 1.04, .36, .07, 0),
    ('Composition', 'B/c', .93, .52, .14, 0),
    ('Time', 'E/s', .84, .34, .09, 0),
    ('Delivery', 'B', 1.03, .16, .00, 0),
]
# Roots, open voicings, and inversions for the keyboard.
VOICES = {
    'B': (35, [47, 54, 59, 63, 66, 73]),
    'g': (32, [47, 51, 56, 59, 66, 70]),
    'E': (40, [47, 52, 56, 63, 66, 71]),
    'c': (37, [44, 52, 59, 63, 68, 71]),
    'F': (30, [46, 54, 58, 61, 68, 73]),
    's': (30, [47, 54, 59, 61, 66, 73]),
    'A': (33, [45, 52, 57, 61, 64, 71]),
    'f': (30, [45, 52, 57, 61, 66, 73]),
    'D': (38, [45, 50, 57, 61, 66, 76]),
    'e': (40, [47, 52, 55, 62, 66, 71]),
    'G': (31, [43, 50, 54, 59, 62, 69]),
    'b': (35, [47, 54, 57, 62, 66, 73]),
}
# A small set of melodic cells; each follows a different metrical placement.
# Time is a fraction of the harmonic phrase. A negative index counts backwards.
MOTIFS = [
    [(0, 2), (.17, 4), (.25, 5), (.493, 3), (.83, 4)],
    [(.018, 3), (.253, 2), (.371, 1), (.666, 4)],
    [(.084, 4), (.246, 3), (.416, 2), (.748, 1), (.832, 3)],
    [(0, 1), (.339, 4), (.5, 3)],
    [(.001, 2), (.252, 4), (.493, 5), (.578, 4), (.75, 3)],
    [(.167, 4), (.334, 5), (.748, 3)],
    [(0, 3), (.125, 4), (.253, 2), (.497, 1), (.665, 2)],
]
FIGURES = [
    [0, 3, 6, 9, 12, 16, 18, 21],
    [0, 4, 6, 11, 14, 16, 20, 23],
    [0, 2, 5, 7, 10, 12, 14, 18, 19, 22],
    [0, 4, 8, 10, 13, 16, 20],
    [1, 4, 6, 8, 12, 15, 17, 20, 22],
]


def secs(d):
    return np.arange(round(d * SR), dtype=np.float64) / SR


def hz(pitch):
    return 440 * 2 ** ((pitch - 69) / 12)


def gate(t, length):
    x = np.clip(t / length, 0., 1.)
    return x * x * (3. - 2. * x)


def air(t, lo, hi):
    z = sosfilt(butter(2, [lo, hi], fs=SR, btype='bandpass', output='sos'), rng.standard_normal(len(t)))
    return z / np.maximum(0.0001, np.std(z))


def add(at, wave, level, pan=0., wet=.35):
    start = round(at * SR)
    i, j = max(-start, 0), min(len(wave), N - start)
    if i >= j:
        return
    s = slice(start + i, start + j)
    p = pan if np.isscalar(pan) else pan[i:j]
    for k, sign in enumerate([-1, 1]):
        y = wave[i:j] * (level * np.sqrt(.5 + .48 * sign * p))
        dry[s, k] += y
        send[s, k] += y * wet


@lru_cache(maxsize=96)
def tine(n, wood):
    """Rounded two-string electric keyboard, with hammer and soundboard."""
    f = hz(n)
    span = 1.31 if wood else 3.76
    t = secs(span)
    detune = .00091 + .00037 * math.sin(.96 * n)
    x = np.zeros_like(t)
    for k, a in enumerate([1., .384, .18, .105, .043, .021, .018], 1):
        phase = TAU * f * t * k * np.sqrt(1 + (.00027 if wood else .000085) * k * k)
        decay = (.875 + k * .459) * (2.35 if wood else .87)
        x += (np.sin(phase) + .53 * np.sin(phase * (1. + detune) + .25)) * a * np.exp(-t * decay)
    x *= gate(t, .009 if wood else .014) * gate(span - t, .27)
    x += air(t, 580, 1760) * gate(t, .0028) * np.exp(-t * 49) * .092
    x += air(t, 176, 423) * gate(t, .004) * np.exp(-t * 28) * .105
    return x.astype(np.float32)


@lru_cache(maxsize=112)
def held(n, chair):
    """Two independent desks, breathed bows and soft reed partials. No sampled material."""
    t = secs(9.)
    f = hz(n)
    seed = rng.random() * TAU
    vib = .000122 * np.sin(TAU * (.208 + .042 * chair) * t + seed)
    vib += .000053 * np.sin(TAU * (4.655 + .17 * chair + .16 * np.sin(n)) * t + seed)
    phase = TAU * f * ((1 + (chair - .5) * .0048) * t + vib)
    wave = np.sin(phase) + .272 * np.sin(2 * phase + seed)
    wave += (.14 + .05 * np.cos(t * 1.17)) * np.sin(3 * phase + .9)
    wave += .065 * np.sin(4 * phase + .3) + .041 * np.sin(5 * phase + 1.16)
    wave *= .93 + .07 * np.cos(seed + .71 * t)
    return wave.astype(np.float32)


def cushion(at, span, root, notes, level, first, last, phase):
    t = secs(span + 1.04)
    window = gate(t, .66 if first else 1.14) * gate(t[-1] - t, 1.1)
    if last:
        window *= gate(span + .22 - t, 2.14)
    window = window.astype(np.float32)
    for i, n in enumerate(notes):
        if i == 5 and phase % 3:
            continue
        for desk in [0, 1]:
            clip = held(n, desk)
            j = rng.integers(0, len(clip) - len(t) - 1)
            p = (.32 + .086 * (i % 3)) * (1 if desk else -1) + np.sin(i) * .29
            w = level * (.072, .079, .067, .057, .045, .035)[i]
            add(at - .43 + rng.uniform(-.09, .09), clip[j:j+len(t)] * window, w, p, .51)
    # Sustained, octaved low strings, no sub kick or pitch dive.
    f = hz(root)
    x = np.sin(TAU * f * t) * .45 + .73 * np.sin(2 * TAU * f * t + .32) + .16 * np.sin(3 * TAU * f * t)
    add(at - .39, x * window, .121 * (.71 + .29 * level), 0., .12)


def turn(at, chapter, page):
    """A quiet brush crosses each page seam. Different weight on a chapter breath."""
    span = 1.34 if chapter else .571
    t = secs(span)
    u = t / span
    p = 1 if page % 2 else -1
    brush = air(t, 350, 1650) + .21 * air(t, 1760, 8240)
    x = brush * np.exp(-np.abs(u - .685) * 11.2) * gate(t, .13) * gate(span - t, .12)
    add(at - .685 * span, x, .013 if not chapter else .033, .67 * np.tanh(5 * (u - .685)) * p, .26)
    if chapter:
        t = secs(1.31)
        y = air(t, 182, 589) * np.exp(-np.abs(t - .89) * 4.31) * gate(t, .22) * gate(t[-1] - t, .24)
        add(at - .9, y, .028, -.43 * p, .39)


@lru_cache(maxsize=24)
def stroke(seed, high):
    t = secs(.24)
    x = air(t, 2090, 8030) * .53 + air(t, 643, 2470) * .47
    if not high:
        x += .72 * air(t, 183, 616) + .58 * np.sin(TAU * (167 + 4 * seed) * t)
    return (x * gate(t, .0043) * np.exp(-t * (42 + seed))).astype(np.float32)


def page_music(page, scene, chord, bow, figure, brush, high):
    start = page * 6
    symbols = chord.split('/')
    length = 6 / len(symbols)
    for i, symbol in enumerate(symbols):
        root, notes = VOICES[symbol]
        at = start + length * i
        cushion(at, length, root, notes, bow, not page, page == 67, page + i)
        phrase = MOTIFS[(scene * 2 + page // 2 + i) % len(MOTIFS)]
        if page == 0:
            phrase = [(0, 2), (.084, 4), (.25, 5), (.5, 3), (.747, 4)]
        if page == 67:
            phrase = [(0, 1), (.083, 2), (.168, 4), (.25, 5), (.421, 3)]
        # A little silence behind the eye between consecutive six-second pages.
        if page % 7 == 4 and i == 0:
            phrase = phrase[:1]
        for j, (beat, index) in enumerate(phrase):
            n = notes[index]
            if (n < 60 or (high and j == 1)) and n <= 66:
                n += 12
            when = at + beat * length + rng.uniform(-.012, .012)
            p = .38 * np.sin(.69 * page + i + .62 * j)
            velocity = (.146 if not j else .116) * rng.uniform(.83, 1.128)
            add(when, tine(n, False), velocity, p, .55)
            if j < 2 and page % 4 != 1:
                add(when + .375, tine(n, True), velocity * .144, -p, .42)
        if i == 0 and (scene in [1, 4, 11, 15, 16] or page % 9 == 5):
            lifted = tine(notes[3] + 12, False)
            add(at - 2.47, lifted[:round(2.47*SR)][::-1] * gate(secs(2.47), .34), .064, -.33, .74)
    group = FIGURES[(scene + page // 3) % len(FIGURES)]
    for j, step in enumerate(group):
        if page == 67 or (page % 4 == 1 and step >= 17) or rng.random() > .43 + .81 * figure:
            continue
        t = step / 4
        _, notes = VOICES[symbols[int(t // length)]]
        n = notes[(j * 3 + scene + step // 7) % 5]
        p = (-.52 if j % 2 else .47) + .123 * np.sin(step * 3.93)
        add(start + t + rng.uniform(-.01, .01), tine(n, True), figure * rng.uniform(.077, .146), p, .25)
    for k in range(24):
        if not brush or (page % 4 == 3 and k > 15):
            continue
        if k % 8 in [0, 3, 4, 6] or rng.random() < .148:
            at = start + k / 4 + (.017 if k % 2 else 0) + rng.uniform(-.008, .009)
            add(at, stroke(int(rng.integers(0, 11)), k % 4 != 0), brush * rng.uniform(.027, .073),
                .42 * np.cos(k * 2.577), .225)


def reverb():
    t = secs(2.91)
    for channel in [0, 1]:
        room = (air(t, 148, 4290) + .24 * air(t, 1390, 8040) * np.exp(-t * 3.44)) * np.exp(-2.666 * t)
        room *= gate(t - .027, .043)
        room *= .61 / np.sqrt((room * room).sum())
        for delay, power in [(.025, .185), (.041, .138), (.078, .083), (.133, .064)]:
            room[round((delay + .006 * channel) * SR)] += power
        y = oaconvolve(send[:, channel], room.astype(np.float32))[:N]
        dry[:, channel] += y
        dry[:, 1-channel] += y * .127


def integrated(x):
    """Gated K-weighted integration, verified independently by FFmpeg."""
    energy = np.zeros(N // 4800)
    for channel in (0, 1):
        a = lfilter([1.53512485958697,-2.69169618940638,1.19839281085285],
                    [1,-1.69065929318241,.73248077421585], x[:,channel])
        a = lfilter([1,-2,1],[1,-1.99004745483398,.99007225036621],a)
        energy += np.mean(np.square(a.reshape((-1,4800))), axis=1)
    e = np.convolve(energy, [.25]*4, 'valid')
    e = e[e > 10 ** ((-70 + .691) / 10)]
    return -.691 + 10 * np.log10(np.mean(e[e > np.mean(e) * .1]))


def write():
    dry[:,:] = sosfilt(butter(2, 39, btype='highpass', fs=SR, output='sos'), dry, axis=0)
    # Narrow the low band while preserving the close keyboard and diffuse tail.
    side = (dry[:,0] - dry[:,1]) * .5
    low = sosfilt(butter(2, 126, btype='lowpass', fs=SR, output='sos'), side)
    dry[:,0] -= low
    dry[:,1] += low
    dry[:round(SR * .155)] *= gate(secs(.155), .155)[:,None]
    dry[-round(SR * 1.938):] *= gate(secs(1.938)[::-1], 1.938)[:,None]
    level = 10 ** ((-17.2 - integrated(dry)) / 20)
    ceiling = maximum_filter1d(np.max(np.abs(dry), axis=1), size=3375)
    safe = np.minimum(level, .671 / np.maximum(1e-7, ceiling))
    dry[:,:] *= uniform_filter1d(safe, size=2013)[:,None]
    dest = OUT / 'bed.staging.wav'
    run = subprocess.run
    run(['ffmpeg','-nostdin','-y','-v','error','-f','f32le','-ar','48000','-ac','2','-i','-',
         '-c:a','pcm_s24le', str(dest)], input=dry.tobytes(), check=True)
    return dest


def verify(file):
    raw = subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(file)])
    info, = json.loads(raw)['streams']
    assert (info['codec_name'], int(info['channels']),info['time_base'],int(info['duration_ts'])) == (
        'pcm_s24le', 2, '1/48000', N)
    logs = subprocess.run(['ffmpeg','-hide_banner','-nostdin','-i',str(file),
                           '-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True,check=True)
    summary = logs.stderr.rsplit('Summary:',1)[-1]
    measures = {k:float(re.search(tag + r':\s+([-.\d]+)',summary).group(1))
                for k,tag in [('lufs','I'),('lra','LRA'),('dBTP','Peak')]}
    assert -18 < measures['lufs'] < -16 and measures['dBTP'] < -1., measures
    return measures


def main():
    OUT.mkdir(exist_ok=True, parents=True)
    page, markers = 0, []
    for scene, (name, symbols, bow, pluck, brush, high) in enumerate(CHAPTERS):
        markers.append({'title': name, 'seconds': page * 6})
        print(name, page * 6, flush=True)
        for i, chord in enumerate(symbols.split()):
            page_music(page, scene, chord, bow, pluck, brush, high)
            if page:
                turn(page * 6, not i, page)
            page += 1
    assert page == 68 and markers[-5]['seconds'] == 378
    print('Mix', flush=True)
    held.cache_clear()
    tine.cache_clear()
    reverb()
    temp = write()
    result = {'file':'.work/v7/bed.wav','gain':1,'seconds':408,'pages':page,'pageDuration':6,
              'fps':50,'frames':20400,'rate':SR,'channels':2,'bits':24,'samplesPerChannel':N,
              **verify(temp), 'markers':markers}
    temp.replace(OUT / 'bed.wav')
    (ROOT / 'Bed.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf-8')
    print(result)


if __name__ == '__main__':
    main()
