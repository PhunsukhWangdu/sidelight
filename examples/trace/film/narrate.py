"""Optional local voice track for a Trace lesson. Requires the Kokoro bundle in README.md."""
import argparse
import json
import math
from pathlib import Path
import re
import subprocess
import sys
from tempfile import TemporaryDirectory
import wave

sys.dont_write_bytecode = True
import numpy as np
from voice import load_tts, synthesize, HZ


def spoken_small(n, lang):
    if n >= 100:
        raise ValueError("Write large numbers as words in the spoken script.")
    if lang == "zh":
        digits = "零一二三四五六七八九"
        return digits[n] if n < 10 else (
            (digits[n // 10] if n >= 20 else "") + "十" + (digits[n % 10] if n % 10 else ""))
    units = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
    if n < len(units):
        return units[n]
    tens = "zero ten twenty thirty forty fifty sixty seventy eighty ninety".split()
    return tens[n // 10] + (" " + units[n % 10] if n % 10 else "")


def normalize(s, lang):
    s = s.replace("’", "'").replace("“", "").replace("”", "")
    s = re.sub(r"[()（）]", " ", s).strip()
    if not re.search(r"[\w\u3400-\u9fff]", s):
        raise ValueError("Write a pronounceable sentence in --spoken.")
    if re.search(r"\d\.\d|\d,\d{3}|[-+]\d", s):
        raise ValueError("Spell out signed numbers, decimals and grouped numbers in --spoken.")
    if lang == "en":
        s = re.sub(r"\$(\d+)", lambda m: spoken_small(int(m[1]), lang) +
                   (" dollar" if int(m[1]) == 1 else " dollars"), s)
    s = re.sub(r"\d+", lambda m: spoken_small(int(m[0]), lang), s)
    if re.search(r"[^A-Za-z\u3400-\u9fff \s,.'!?-，。？！、：；（）():;]", s):
        raise ValueError("Spell out unknown symbols in the --spoken script.")
    return s


def lexicon(folder, texts, target):
    body = " ".join(texts)
    words = set(re.findall(r"[a-z]+(?:'[a-z]+)*|[\u3400-\u9fff]", body.lower()))
    known = {}
    for name in ["lexicon-us-en.txt", "lexicon-zh.txt"]:
        for row in (folder / name).read_text(encoding="utf-8").splitlines():
            entry = row.split()
            if len(entry) >= 2:
                known[entry[0]] = entry[1:]
    added = []
    for word in sorted(words - known.keys()):
        # A regular plural, third-person verb or possessive can be absent as a whole word.
        base = word.removesuffix("'s") if word.endswith("'s") else word[:-1]
        if not word.endswith("s") or base not in known:
            raise ValueError(f"Word absent from local dictionary: {word}. Give a pronunciation or rephrase with --spoken.")
        sounds = known[base]
        last = sounds[-1]
        ending = "ᵻ z" if last in ("s","z","ʃ","ʒ","ʤ","ʧ") else (
            "s" if last in ("p","t","k","f","θ") else "z")
        added.append(" ".join([word, *sounds, ending]))
    if added:
        target.write_text("\n".join(added) + "\n", encoding="utf-8")
        return target


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("model", type=Path)
    cli.add_argument("lesson", type=Path)
    cli.add_argument("output", type=Path)
    cli.add_argument("--alternate", action="store_true")
    cli.add_argument("--spoken", type=Path, help="Optional JSON mapping step IDs to spoken wording")
    args = cli.parse_args()
    if args.output.exists():
        cli.error("Choose a new output folder.")
    renderer = Path(__file__).resolve().parents[3] / "skills/trace-concept/scripts/render.cjs"
    subprocess.run(["node", renderer, args.lesson.resolve(), "--check"], check=True)
    lesson = json.loads(args.lesson.read_text(encoding="utf-8"))
    lang = "zh" if lesson["lang"] == "zh-CN" else "en"
    if args.alternate and not lesson.get("comparison"):
        cli.error("This lesson has no alternate condition.")
    steps = (lesson["comparison"] if args.alternate else lesson)["steps"]
    overrides = json.loads(args.spoken.read_text(encoding="utf-8")) if args.spoken else {}
    if not isinstance(overrides, dict) or set(overrides) - {s["id"] for s in steps}:
        cli.error("Expected a JSON object with known step IDs.")
    phrases = []
    for step in steps:
        line = overrides.get(step["id"], step["caption"])
        if not isinstance(line, str) or not line.strip() or len(line) > 240:
            cli.error("Each spoken line must contain 1–240 characters.")
        phrases.append(normalize(line, lang))
    with TemporaryDirectory() as tmp:
        root = Path(tmp)
        extra = lexicon(args.model, phrases, root / "additional.txt")
        model = load_tts(args.model, extra)
        takes = []
        for step, phrase in zip(steps, phrases):
            voice = synthesize(model, root, lang, phrase)
            pre = int(.18 * HZ)
            room = 1.7 if step.get("pause") else .35
            step["seconds"] = max(step["seconds"], math.ceil((len(voice)+pre) / HZ + room))
            if step["seconds"] > 30:
                cli.error(f"Shorten speech for {step['id']}. The step exceeds 30 seconds.")
            takes.append(np.pad(voice, (pre, step["seconds"]*HZ - pre - len(voice))))
        timed = root / "lesson.json"
        timed.write_text(json.dumps(lesson, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        subprocess.run(["node", renderer, timed, "--check"], check=True)
        args.output.mkdir(parents=True)
        (args.output / "lesson.json").write_bytes(timed.read_bytes())
        with wave.open(str(args.output / "voice.wav"), "wb") as dst:
            dst.setparams((1, 2, HZ, 0, "NONE", "not compressed"))
            for samples in takes:
                dst.writeframes((samples * 32767).astype("<i2").tobytes())
    print("Review voice.wav, then render lesson.json with --voice voice.wav",
          "and --alternate" if args.alternate else "")


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, subprocess.CalledProcessError) as exc:
        sys.exit(str(exc))
