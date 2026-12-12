"""Measure the published stems through the same output bus used by Forma."""
import json
from pathlib import Path
import re
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parent
PROJECT = ROOT.parents[2]
RATE = 48000
LENGTH = 60
STEMS = ['Score.wav', 'Foley.wav']


def checked(*args):
    return subprocess.run(args, check=True, capture_output=True, text=True)


def probe(file):
    info = checked('ffprobe', '-v', 'error', '-show_streams', '-of', 'json', file)
    stream, = json.loads(info.stdout)['streams']
    assert int(stream['sample_rate']) == RATE and stream['channels'] == 2
    assert int(stream['duration_ts']) == RATE * LENGTH and stream['time_base'] == '1/48000'
    if file.suffix == '.wav':
        assert stream['codec_name'] == 'pcm_s24le' and stream['bits_per_sample'] == 24
    return stream


def meter(file):
    stream = probe(file)
    log = checked('ffmpeg', '-hide_banner', '-nostdin', '-i', file, '-map', '0:a:0',
                  '-filter:a', 'ebur128=peak=true', '-f', 'null', '-').stderr
    tail = log.rsplit('Summary:', 1)[-1]
    report = {'codec': stream['codec_name']}
    for name, key in [('lufs', 'I'), ('lra', 'LRA'), ('dBTP', 'Peak')]:
        report[name] = float(re.search(key + r':\s+([-.\d]+)', tail).group(1))
    assert report['dBTP'] < -1, report
    return report


def check():
    report = {
        'seconds': LENGTH, 'bpm': 120, 'fps': 50, 'framesPerBeat': 25,
        'sampleRate': RATE, 'channels': 2, 'samplesPerChannel': LENGTH * RATE, 'bitsPerSample': 24,
        'tracks': [{'file': 'film/v6/audio/' + name, 'gain': 1, **meter(ROOT / name)} for name in STEMS]
    }
    with tempfile.TemporaryDirectory(dir=ROOT) as tmp:
        mix = Path(tmp) / 'mix.wav'
        aac = Path(tmp) / 'encode.m4a'
        src = """
        import { mixdown } from './scripts/sound.mjs'
        const tracks = ['Score', 'Foley'].map((name, i) => ({
          file: 'film/v6/audio/' + name + '.wav', role: i ? 'fx' : 'score', gain: 1
        }))
        mixdown(tracks, 60, process.argv[1])
        """
        subprocess.run(['node', '--input-type=module', '-e', src, str(mix)], cwd=PROJECT, check=True)
        checked('ffmpeg', '-v', 'error', '-i', mix, '-c:a', 'aac', '-b:a', '320k', aac)
        report['PCM'] = meter(mix)
        report['AAC_320k'] = meter(aac)
    for name in ['PCM', 'AAC_320k']:
        assert -15.8 <= report[name]['lufs'] <= -14, report
    result = json.dumps(report, indent=2, ensure_ascii=False) + '\n'
    (ROOT / 'Audio.json').write_text(result, encoding='utf-8')
    print(result)


if __name__ == '__main__':
    check()
