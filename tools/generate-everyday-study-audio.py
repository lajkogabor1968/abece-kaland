"""Build the 136 deduplicated Everyday English study clips with free Kokoro."""
from pathlib import Path
import hashlib, io, json, os, re, subprocess
import numpy as np
import soundfile as sf
from kokoro import KPipeline
import torch

root = Path(__file__).resolve().parents[1] / "digitalis-tanulomuhely"
html = (root / "real-life-english.html").read_text(encoding="utf-8")
hit = re.search(r"^const sentencePairs=(\{[^\n]+?\});const studyPron=", html, re.MULTILINE)
if not hit:
    raise RuntimeError("Missing Everyday English bilingual study lines")
texts = list(dict.fromkeys(row[0] for group in json.loads(hit[1]).values() for row in group))
if len(texts) != 136 or any(not t.strip() or len(t)>240 for t in texts):
    raise RuntimeError("Expected exactly 136 approved and deduplicated English study lines")
target = root / "audio" / "everyday-study-v1"
target.mkdir(parents=True, exist_ok=True)
entries = {}
pipeline = None
torch.set_num_threads(2)
for text in texts:
    digest = hashlib.sha256(("kokoro-82m-v1|bf_emma|0.9|" + text).encode()).hexdigest()[:20]
    path = target / (digest + ".mp3")
    entries[text] = "audio/everyday-study-v1/" + path.name
    if not path.exists() or path.stat().st_size < 1000:
        if pipeline is None:
            pipeline = KPipeline(lang_code="b", repo_id="hexgrad/Kokoro-82M", device="cpu")
        chunks = [np.asarray(audio,dtype=np.float32) for _,_,audio in pipeline(text,voice="bf_emma",speed=0.9) if audio is not None]
        if not chunks:
            raise RuntimeError("Empty speech: " + text)
        pcm = np.concatenate([x for chunk in chunks for x in (chunk, np.zeros(2100,dtype=np.float32))])
        wave = io.BytesIO()
        sf.write(wave, pcm, 24000, format="WAV")
        tmp = path.with_suffix(".tmp.mp3")
        subprocess.run(["ffmpeg","-nostdin","-hide_banner","-loglevel","error","-y","-i","pipe:0","-c:a","libmp3lame","-b:a","64k",str(tmp)],input=wave.getvalue(),check=True)
        if tmp.stat().st_size < 1000:
            raise RuntimeError("Generated MP3 is too short: " + text)
        os.replace(tmp,path)
    subprocess.run(["ffmpeg","-nostdin","-v","error","-xerror","-i",str(path),"-f","null","-"],check=True)
    print(path.name,flush=True)
(target/"manifest.js").write_text("window.EVERYDAY_STUDY_AUDIO = "+json.dumps(entries,ensure_ascii=False,indent=2)+";\n",encoding="utf-8")
print("136 deduplicated English study recordings verified",flush=True)
