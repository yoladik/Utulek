import subprocess, numpy as np, json, sys
from faster_whisper import WhisperModel
src, out = sys.argv[1], sys.argv[2]
raw = subprocess.run(["ffmpeg","-v","error","-i",src,"-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout
a = np.frombuffer(raw, np.float32)
m = WhisperModel("small", compute_type="int8")
segs,_ = m.transcribe(a, language="cs", word_timestamps=True)
res=[]
for s in segs:
    res.append({"start":round(s.start,2),"end":round(s.end,2),"text":s.text,"words":[{"w":w.word,"s":round(w.start,2),"e":round(w.end,2)} for w in s.words]})
json.dump(res,open(out,"w"),ensure_ascii=False,indent=1)
