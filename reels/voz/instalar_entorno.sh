#!/bin/sh
# Recrea el entorno de clonación de voz si el contenedor se reinició (el de antes vivía en el scratchpad).
# Uso: sh voz/instalar_entorno.sh /ruta/al/venv
V=${1:-/tmp/clone-env}
if [ -x "$V/bin/python" ] && "$V/bin/python" -c "import chatterbox, faster_whisper" 2>/dev/null; then echo "entorno listo: $V"; exit 0; fi
python3.11 -m venv "$V" && "$V/bin/pip" install -q chatterbox-tts==0.1.7 faster-whisper==1.2.1 && echo "entorno creado: $V"
