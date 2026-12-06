# Investigación: skill de clips de directos + vídeos explicativos de GTA 6

Fecha: 19 de noviembre de 2026 (el mismo día de salida de GTA 6).
Objetivo: base técnica y de contenido para una skill de Claude Code que (1) saque clips verticales de directos y vídeos (facecam arriba, juego abajo) y (2) haga vídeos explicativos de curiosidades de GTA 6 con la voz de ElevenLabs.

> Nota: todo lo marcado con **(comprobar)** no lo he podido confirmar en la fuente original o depende de la versión instalada. Las URL de YouTube de la sección E se comprobaron una a una (respuesta 200 del servicio oEmbed de YouTube y datos de la API vía vidIQ) hoy, 19-11-2026.

---

## A. Descarga con yt-dlp (y alternativas)

### A.1 Requisito nuevo importante (desde noviembre de 2025)
- Desde yt-dlp **2025.11.12**, YouTube necesita un **motor de JavaScript externo**. El recomendado es **Deno** (versión 2.0 o superior). En Windows basta con poner `deno.exe` en la misma carpeta que `yt-dlp.exe` (o `winget install yt-dlp`, que instala las dependencias). El `yt-dlp.exe` oficial ya incluye el componente `yt-dlp-ejs`. Sin esto, faltan formatos o falla YouTube.
  Fuente: [yt-dlp issue #15012](https://github.com/yt-dlp/yt-dlp/issues/15012)
- Mantener yt-dlp actualizado (`yt-dlp -U`): YouTube cambia a menudo (SABR, PO tokens). Fuentes: [issue #15043](https://github.com/yt-dlp/yt-dlp/issues/15043), [issue #15782](https://github.com/yt-dlp/yt-dlp/issues/15782)

### A.2 Opciones útiles (README oficial)
Fuente: [README de yt-dlp](https://github.com/yt-dlp/yt-dlp/blob/master/README.md)

| Opción | Para qué |
|---|---|
| `--download-sections "*1:23:40-1:24:30"` | Descarga **solo un tramo** (el `*` indica tiempo; sin `*` es un capítulo por regex). Ejemplo oficial: `"*10:15-inf"`. Se puede repetir para varios tramos. |
| `--force-keyframes-at-cuts` | Corte exacto en el tramo (recodifica; más lento pero sin fotogramas negros/congelados al inicio). |
| `--live-from-start` | Graba un directo **desde el principio** (experimental; YouTube, Twitch y pocos más). |
| `--wait-for-video 60` | Espera a que empiece un directo programado. |
| `-S "res:1080,fps"` | Ordena formatos: prefiere 1080p y más fps. `-S "vcodec:h264,res:1080,acodec:aac"` para máxima compatibilidad. |
| `--write-subs --sub-langs live_chat` | Descarga el **chat** de un directo de YouTube como «subtítulo» (archivo `.live_chat.json`). Excluirlo: `--sub-langs all,-live_chat`. |
| `--print` / `-O` | Imprime un campo o plantilla (p. ej. duración, título, heatmap) sin descargar. |
| `--skip-download` | Solo metadatos/subtítulos/chat. |

### A.3 Comandos concretos

```bash
# 1) Metadatos + "most replayed" (heatmap) de un vídeo de YouTube, sin descargar
yt-dlp --skip-download --print "%(heatmap)j" "https://www.youtube.com/watch?v=VIDEO_ID" > heatmap.json
#   (alternativa) yt-dlp -j --skip-download URL  -> JSON completo, campo "heatmap"

# 2) Chat de un directo YA TERMINADO de YouTube (chat completo de la repetición)
yt-dlp --skip-download --write-subs --sub-langs live_chat -o "chat.%(ext)s" "URL"
#   -> chat.live_chat.json (una acción por línea; cada mensaje lleva videoOffsetTimeMsec)

# 3) Descargar solo el tramo de un clip (1080p, corte exacto)
yt-dlp -S "res:1080,fps" --download-sections "*1:23:10-1:24:20" --force-keyframes-at-cuts \
       -o "tramo_%(id)s_%(section_start)s.%(ext)s" "URL"

# 4) Directo de YouTube o Twitch EN CURSO, grabado desde el inicio
yt-dlp --live-from-start -S "res:1080" -o "directo_%(id)s.%(ext)s" "URL_DIRECTO"

# 5) VOD de Twitch (o solo un tramo)
yt-dlp -S "res:1080,fps" "https://www.twitch.tv/videos/123456789"
yt-dlp --download-sections "*2:10:00-2:12:00" "https://www.twitch.tv/videos/123456789"

# 6) Clip de Twitch
yt-dlp "https://clips.twitch.tv/NombreDelClip"
```

**Heatmap / «Lo más visto» de YouTube.** El extractor de YouTube de yt-dlp añadió en 2023 (PR #7100, cierra el issue #3888) el campo `heatmap`: una lista de tramos `{"start_time", "end_time", "value"}` con `value` normalizado entre 0 y 1. Fuente: [commit 5caf30d (mirror)](https://jfr.im/git/yt-dlp.git/commitdiff/5caf30dbc34f10b0be60676fece635b5c59f0d72). **(comprobar)** que tu versión lo sigue devolviendo: no figura en la lista de campos del README. Solo existe en vídeos con suficientes visitas (un scraper habla de unas 50 000 como mínimo, [Apify](https://apify.com/karamelo/youtube-most-replayed-scraper-heatmap-extractor)) y **no** en directos en curso. Alternativas si falla: [youtube-heatmap](https://github.com/WillianAgostini/youtube-heatmap), [ytb-most-replayed](https://www.github.com/Dorian25/ytb-most-replayed). Qué es la gráfica: [vidIQ (ES)](https://vidiq.com/es/blog/post/most-replayed-scenes-youtube-video/).

**Ojo con el chat de YouTube en directo:** en un directo EN CURSO, yt-dlp baja el chat «Destacado» (Top Chat), no el completo; en la repetición de un directo terminado sí baja el chat completo. Fuente: [issue #9943](https://github.com/yt-dlp/yt-dlp/issues/9943). Para el directo en curso, mejor chat-downloader (abajo).

### A.4 Chat de Twitch y alternativas
yt-dlp **no** baja el chat de los VOD de Twitch (la antigua API «rechat» v5 ya no existe). Opciones:

**TwitchDownloaderCLI** (recomendado para VOD/clips de Twitch). Fuente: [README de la CLI](https://github.com/lay295/TwitchDownloader/blob/master/TwitchDownloaderCLI/README.md)
```bash
# Chat completo de un VOD a JSON (el formato lo marca la extensión: .json, .html o .txt)
TwitchDownloaderCLI chatdownload --id 612942303 -o chat.json
# Solo un tramo del chat
TwitchDownloaderCLI chatdownload --id 612942303 -b 1:20:00 -e 1:30:00 -o chat_tramo.json
# Texto plano con tiempos relativos (muy cómodo para que lo lea Claude)
TwitchDownloaderCLI chatdownload --id 612942303 --timestamp-format Relative -o chat.txt
# Vídeo de un tramo del VOD (calidad concreta)
TwitchDownloaderCLI videodownload --id 612942303 -q 1080p60 -b 0:01:40 -e 0:03:20 -o tramo.mp4
```
Opciones: `-E/--embed-images` (mete emotes; archivo más grande), `--bttv/--ffz/--stv` (emotes de terceros, necesitan `-E`), `--compression Gzip`, `--collision Overwrite`.

**chat-downloader (Python, xenova)** – YouTube (directos, repeticiones, estrenos) y Twitch (directos, VOD, clips), sin login. Fuentes: [GitHub](https://github.com/xenova/chat-downloader), [documentación CLI](https://chat-downloader.readthedocs.io/en/latest/cli.html)
```bash
pip install chat-downloader
chat_downloader "URL" --output chat.json                       # JSON
chat_downloader "URL" -s 1:00:00 -e 1:30:00 --output tramo.json  # solo un tramo
chat_downloader "URL_YT" --chat_type live --output chat.json     # YouTube: chat completo (no «destacado»)
chat_downloader "URL_DIRECTO" --inactivity_timeout 600 --output chat_vivo.json  # directo en curso
```

**Otros:** Twitch Chat Downloader (`tcd`, usa API antigua; no recomendado), el script de mpv que lee la API de comentarios de un VOD ([mpv-twitch-chat](https://redirect.github.com/CrendKing/mpv-twitch-chat)).

**Nota práctica:** los VOD de Twitch caducan (normalmente en días o semanas según el tipo de cuenta) y algunos son solo para suscriptores: la skill debe descargarlos pronto o trabajar con la repetición subida a YouTube.

---

## B. Detectar momentos graciosos o destacados

### B.1 Qué hacen las herramientas conocidas (solo el método)

| Herramienta | Método (según su web o terceros) |
|---|---|
| **Opus Clip** | Transcribe y puntúa cada clip con una «puntuación de viralidad» de 0 a 99 ([ayuda oficial](https://help.opus.pro/docs/article/virality-score)). Terceros dicen que mira gancho, fluidez, valor y tendencia ([wiki](https://artificial-intelligence-wiki.com/ai-for-content-creators/ai-image-and-video-generation/opus-clip-viral-score-explained/)). Una prueba independiente tiró ~40 % de los clips ([BigVU](https://bigvu.tv/blog/opus-clip-tested-2026-where-ai-wins-40-percent-discard/)). Para directos, su receta: medir la **velocidad del chat en ventanas de 10 s**, comparar con la línea base, marcar picos «varias veces por encima», **empezar el clip ~30 s antes del pico** (el chat reacciona tarde), contar los muros de emotes y ordenar por tamaño del pico ([Opus: «Clip the moments your live chat exploded»](https://www.opus.pro/mcp/inspiration/clip-the-moments-your-live-chat-exploded)). |
| **Vizard** | Analiza habla, ritmo y señales de interés; detecta al que habla y lo centra en 9:16 ([blog Vizard](https://vizard.ai/blog/vizard-now-automatically-centers-the-active-speaker), [Klap](https://klap.app/blog/vizard-ai-review)). |
| **StreamLadder** | Plantillas verticales facecam + juego; su «Smart Auto-Layout» detecta cámara y juego y el usuario solo retoca ([caso de cliente](https://www.streamladder.com/blog/from-chaotic-clips-to-consistent-growth-how-ghostkai-scaled-his-horror-brand-with-streamladder)). ClipGPT saca ~10 clips por directo según un competidor ([Eklipse](https://eklipse.gg/compare/eklipse-vs-streamladder/)). |
| **Eklipse** | IA «que conoce el juego»: lee killfeeds y pantallas de victoria en miles de juegos; motor nuevo para reacciones y picos emocionales en Just Chatting ([Eklipse](https://eklipse.gg/compare/eklipse-vs-streamladder/)). |
| **Powder** | Más de 40 modelos propios por juego, análisis de audio y **detección de risa**, emociones de la voz; ~17 momentos por VOD ([TechCrunch](https://techcrunch.com/2023/11/20/powder-an-ai-clipping-tool-for-gaming-can-detect-when-a-creator-yells-during-a-stream), [CORDIS](https://cordis.europa.eu/project/id/190156232/reporting)). |
| **Sizzle** | Analiza vídeo, audio y chat a la vez y une los picos de chat con la jugada; clips de 30-60 s ([Eklipse vs Sizzle](https://eklipse.gg/compare/eklipse-vs-sizzle)). |

Lecciones útiles de un artículo técnico ([dev.to](https://dev.to/jacobpark/how-gaming-highlight-detection-actually-works-and-why-its-harder-than-it-looks-3med)): no sumar señales a lo bruto; colocar el pico hacia el **70 % del clip** (mucha previa, remate corto); y **enseñar ~5 candidatos** para aprobar o rechazar en vez de uno solo.

### B.2 Señales y cómo medirlas (de más barata a más cara)

1. **Chat (la mejor señal en directos).**
   - Mensajes por ventana de 5-10 s; línea base = mediana de los últimos 5 min; puntuación = (ventana − mediana) / MAD (desviación absoluta mediana).
   - **Risa:** `KEKW`, `LUL`, `LULW`, `OMEGALUL`, `ICANT`, `pepeLaugh`, `KEKL`, `xd/XD/xdd`, `jaja+`, `jsjs+`, `lmao`, `LMAO`, `💀`, `😂`, `🤣`.
   - **Sorpresa/hype:** `Pog`, `PogChamp`, `POGGERS`, `W`, `WTF`, `omg`, `?????`, `NOOO`, `Clip it/clipéalo`.
   - Contar también usuarios únicos (evita que un solo spammer cree picos) y muros de emotes.
   - Desfase: el chat llega varios segundos tarde → empezar el clip 20-30 s antes del pico ([Opus](https://www.opus.pro/mcp/inspiration/clip-the-moments-your-live-chat-exploded)).
   - Proyectos abiertos para inspirarse: [auto-clip-tool](https://github.com/mipacd/auto-clip-tool) (VTubers, chat de YouTube), [stream-clipper](https://github.com/nirvagold/stream-clipper) (lee JSON de TwitchDownloader).
2. **«Lo más visto» (heatmap) de YouTube:** picos de `value` = lo que la gente repite. Ideal para vídeos ya publicados (A.3).
3. **Volumen del audio** (gritos, explosiones) con ffmpeg:
   ```bash
   ffmpeg -i video.mp4 -vn -af "astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level:file=rms.txt" -f null -
   ffmpeg -i video.mp4 -vn -af ebur128=framelog=verbose -f null - 2> loudness.txt   # sonoridad momentánea
   ```
4. **Detector de risa (audio):**
   - **YAMNet** (TensorFlow, 521 clases de AudioSet): clase **13 «Laughter»** y vecinas 14-18 (Baby laughter, Giggle, Snicker, Belly laugh, Chuckle). Ventanas de ~0,96 s. Fuentes: [README YAMNet](https://github.com/tensorflow/models/blob/master/research/audioset/yamnet/README.md), [tutorial oficial](https://tensorflow.org/hub/tutorials/yamnet), [mapa de clases](https://huggingface.co/camstack/camstack-models/blob/main/audioClassification/yamnet/tf/assets/yamnet_class_map.csv). Confirmar el índice con `model.class_map_path()`.
   - **AST** (Hugging Face, más preciso, va con GPU): `MIT/ast-finetuned-audioset-10-10-0.4593` con `pipeline("audio-classification")`, audio a 16 kHz ([modelo](https://huggingface.co/MIT/ast-finetuned-audioset-10-10-0.4593)).
   - **PANNs** (`panns-inference`, AudioSet) también trae «Laughter».
   - Detector dedicado: [jrgillick/laughter-detection](https://www.github.com/jrgillick/laughter-detection) (`--threshold 0.5 --min_length 0.2` por defecto).
   - Truco: el juego también tiene risas de NPC → combinar la risa con «hay voz del streamer» (Whisper) y con el chat.
5. **Transcripción con Whisper + LLM:** faster-whisper/WhisperX con marcas de tiempo por palabra; Claude lee el texto de los candidatos (±60 s) y decide inicio/fin limpios (frase completa), da nota 1-10 de «gracioso/sorprendente/se entiende sin contexto», título y gancho.

### B.3 Fórmula recomendada
`puntuación = 0,40·chat_z + 0,20·risa_chat + 0,15·risa_audio + 0,10·volumen_z + 0,15·heatmap` (lo que no exista se reparte entre lo demás). Elegir picos con separación mínima de 90 s, crear ventana [pico − 25 s, pico + 12 s], pasar los 10-15 mejores al LLM y quedarse con 5 para que la persona los apruebe.

---

## C. Layout vertical: cámara arriba, juego abajo

### C.1 Detectar dónde está la facecam
1. **Muestrear** 30-60 fotogramas repartidos por el tramo: `ffmpeg -i tramo.mp4 -vf fps=1/5,scale=1280:-2 f_%03d.png`.
2. **Detectar caras** en cada fotograma:
   - MediaPipe Face Detector (Tasks API, modelo BlazeFace; «full-range» para caras pequeñas) ([guía Python](https://developers.google.com/edge/mediapipe/solutions/vision/face_detector/python?authuser=2)), o
   - OpenCV YuNet (`cv2.FaceDetectorYN`), rápido y sin dependencias extra; Haar cascades solo como último recurso.
3. **Quedarse con la cara estable**: agrupar cajas por posición; la de la facecam aparece en >60 % de los fotogramas casi en el mismo sitio (desviación pequeña). Las caras de personajes del juego se mueven y cambian → se descartan.
4. **Encontrar el rectángulo de la cámara** alrededor de esa cara:
   - Media de bordes Canny en el tiempo → los bordes que **no se mueven** (marco del overlay) quedan marcados; buscar las 4 líneas rectas más fuertes que encierran la cara.
   - O bien: varianza temporal por píxel; la zona de cámara tiene un movimiento distinto al del juego.
   - Si no hay marco (cámara recortada con croma, sin rectángulo): usar la caja de la cara ampliada (~3× ancho, ~3,5× alto) y ajustada a la proporción de destino.
5. **Confirmar con la persona**: generar una miniatura con el rectángulo dibujado (`drawbox`) antes de renderizar, y **guardar el layout por streamer** (como las plantillas guardadas de StreamLadder/Cross Clip) para no repetirlo.
6. Si no hay facecam → layout de juego a pantalla completa con fondo desenfocado.

### C.2 Recorte con ffmpeg a 1080×1920
Cámara arriba 1080×640 (1/3) y juego abajo 1080×1280 (2/3). Para un directo 1920×1080: el juego se recorta al centro a 912×1080 (misma proporción que 1080×1280). `CX, CY, CW, CH` = rectángulo de la cámara detectado.

```bash
ffmpeg -ss 01:23:15 -to 01:24:02 -i directo.mp4 -filter_complex "
[0:v]split=2[a][b];
[a]crop=CW:CH:CX:CY,scale=1080:640:force_original_aspect_ratio=increase,crop=1080:640,setsar=1[cam];
[b]crop=912:1080:(iw-912)/2:0,scale=1080:1280,setsar=1[game];
[cam][game]vstack=inputs=2,fps=60,format=yuv420p[v]" \
-map "[v]" -map 0:a -af loudnorm=I=-14:TP=-1:LRA=11 \
-c:v h264_nvenc -preset p5 -cq 19 -c:a aac -b:a 192k clip_vertical.mp4
```
- Si la facecam cae dentro del recorte del juego, taparla en la parte de abajo (`delogo` o `boxblur` en esa zona) o desplazar el recorte del juego (`x` distinto del centro).
- Sin GPU: `-c:v libx264 -crf 18 -preset medium`.
- Variante «fondo desenfocado» (sin cámara): `[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=20[bg];[0:v]scale=1080:-2[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2`.
- Referencias: [documentación de filtros de FFmpeg](https://www.ffmpeg.org/ffmpeg-filters.html) (crop, scale, vstack), [recorte y escalado a 9:16](https://dev.to/javidjamae/how-to-crop-and-resize-video-with-ffmpeg-3fb1) (ojo: dimensiones impares rompen H.264), [vstack con anchos iguales](https://lists.ffmpeg.org/pipermail/ffmpeg-user/2021-February/051862.html), [réplica de la plantilla de StreamLadder con ffmpeg](https://dev.to/dak425/how-to-replicate-the-output-of-the-fullscreen-template-from-streamladder-684).

---

## D. Derechos y normas (lo que la skill debe avisar)

**No es asesoramiento legal; resumen práctico.**

1. **El streamer es el dueño de su directo.** Que Twitch deje hacer clips a los espectadores no da licencia para subirlos a otras redes ([resumen](https://androidexperto.com/twitch-clips-and-copyright-what-you-can-reuse-share-or-claim-as-fair-use/); [Twitch Creator Camp: derechos de autor](https://twitch.tv/creatorcamp/paths/getting-started-on-twitch/copyrights-and-your-channel)). Lo seguro: **permiso por escrito** del streamer (muchos tienen «programas de clippers») o usar solo contenido propio.
2. **España/UE.** El derecho de cita (art. 32 LPI) exige obra ya divulgada, fragmento, fin de análisis/comentario/crítica, **fines docentes o de investigación**, en la medida justificada y **citando autor y fuente** ([art. 32 LPI](https://www.supercontable.com/informacion/ley_gestion/Art._32._R.D.Leg._1-1996-_Ley_de_Propiedad_Intelectual.html), [UPO](https://upo.es/biblioteca/servicios/pubdig/propiedadintelectual/tutoriales/derechos_autor/htm_16.htm)). Un canal de clips con fines comerciales normalmente **no** entra ahí. La Directiva 2019/790 (art. 17.7) protege en plataformas la cita, crítica, reseña, parodia y pastiche ([EUR-Lex](https://eur-lex.europa.eu/eli/dir/2019/790/oj)); en España se transpuso con el RDL 24/2021 ([Cuatrecasas](https://www.cuatrecasas.com/es/spain/articulo/ue-transposicion-de-la-directiva-ue-2019-790-i)). El «fair use» de EE. UU. no existe como tal en España.
3. **YouTube (monetización).** Política de **contenido reutilizado**: clips, recopilaciones y reacciones se pueden monetizar solo si añaden **valor original importante** (comentario, edición, educación); **tener permiso no basta** para esta política, y puede quitar la monetización de todo el canal ([ayuda de YouTube](https://support.google.com/youtube/answer/1311392?hl=en), [vidIQ 2026](https://vidiq.com/blog/post/youtube-reused-content-policy-guide/)). En julio de 2025 se renombró «contenido repetitivo» a «contenido no auténtico», sin cambiar lo de clips ([SEJ](https://www.searchenginejournal.com/youtube-monetization-update-spam-not-reaction-channels/550755/)).
4. **TikTok.** El contenido **no original o resubido sin cambios creativos** no entra en «Para ti»; si se repite, toda la cuenta puede quedar sin recomendaciones temporalmente ([normas de TikTok](https://www.tiktok.com/community-guidelines/en/integrity-authenticity/), [anuncio](https://newsroom.tiktok.com/en-ie/safeguarding-recommendations-update)).
5. **Rockstar / GTA 6.** Su política permite vídeos de juego **no comerciales**; retira material **previo a la salida o filtrado**, cinemáticas aisladas (sí valen dentro de un gameplay largo o comentado) y se reserva quitar lo que quiera; para usos comerciales hay que pedir licencia a copyright@take2games.com ([política de Rockstar](https://support.rockstargames.com/articles/200153756/rockstar-games-video-policy), [GameSpot](https://www.gamespot.com/articles/rockstar-outlines-user-upload-policy-on-gtav-launch-day/1100-6414525/)). **(comprobar)** el texto actual: la página no cargó hoy.
6. **Música.** La radio del juego y la música del directo pueden dar **reclamaciones de Content ID** o silenciar el clip; Rockstar avisa de que los artistas pueden monetizar o bloquear esos vídeos. Twitch ha borrado clips antiguos por música ([EU IP Helpdesk](https://intellectual-property-helpdesk.ec.europa.eu/news-events/news/twitch-and-copyright-infringement-claims-2020-06-18_en)). La skill debería bajar o quitar la música de fondo si la detecta.

**Aviso que debería mostrar la skill antes de exportar:** «¿Tienes permiso de [streamer]? Añade comentario/edición propia, cita al creador en el texto y en pantalla, y evita la música con derechos».

---

## E. GTA 6: estado actual y vídeos de referencia

### E.1 Estado a 19 de noviembre de 2026
- **Ha salido hoy, 19-11-2026**, en **PS5 y Xbox Series X|S** (desbloqueo a medianoche hora local; precarga desde el 10-11). **Sin fecha para PC**. ([Rockstar](https://www.rockstargames.com/VI), [CBS News](https://www.cbsnews.com/news/grand-theft-auto-6-release-date-price-what-to-know/))
- Retrasos: otoño de 2025 → 26-05-2026 → 19-11-2026 ([GamesRadar](https://www.gamesradar.com/games/grand-theft-auto/gta-6-delayed-6-more-months-as-rockstar-commits-to-november-2026-and-says-sorry)).
- Precio: 79,99 $ estándar / 99,99 $ Ultimate. Ocupa hasta 212 GB. Reservas desde el 25-06-2026 ([CBS](https://www.cbsnews.com/news/grand-theft-auto-6-release-date-price-what-to-know/)).
- Ventas: **19 millones** de unidades y **1840 M$** al lanzamiento según Sensor Tower ([CBS](https://www.cbsnews.com/news/grand-theft-auto-6-release-date-price-what-to-know/)).
- Crítica: **99 en Metacritic con 150 reseñas** ([Tom's Guide, directo de lanzamiento](https://www.tomsguide.com/live/news/gta-6-launch-day-live-updates-november-19-2026)).
- Historia: Jason Duval y Lucia Caminos en Vice City, estado de Leonida (inspirado en Florida). Música original de **Justice** ([CBS](https://www.cbsnews.com/news/grand-theft-auto-6-release-date-price-what-to-know/)).
- GTA Online de GTA 6: sin confirmar (Bloomberg hablaba de 2027) ([Beebom](https://beebom.com/gta-6-release-date/)).
- Vídeos oficiales (según [rockstargames.com/VI](https://www.rockstargames.com/VI/launch-trailer)): Tráiler 1 (04-12-2023), Tráiler 2 (06-05-2025), «An Extended Look» (27-08-2026, 26:48, estreno en Netflix), Launch Trailer (15-10-2026), «Out Now» (19-11-2026).

### E.2 Vídeos y directos de referencia (todas las URL comprobadas hoy)

| # | Vídeo | Canal | Idioma | Por qué sirve |
|---|---|---|---|---|
| 1 | [Grand Theft Auto VI Trailer 1](https://www.youtube.com/watch?v=QdBZY2fkU-0) | Rockstar Games | EN | ~308 M de visitas. Material oficial para curiosidades (récords, canción de Tom Petty). Tiene heatmap seguro. |
| 2 | [Grand Theft Auto VI Trailer 2](https://www.youtube.com/watch?v=VQRLujxTm3c) | Rockstar Games | EN | ~192 M. Personajes y lugares de Leonida. |
| 3 | [Grand Theft Auto VI Launch Trailer](https://www.youtube.com/watch?v=rz1B4B2yBZY) | Rockstar Games | EN | ~85 M. Canción de Justice «Flower in a Hurricane». |
| 4 | [Grand Theft Auto VI: An Extended Look](https://www.youtube.com/watch?v=tJbzMqJGH4k) | Rockstar Games | EN | 26 min de gameplay oficial: perfecto para probar el **heatmap** y sacar curiosidades. |
| 5 | [iShowSpeed Reacts To Grand Theft Auto VI Trailer 2](https://www.youtube.com/watch?v=E07OTlhncP0) | Live Speedy | EN | Reacción con facecam muy expresiva: caso de prueba ideal de **risa/gritos** y layout cámara + vídeo. |
| 6 | [REACCIONANDO a GTA VI Tráiler de Lanzamiento](https://www.youtube.com/watch?v=NelZ43182hE) | TheGrefg | ES | Reacción corta en español con cámara. |
| 7 | [PLAYING GTA 6 FOR THE FIRST TIME (PART 1)](https://www.youtube.com/watch?v=VZqAPdUvqnQ) | Kai Cenat Live | EN | **Directo de YouTube de 11,5 h** con repetición de chat: el mejor caso para probar picos de chat (`--sub-langs live_chat`). Kai emite también en [twitch.tv/kaicenat](https://www.twitch.tv/kaicenat). |
| 8 | [🔴PLAYING GTA 6 RIGHT NOW GET IN HERE!](https://www.youtube.com/watch?v=hwSg39yIBGU) | IShowSpeed | EN | Estaba **en directo** al consultarlo: sirve para demostrar `--live-from-start` y chat en vivo. |
| 9 | [Historia del entretenimiento 🦩 - Grand Theft Auto VI #1](https://www.youtube.com/watch?v=Iv5554I-7eg) | IlloJuan | ES | Directo de Twitch resubido (3 h 54 min). Su Twitch: [twitch.tv/illojuan](https://www.twitch.tv/illojuan) → probar VOD + chat con TwitchDownloaderCLI. |
| 10 | [🔴 GTA 6 EN VIVO 🔥! RDJAVI 🌎](https://www.youtube.com/watch?v=dmd5f5knGrw) | RDjavi | ES | Directo de YouTube de casi 12 h en español con chat: picos de «jajaja/XD». |
| 11 | [ESTE JUEGO ES INCREIBLE (GTA 6, Capitulo 1)](https://www.youtube.com/watch?v=iJBRYwSiYGE) | Rubius Z | ES | Gameplay comentado con cámara (1 h 51 min); Rubius emite en [twitch.tv/rubius](https://www.twitch.tv/rubius). |
| 12 | [GTA 6 - ANÁLISIS SIN SPOILERS…](https://www.youtube.com/watch?v=iQlqF0_zDJQ) | Vandal | ES | Análisis serio: referencia de datos y de estructura para vídeos explicativos. |
| 13 | [GTA 6 Launch Trailer: Everything New YOU MISSED](https://www.youtube.com/watch?v=FV93IVwJP_4) | TGG | EN | Formato «detalles que no viste», ideal para inspirar curiosidades. (También: [IGN, 99 Details](https://www.youtube.com/watch?v=bMq4OtZTigk)). |
| 14 | [Encontré 42 ANIMALES OCULTOS en GTA 6](https://www.youtube.com/watch?v=fZagYSJ7WAk) | Lottik | ES | Canal pequeño (14,6 mil subs) con 660 mil visitas: prueba de que el formato curiosidad sin cara funciona. |
| 15 | [Joe Bart On Streamers Using New Zealand VPNs…](https://www.youtube.com/watch?v=1V2z3-1emS4) | JOE CLIPPER | EN | Ejemplo real de **canal de clips vertical** de un streamer (1,8 M de visitas en un día). |

---

## F. 10 ideas de vídeos explicativos/curiosidades (con datos verificables)

1. **«El tráiler que rompió YouTube»** – Tráiler 1: 93 M de visitas en su primer día en YouTube; Tráiler 2: 475 M en 24 h sumando plataformas, «el mayor lanzamiento de vídeo de la historia» según Rockstar. Fuentes: [TechRadar](https://www.techradar.com/gaming/the-latest-grand-theft-auto-6-trailer-has-set-a-major-record-by-racking-up-475-million-views-in-just-24-hours), [VGC](https://www.videogameschronicle.com/news/at-nearly-half-a-billion-views-rockstar-says-gta-6s-new-trailer-is-the-biggest-video-launch-of-all-time).
2. **«Lo filtraron y tuvieron que sacarlo un día antes»** – El Tráiler 1 salió antes de lo previsto (04-12-2023) por una filtración. Fuentes: [GamesRadar](https://www.gamesradar.com/gta-6-trailer-1), [Vandal](https://vandal.elespanol.com/noticia/1350767481/los-desarrolladores-de-gta-6-se-sintieron-muy-decepcionados-por-la-filtracion-de-su-primer-trailer/).
3. **«El chaval de 18 años que hackeó Rockstar»** – Arion Kurtaj filtró al menos 90 vídeos de desarrollo en 2022; en diciembre de 2023 recibió una orden de internamiento hospitalario indefinido; Rockstar cifró el daño en 5 M$. Fuentes: [CBS News](https://cbsnews.com/newyork/news/grand-theft-auto-leak-teen-hacker-hospitalized), [VGC](https://videogameschronicle.com/news/gta-6-hacker-sentenced-to-an-indefinite-hospital-order), [Engadget](https://www.engadget.com/gta-6-hacker-is-sentenced-to-an-indefinite-hospitalization-194251395.html).
4. **«Florida Man existe de verdad»** – Escenas del Tráiler 1 recrean vídeos virales reales de Florida (el «Florida Joker», el caimán entrando en una tienda…). Fuentes: [PC Gamer](https://www.pcgamer.com/gta-6s-first-trailer-has-recreations-of-a-load-of-real-viral-video-moments-in-it-and-it-looks-like-rockstars-version-of-tiktok-will-play-a-big-part), [Know Your Meme](https://knowyourmeme.com/editorials/every-reference-to-real-life-videos-in-the-grand-theft-auto-vi-trailer).
5. **«Una canción de 1989 resucitada»** – «Love Is a Long Road» de Tom Petty subió un 36 979 % en Spotify la semana del tráiler. Fuentes: [PC Gamer](https://pcgamer.com/spotify-registers-ridiculous-increase-in-tom-petty-streams-as-gta-6-trailer-drives-everyone-dad-rock-mad), [GameSpot](https://www.gamespot.com/articles/gta-6-trailer-helps-tom-petty-song-surge-37000-on-spotify/1100-6519729/).
6. **«El juego más caro de la historia»** – Analistas estiman más de 1000 M$ de desarrollo (Rockstar no lo confirma); 19 M de copias y 1840 M$ el día de salida. Fuente: [CBS News](https://www.cbsnews.com/news/grand-theft-auto-6-release-date-price-what-to-know/).
7. **«Dos retrasos y una fecha: 19 de noviembre»** – Otoño 2025 → mayo 2026 → noviembre 2026, y por qué Rockstar pidió perdón. Fuentes: [GamesRadar](https://www.gamesradar.com/games/grand-theft-auto/gta-6-delayed-6-more-months-as-rockstar-commits-to-november-2026-and-says-sorry), [PC Gamer](https://www.pcgamer.com/games/action/grand-theft-auto-6-is-delayed-to-november-these-extra-months-will-allow-us-to-finish-the-game-with-the-level-of-polish-you-have-come-to-expect-and-deserve).
8. **«Leonida en 60 segundos»** – Vice City y las regiones vistas en el Tráiler 2 (Leonida Keys, Grassrivers, Port Gellhorn, Ambrosia, Mount Kalaga) comparadas con la Florida real. Fuentes: [Rockstar](https://www.rockstargames.com/VI), [IGN, 89 detalles del Tráiler 2](https://www.youtube.com/watch?v=JmKZUB1NBag).
9. **«La banda sonora: Justice + Tame Impala + SZA»** – Banda sonora original adaptativa de Justice; «Flower in a Hurricane» en el Launch Trailer; álbum de 30 temas el 11 de diciembre. Fuentes: [Rockstar Launch Trailer](https://www.rockstargames.com/VI/launch-trailer), [CBS News](https://www.cbsnews.com/news/grand-theft-auto-6-release-date-price-what-to-know/), [Wccftech](https://wccftech.com/rockstar-gta-vi-90-second-launch-trailer-justice-sza-tame-impala/).
10. **«Lo que GTA 6 ya no te deja hacer»** – Por primera vez en 25 años no se pueden contratar trabajadoras sexuales; solo romance entre Jason y Lucia. Fuente: [PlayStation LifeStyle](https://www.playstationlifestyle.net/2026/11/19/gta-6-breaks-25-year-grand-theft-auto-tradition).
11. (extra) **«¿Y en PC cuándo?»** – Sin fecha; históricamente el PC llega 12-18 meses después. Fuente: [CBS News](https://www.cbsnews.com/news/grand-theft-auto-6-release-date-price-what-to-know/).
12. (extra) **«Netflix estrenó un gameplay»** – «An Extended Look» se estrenó en Netflix el 27-08-2026 antes que en YouTube. Fuentes: [Netflix Tudum](https://www.netflix.com/tudum/articles/grand-theft-auto-6-extended-first-look), [Game Informer](https://gameinformer.com/2026/08/06/grand-theft-auto-vi-is-getting-an-extended-look-on-netflix-august-27).

**Voz:** ElevenLabs devuelve audio + tiempos por carácter con `POST /v1/text-to-speech/{voice_id}/with-timestamps` (campos `audio_base64` y `alignment`), lo que permite subtítulos palabra a palabra y animar cada idea en su palabra ([docs ElevenLabs](https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps)). Ya existen las skills `videos-explicativos-claude` y `gta6-curiosidades` en este equipo que hacen esta parte.

---

## Resumen: método recomendado para la skill (paso a paso)

1. **Entrada:** URL (YouTube vídeo/directo, VOD o clip de Twitch) + nº de clips + idioma. Comprobar `yt-dlp -U`, Deno, ffmpeg, TwitchDownloaderCLI.
2. **Aviso de derechos** (D): preguntar si hay permiso del streamer; recordar añadir valor propio y citar.
3. **Metadatos y señales baratas sin descargar el vídeo:**
   - YouTube: `yt-dlp --skip-download --print "%(heatmap)j" URL > heatmap.json`
   - Chat YouTube (repetición): `yt-dlp --skip-download --write-subs --sub-langs live_chat -o chat URL`
   - Chat Twitch VOD: `TwitchDownloaderCLI chatdownload --id ID -o chat.json`
   - Directo en curso: `chat_downloader URL --output chat.json` + `yt-dlp --live-from-start URL`
4. **Audio ligero** (solo audio, 16 kHz): `yt-dlp -f ba -x --audio-format wav URL` → volumen con `ebur128`/`astats` + YAMNet clase 13 «Laughter».
5. **Puntuar** en ventanas de 10 s: picos de chat sobre la mediana, emotes de risa (KEKW, LUL, OMEGALUL, jaja, XD, 💀), risa en audio, volumen y heatmap; picos separados ≥90 s.
6. **Ventana del candidato:** [pico − 25 s, pico + 12 s] (el chat llega tarde; el pico cae hacia el 70 % del clip).
7. **Transcribir solo los candidatos** con faster-whisper (palabras con tiempo) y que **Claude** elija inicio/fin en frase completa, puntúe 1-10, y proponga título y gancho. Enseñar 5 candidatos a la persona.
8. **Descargar solo los tramos elegidos:** `yt-dlp -S "res:1080,fps" --download-sections "*INICIO-FIN" --force-keyframes-at-cuts URL`.
9. **Detectar la facecam** (MediaPipe/YuNet en 30-60 fotogramas + bordes estáticos), enseñar la miniatura con el rectángulo y guardar el layout por streamer.
10. **Render vertical** 1080×1920 (cámara 1080×640 arriba, juego 1080×1280 abajo) con `crop/scale/vstack`, `fps=60`, `loudnorm=I=-14`, NVENC.
11. **Acabado** con la skill `editar-reels-claude` (subtítulos con palabra clave, zooms, SFX) y crédito al streamer en pantalla.
12. **Parte 2 (explicativos GTA 6):** tema de la lista F → guion de 35-50 s con fuente por dato → voz de ElevenLabs con `/with-timestamps` → animación (skills `gta6-curiosidades` / `videos-explicativos-claude`) → máster −14 LUFS.

Comandos clave de un vistazo:
```bash
yt-dlp -U
yt-dlp --skip-download --print "%(heatmap)j" URL
yt-dlp --skip-download --write-subs --sub-langs live_chat -o chat URL
TwitchDownloaderCLI chatdownload --id VOD_ID -o chat.json
chat_downloader URL --chat_type live --output chat.json
yt-dlp --live-from-start URL
yt-dlp -S "res:1080,fps" --download-sections "*1:23:10-1:24:20" --force-keyframes-at-cuts URL
ffmpeg -i in.mp4 -filter_complex "[0:v]split=2[a][b];[a]crop=CW:CH:CX:CY,scale=1080:640:force_original_aspect_ratio=increase,crop=1080:640[c];[b]crop=912:1080:(iw-912)/2:0,scale=1080:1280[g];[c][g]vstack=inputs=2,fps=60,format=yuv420p[v]" -map "[v]" -map 0:a -af loudnorm=I=-14:TP=-1 -c:v h264_nvenc -cq 19 out.mp4
```
