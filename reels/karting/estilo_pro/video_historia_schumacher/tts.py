import json,sys,os,torch,torchaudio
import perth
if perth.PerthImplicitWatermarker is None: perth.PerthImplicitWatermarker = perth.DummyWatermarker
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
L=json.load(open('lines.json'));seed=int(sys.argv[1]);idx=[int(x) for x in sys.argv[2:]] or range(len(L))
m=ChatterboxMultilingualTTS.from_pretrained(device='cpu')
for i in idx:
  torch.manual_seed(seed);w=m.generate(L[i],language_id='es',audio_prompt_path='ref.wav',exaggeration=float(os.environ.get("EX","0.5")),cfg_weight=float(os.environ.get("CF","0.3")))
  torchaudio.save(f'vo/{i+1}'+os.environ.get('SUF','')+'.wav',w,m.sr);print(i+1,flush=True)
