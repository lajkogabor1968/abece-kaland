"""Generate openly licensed British Emma MP3s for the written Young Stars study stories."""
from pathlib import Path
import hashlib
import io
import json
import subprocess
import numpy as np
import soundfile as sf
from kokoro import KPipeline
import torch

root = Path(__file__).resolve().parents[1]
folder = root / 'digitalis-tanulomuhely'
dest = folder / 'young-stars-en-audio'
manifest = folder / 'young-stars-en-audio.js'
dest.mkdir(exist_ok=True)
js = r"""
const fs=require('fs');
const w={};
new Function('window',fs.readFileSync('young-stars-data.js','utf8'))(w);
const segmenter=new Intl.Segmenter('en',{granularity:'sentence'});
const normalize=s=>s.normalize('NFC').replace(/\s+/gu,' ').trim();
const list=w.YoungStarsData.flatMap(b=>b.units.flatMap(u=>[
 u.story.join(' '),
 ...u.story.flatMap(line=>[...segmenter.segment(line)].map(x=>x.segment.trim()))
]));
console.log(JSON.stringify([...new Set(list.map(normalize))]));
"""
texts = json.loads(subprocess.check_output(['node', '-e', js], cwd=folder, text=True))
if not 200 <= len(texts) <= 300 or any(len(x)>450 for x in texts):
    raise RuntimeError(f'Unexpected Young Stars study speech queue: {len(texts)}')
torch.set_num_threads(2)
pipeline = None
catalog = {}
for text in texts:
    digest = hashlib.sha256(('young-stars|kokoro-82m-v1|bf_emma|0.90|'+text).encode()).hexdigest()[:32]
    relative = f'young-stars-en-audio/{digest}.mp3'
    path = folder / relative
    catalog[text] = relative
    if path.exists() and path.stat().st_size>1000:
        continue
    if pipeline is None:
        pipeline = KPipeline(lang_code='b',repo_id='hexgrad/Kokoro-82M',device='cpu')
    chunks = [np.asarray(audio,dtype=np.float32) for _,_,audio in pipeline(text,voice='bf_emma',speed=.90) if audio is not None]
    if not chunks:
        raise RuntimeError(f'No speech generated for {text!r}')
    wave = np.concatenate([x for chunk in chunks for x in (chunk,np.zeros(2400,dtype=np.float32))])
    wav = io.BytesIO()
    sf.write(wav,wave,24000,format='WAV')
    temp = path.with_suffix('.tmp.mp3')
    subprocess.run(['ffmpeg','-nostdin','-hide_banner','-loglevel','error','-y','-i','pipe:0','-c:a','libmp3lame','-b:a','64k',str(temp)],input=wav.getvalue(),check=True)
    subprocess.run(['ffmpeg','-nostdin','-hide_banner','-loglevel','error','-xerror','-i',str(temp),'-f','null','-'],check=True)
    if temp.stat().st_size<1000:
        raise RuntimeError(f'Invalid audio for {text!r}')
    temp.replace(path)
manifest.write_text('window.YoungStarsEnglishStudyAudio = '+json.dumps(catalog,ensure_ascii=False,sort_keys=True,separators=(',',':'))+';\n',encoding='utf-8')
print(f'{len(catalog)} Young Stars study MP3s indexed')
