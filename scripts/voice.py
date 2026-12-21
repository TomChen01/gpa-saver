"""Synthesize missing narration locally. Never write over supplied recordings."""
import argparse, hashlib, json
from pathlib import Path
import sherpa_onnx as so

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("course", type=Path)
    ap.add_argument("model", type=Path, help="Local sherpa-onnx MeloTTS zh_en directory")
    ap.add_argument("output", type=Path, help="New JSON next to the source JSON")
    ap.add_argument("--speed", type=float, default=1.0)
    a = ap.parse_args()
    if a.output.exists() or a.output.resolve().parent != a.course.resolve().parent:
        ap.error("Use a new filename next to the input")
    root = a.model.resolve()
    data = json.loads(a.course.read_text(encoding="utf8"))
    voice = so.OfflineTtsModelConfig(vits=so.OfflineTtsVitsModelConfig(
        model=str(root/"model.onnx"), tokens=str(root/"tokens.txt"),
        lexicon=str(root/"lexicon.txt"), dict_dir=str(root/"dict")), num_threads=2)
    rules = ",".join(str(root/(s+".fst")) for s in ["phone","date","number"] if (root/(s+".fst")).exists())
    engine = so.OfflineTts(so.OfflineTtsConfig(model=voice,rule_fsts=rules))
    cache = a.output.parent/"speech"
    cache.mkdir(exist_ok=True)
    model_id = hashlib.sha256((root/"model.onnx").read_bytes()).hexdigest()
    for lesson in data["lessons"]:
        if lesson.get("existing"): continue
        for section in lesson["sections"]:
            for step in section["steps"]:
                if step.get("audio"): continue
                text = step.get("say") or step["caption"]
                key = hashlib.sha256(f"{model_id}|{a.speed}|{text}".encode()).hexdigest()[:24]
                wav = cache/(key+".wav")
                if not wav.is_file():
                    out = engine.generate(text, sid=0, speed=a.speed)
                    if len(out.samples) < out.sample_rate * .12:
                        raise ValueError("Empty voice output for "+text)
                    so.write_wave(str(wav),out.samples,out.sample_rate)
                step["audio"] = "speech/"+wav.name
    with a.output.open("x",encoding="utf8") as f:
        json.dump(data,f,ensure_ascii=False,indent=2)

if __name__ == "__main__": main()
