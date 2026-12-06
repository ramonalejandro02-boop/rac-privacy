#!/usr/bin/env bash
# Instala lo que necesitan las skills de vídeo (voz gratis Edge TTS, Whisper, Playwright, fuentes). Idempotente.
set -e
pip3 install -q -U numpy scipy opencv-python-headless faster-whisper yt-dlp edge-tts deno
mkdir -p "$HOME/Documentos/Videos explicativos"
(cd "$HOME/Documentos/Videos explicativos" && { [ -d node_modules/playwright ] || npm i playwright --no-audit --no-fund; })
AQUI="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$HOME/.local/share/fonts" "$HOME/.config/fontconfig"
cp "$AQUI/../skills/gta6-curiosidades/kit/fuentes/"*.ttf "$AQUI/../skills/gta6-curiosidades/kit/fuentes/"*.woff2 "$HOME/.local/share/fonts/" 2>/dev/null || true
cp "$AQUI/fonts.conf" "$HOME/.config/fontconfig/fonts.conf"
fc-cache -f >/dev/null 2>&1 || true
echo "Kit de video listo"
