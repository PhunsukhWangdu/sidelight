"""Synthesize the original scripts locally. Cache takes and publish a frame-accurate cue sheet."""
import argparse
import hashlib
import json
from pathlib import Path

import numpy as np
import sherpa_onnx as sh


FPS = 24
HZ = 24000
SPF = HZ // FPS
SCRIPT = json.loads(Path(__file__).with_name("script.json").read_text(encoding="utf-8"))


def load_tts(folder, extra=None):
    lexicons = [folder / "lexicon-us-en.txt", folder / "lexicon-zh.txt"]
    if extra:
        lexicons.append(extra)
    model = sh.OfflineTtsKokoroModelConfig(
        model=str(folder / "model.onnx"),
        voices=str(folder / "voices.bin"),
        tokens=str(folder / "tokens.txt"),
        lexicon=",".join(map(str, lexicons)),
        data_dir=str(folder / "espeak-ng-data")
    )
    config = sh.OfflineTtsConfig(model=sh.OfflineTtsModelConfig(kokoro=model, num_threads=3))
    return sh.OfflineTts(config)


def synthesize(model, root, lang, phrase):
    sid, speed = (3, 1.01) if lang == "en" else (50, 1.10)
    # Keep each take isolated so editing one shot leaves the rest intact.
    key = hashlib.sha256(f"{sid}-{speed}-{phrase}".encode()).hexdigest()[:16]
    cache = root / f"{lang}-{key}.npy"
    if not cache.exists():
        speech = model.generate(phrase, sid=sid, speed=speed)
        assert speech.sample_rate == HZ
        samples = np.array(speech.samples, dtype=np.float32)
        left, right = np.where(abs(samples) > 0.004)[0][[0, -1]]
        x = samples[max(0, left - 1000):right + 2200].copy()
        x[:240] *= np.linspace(0, 1, 240)
        x[-500:] *= np.linspace(1, 0, 500)
        x *= min(0.119 / np.sqrt(np.mean(x ** 2)), 0.87 / np.max(np.abs(x)))
        np.save(cache, x)
    return np.load(cache)


def build(model, root, lang, kind):
    name = f"{kind}-{lang}"
    frames = 0
    cues = []
    samples = []
    for index, line in enumerate(SCRIPT[kind]):
        tag = line[0]
        offset = int(lang == "zh")
        segments = line[3 + offset].split("|")
        phrase = "".join(segments)
        voice = synthesize(model, root, lang, phrase)
        pre = 6 if not index else 3
        post = 46 if tag == "ask" else 8
        if index == len(SCRIPT[kind]) - 1:
            post = 22
        length = pre + (len(voice) + SPF - 1) // SPF + post
        cues.append(dict(tag=tag, title=line[1 + offset], voice=phrase, segments=segments, start=frames,
                         length=length, onset=frames+pre, duration=len(voice) / HZ))
        samples.append(np.pad(voice, (pre*SPF, (length-pre)*SPF-len(voice))))
        frames += length
        print(name, tag, round(length / FPS, 2), "seconds", flush=True)
    print(name, "total", frames / FPS, flush=True)
    np.concatenate(samples).astype("<f4").tofile(root / f"{name}.f32")
    (root / f"{name}.json").write_text(json.dumps(cues, ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model", type=Path)
    parser.add_argument("work", type=Path)
    args = parser.parse_args()
    args.work.mkdir(parents=True, exist_ok=True)
    engine = load_tts(args.model)
    for edition in ("teaser", "lesson"):
        for language in ("en", "zh"):
            build(engine, args.work, language, edition)
