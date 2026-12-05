"""Genera la voz en off del video 01 con Kokoro (sin conexión, licencia Apache-2.0).
Requisitos: pip install kokoro-onnx soundfile faster-whisper
Modelo: kokoro-v1.0.onnx y voices-v1.0.bin (github.com/thewh1teagle/kokoro-onnx, releases "model-files-v1.0").
Uso: python3 generar_voz.py <carpeta_modelo> [voz]   voz: em_alex (hombre, por defecto) | ef_dora (mujer)
Salida: voz.wav (silencios recortados a ~0.1 s) y words.json (tiempo de cada palabra, para sincronizar cortes)."""
import sys, json, subprocess, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
md, voice = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else 'em_alex')
k = Kokoro(f'{md}/kokoro-v1.0.onnx', f'{md}/voices-v1.0.bin')
a, sr = k.create(open('guion.txt').read().strip(), voice=voice, speed=1.08, lang='es-419')   # es-419 = seseo latino
sf.write('raw.wav', a, sr)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'raw.wav', '-af',
                'silenceremove=start_periods=1:start_threshold=-45dB:stop_periods=-1:stop_duration=0.12:'
                'stop_threshold=-40dB:stop_silence=0.08,aresample=48000', 'voz.wav'], check=True)
from faster_whisper import WhisperModel
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', 'voz.wav', '-f', 's16le', '-ac', '1', '-ar', '16000', '-'], capture_output=True).stdout
segs, _ = WhisperModel('small', device='cpu', compute_type='int8').transcribe(
    np.frombuffer(raw, np.int16).astype(np.float32) / 32768, language='es', word_timestamps=True)
W = [[round(w.start, 2), round(w.end, 2), w.word.strip()] for s in segs for w in s.words]
json.dump(W, open('words.json', 'w'), ensure_ascii=False)
print(' '.join(w[2] for w in W))
