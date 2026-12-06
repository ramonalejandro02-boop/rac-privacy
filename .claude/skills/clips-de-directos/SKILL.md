---
name: clips-de-directos
description: "Saca clips verticales (TikTok, Reels, Shorts) de directos de YouTube y Twitch y de vídeos de YouTube de forma automática: descarga el vídeo o solo un tramo con yt-dlp (con el chat y el «más visto» si los hay), busca los momentos graciosos o destacados cruzando subidas de voz, picos y risas del chat, lo más visto de YouTube y risas/exclamaciones en la transcripción de Whisper, encuentra la cámara del streamer dentro del vídeo y monta cada clip 1080×1920 con la cámara arriba y el juego abajo (o solo el juego con fondo desenfocado, o recorte siguiendo la cara), subtítulos palabra a palabra, título de gancho, crédito del canal y sonido a −14 LUFS. Pensada para GTA 6 pero vale para cualquier juego o directo. Úsala cuando pida «sácame clips de este directo», «momentos graciosos de…», «clips de GTA 6», «pasa este stream a TikTok», o cuando pegue un enlace de un directo o un VOD para recortar. También corta silencios y relleno dentro del clip, hace clips de hasta 2 min si el momento lo merece, puntúa la viralidad de cada clip con título y descripción, y abre un panel en el navegador (localhost) para ver y organizar todos los clips: úsala también cuando pida «abre el panel de clips», «puntúa mis clips» u «organiza mis clips». También pone tu marca con «Comenta X» al final y hace la miniatura de cada clip; úsala igualmente para «hazles miniatura a mis clips», «pon mi logo en los clips» o «aplica los cambios que he pedido en el panel»"
---

# Clips de directos y vídeos (momentos graciosos → vertical)

`<skill>` = esta carpeta. Python: el que tenga torch y faster-whisper (si tienes varios, `scripts/preparar.py` te dice cuál). Proyecto: una carpeta por tanda de clips
(`Documentos/Clips/<AAAA-MM-DD · tema>/`). Habla claro y di antes de cada paso qué vas a hacer.
Guía visual del kit GTA 6 (las dos skills): `~/.claude/skills/gta6-curiosidades/guia/guia.html` (y `guia.pdf`).

## Qué sabe hacer
- **Descarga** un directo o vídeo de YouTube o Twitch, **entero o solo un tramo** (`--desde 1:02:00 --hasta 1:20:00`), con su
  título y canal, el **chat** si lo hay (YouTube Live ya terminado) y la gráfica de **«lo más visto»** de YouTube.
- **Busca los momentos** sola cruzando cuatro señales: **subidas de voz** (gritos, risas, tensión), **picos y risas del chat**
  (jaja, xd, KEKW, LUL, 😂… adelantado ~4 s porque el chat llega tarde), **lo más visto** y **risas o exclamaciones** en lo que se
  dice (Whisper). Deja `momentos.md` con 12 candidatos, sus motivos y su texto **con tiempos** para elegir los buenos.
- **Clips de la duración que pida el momento**: 15-40 s lo normal y **hasta 2 min** si la acción sigue (TikTok, Reels y Shorts los admiten).
- **Encuentra la cámara del streamer** dentro del vídeo (OpenCV) y decide el diseño: cámara arriba y juego abajo, recorte vertical
  siguiendo la cara o solo el juego con fondo desenfocado. Deja `camara.jpg` para comprobarlo a ojo.
- **Monta cada clip vertical** 1080×1920 hasta 60 fps: **subtítulos palabra a palabra** (1-3 palabras, la que suena en amarillo),
  **título de gancho** los 2,6 s primeros, **crédito del canal** abajo y **sonido a −14 LUFS**. Usa la tarjeta NVIDIA si la hay.
- **Corta dentro del clip**: quita los silencios sin acción, las muletillas (eh, em, mmm) y el relleno que elija Claude; los huecos con
  golpes, choques o gritos del juego **se quedan**. Los subtítulos se recolocan solos.
- **Ficha de cada clip** (`<clip>.json`): Claude le pone **puntuación de viralidad (0-100) con su motivo, título y descripción** con
  hashtags y el crédito (`fichas.py`, guía en `referencias/viralidad.md`).
- **Tu marca y «Comenta X» al final de cada clip**: tu logo o foto de perfil, tu nombre y «COMENTA "GTA" · y te paso el directo
  completo» los últimos 3 s (`marca.py`: de un archivo o del enlace de tu canal de YouTube, Twitch, Instagram o TikTok).
- **Miniatura de cada clip, automática** (`miniatura.py`): el mejor fotograma del momento (nítido, con cara, sin subtítulos) con el
  título grande y tu logo, en 1080×1920, lista para TikTok, Reels y Shorts.
- **Panel en el navegador** (`panel.py`, localhost, sin instalar nada): todos los clips en un **tablero que se arrastra** (Por revisar,
  Buenos, Para publicar, Publicados, Descartados) o en cuadrícula por viralidad, con reproductor, título/descripción/hashtags editables,
  botones de copiar, enlace al minuto exacto del directo, **miniatura grande para ver y descargar** (y vista «Miniaturas»), **«Pedir
  cambios»** (columna «Cambios pedidos» que Claude aplica) y un botón para compartir los resultados en la comunidad **Viegas Academy FREE** (Skool).
- Vale para **GTA 6 y para cualquier juego o directo**, en español o en otro idioma (Whisper detecta el idioma).
- **No publica ni sube nada**: deja los MP4 en `clips/` con su título propuesto y el enlace del original.

## Qué instala sola y para qué
Al empezar en un equipo nuevo: `python <skill>/scripts/preparar.py` (o `--kit` para las dos skills del kit GTA 6). Enseña lo que hay y
lo que falta, **qué es cada cosa en sencillo** y para qué sirve. Si falta algo, **pide permiso** en el chat y luego
`python <skill>/scripts/preparar.py --instalar --si` (sin `--si` pregunta antes de cada cosa). Nunca pide contraseñas.

| Programa o recurso | Qué es | Para qué lo usa la skill | Cómo se instala |
|---|---|---|---|
| **Python 3.10+** | el lenguaje de los scripts | ejecutar cada paso | a mano (python.org); si hay otro Python con Whisper y CUDA, `preparar.py` lo dice |
| **ffmpeg + ffprobe** | la navaja suiza del vídeo | cortar, montar, subtítulos y −14 LUFS | winget `Gyan.FFmpeg` · brew `ffmpeg` |
| **yt-dlp** | descargador de YouTube y Twitch | bajar el vídeo o el tramo, chat y «lo más visto» | pip `yt-dlp` |
| **Deno** | motor de JavaScript | yt-dlp lo necesita para YouTube desde nov-2025 | winget `DenoLand.Deno` · brew `deno` |
| **numpy** | cálculo con números | medir picos de voz y de chat | pip |
| **OpenCV** | visión por ordenador | encontrar la cara y la cámara del streamer | pip `opencv-python` |
| **faster-whisper** + modelo `large-v3-turbo` (≈ 1,6 GB) | IA que escribe lo que se dice | risas en el texto y subtítulos palabra a palabra | pip; el modelo se baja solo la 1.ª vez |
| **PyTorch con CUDA** (opcional, ≈ 2,5 GB) | puente con la tarjeta NVIDIA | Whisper ~10× más rápido | pip (índice cu128), solo con `--con-opcionales` |
| **Arial Black** | tipografía gruesa | subtítulos y título | viene con Windows y Mac |
| TwitchDownloaderCLI (opcional) | programa para el chat de Twitch | sumar las risas del chat de un VOD de Twitch | a mano (GitHub de lay295); para YouTube no hace falta |

## Primera vez: la marca de la persona (pregúntalo SIEMPRE antes del primer clip)
El kit no trae ninguna marca. Si `python <skill>/scripts/marca.py` dice «sin marca», pregunta: «¿Quieres que tus clips acaben con tu
logo y tu nombre, y con un "Comenta X" para mandar el directo completo? Pásame tu logo o foto de perfil, o el enlace de tu canal, tu
@ y la palabra (por ejemplo GTA)». Luego:
`python <skill>/scripts/marca.py --desde https://www.youtube.com/@canal --nombre "@canal" --palabra GTA` (o `--logo archivo.png`).
YouTube y Twitch dejan bajar la foto; Instagram a veces no (entonces que te pase el archivo). `--texto` cambia la promesa («y te paso
el directo completo»). Vale también para los vídeos de gta6-curiosidades. Si no quiere marca, `--quitar` (o `--sin-cta` en un clip).
Si usa «Comenta X», recuérdale que prepare la respuesta automática (o conteste a mano) con el enlace prometido.

## 0 · Derechos (decirlo SIEMPRE al empezar con un directo ajeno)
Clipear el directo de otra persona y subirlo a tus redes **necesita su permiso**: que Twitch o YouTube dejen hacer clips no da
derecho a publicarlos fuera; en España el derecho de cita es para docencia o investigación; YouTube no monetiza clips sin aportación
propia y TikTok no recomienda contenido no original. Lo seguro: **tus propios directos**, streamers que te dan permiso (o programas de
clippers), y en el resto solo uso de **referencia o análisis** (no publicar), siempre con **crédito** (el clip lo pone abajo: `Clip: canal`).
GTA 6: Rockstar permite vídeos de su juego; evita la música de la radio (Content ID) y los finales de la historia.
Detalle y fuentes: `referencias/investigacion.md`.

## 1 · Descargar (`bajar.py`)
```
python <skill>/scripts/bajar.py <url> --carpeta <proyecto> [--desde 1:02:00 --hasta 1:20:00]
```
- De un directo largo, **baja solo el tramo** que interesa (`--desde/--hasta`): 10 min a 1080p ≈ 500 MB.
- Deja `fuentes/<id>/video.mp4`, `info.json` (título, canal, URL), `mas_visto.json` (YouTube, si el vídeo tiene «lo más visto») y
  `chat.json` (YouTube Live ya terminado: con `live_chat`). Twitch VOD: `bajar.py` intenta el chat con yt-dlp (`rechat`); si sale
  vacío, el chat va con TwitchDownloaderCLI (`chatdownload`, opcional y a mano).
- Si YouTube falla con «Requested format is not available» o «n challenge»: actualiza yt-dlp (`python -m pip install -U yt-dlp`) y
  pon **Deno** (`deno.exe`) en el PATH: desde nov-2025 yt-dlp lo necesita para YouTube.

## 2 · Buscar los momentos (`momentos.py`)
```
python <skill>/scripts/momentos.py <proyecto>/fuentes/<id> [--n 12] [--dur 35] [--dur-max 120] [--idioma es]
```
Cruza **voz** (subidas sobre el nivel del streamer), **chat** (mensajes y risas: jaja, xd, KEKW, LUL, 😂… adelantado ~4 s porque el
chat reacciona tarde), **lo más visto** de YouTube y **texto** (Whisper: risas y exclamaciones). Deja `momentos.md` con cada candidato,
sus motivos y lo que se dice. **Léelo entero y elige tú** (no por los puntos): ¿se entiende sin contexto?, ¿tiene remate?, ¿es gracioso
o sorprendente? Afina los bordes con los segundos entre corchetes: empieza en una frase (no a mitad), acaba justo después de la
reacción. **La duración la pide el momento**: 15-40 s lo normal; hasta 2 min si hay una historia que se sostiene (un atraco, una
persecución, una discusión). Si un candidato se queda corto y lo bueno sigue, alarga `--t1` mirando el texto.
Enséñale a la persona los 5 mejores con su texto antes de montar si hay dudas.

## 3 · La cámara del streamer (`camara.py`)
`python <skill>/scripts/camara.py <proyecto>/fuentes/<id> --mostrar` → `camara.json` + `camara.jpg` (míralo):
`facecam` (cámara arriba, juego abajo) · `a_camara` (la persona ocupa el cuadro: recorte vertical a su cara) · `sin_cara` (solo juego).
Si el recuadro no está bien, corrige `cam` en `camara.json` a mano (x, y, ancho, alto de 0 a 1). Guarda el `camara.json` bueno de
cada streamer: su facecam suele estar siempre en el mismo sitio.

## 4 · Montar el clip (`clip.py`)
```
python <skill>/scripts/clip.py <proyecto>/fuentes/<id> --momento 3 [--t0 … --t1 …] --titulo "LO QUE PASÓ EN EL ATRACO" [--salida clips/03.mp4]
```
1080×1920, hasta 60 fps, cámara 1080×640 arriba y el juego 1080×1280 abajo (recortado lejos de la cámara), subtítulos 1-3 palabras
en mayúsculas con la palabra que suena en amarillo, título de gancho los 2,6 s primeros (tamaño según su largo), crédito del canal
abajo y sonido a −14 LUFS. Diseños: `--diseno facecam | juego | cara` (por defecto, lo que diga `camara.json`).
**Cortes dentro del clip** (úsalos casi siempre): `--cortar` quita los huecos sin voz de más de `--hueco 0.7` s **salvo si suena algo
fuerte** (acción del juego); `--muletillas` quita eh/em/mmm sueltos; `--quitar "812.4-819,840-843.5"` quita el relleno que tú elijas
(segundos del vídeo, los de `momentos.md`). Cada clip deja su **ficha** `<clip>.json` al lado (fuente, tiempos, cortes, texto, título).

**Cierre:** cada clip acaba con la marca (`marca/marca.json`) y «Comenta X» los últimos 3,2 s (los subtítulos se apagan antes).
`--cta OTRA` cambia la palabra en ese clip, `--cta-texto "…"` la promesa y `--sin-cta` lo quita.

## 5 · Revisar, puntuar y entregar
1. Saca 3 fotogramas de cada clip (`ffmpeg -ss 1 -i clip.mp4 -frames:v 1 f.png`) y míralos: el título cabe, la cara se ve entera, los
   subtítulos no tapan lo importante.
2. **Puntúa cada clip** con `referencias/viralidad.md`: `python <skill>/scripts/fichas.py <proyecto> --pendientes` (texto de los que
   faltan) y luego, por clip, `fichas.py <clip.mp4> --viral 78 --porque "…" --titulo "…" --descripcion "… 🎥 Clip: @canal en Twitch"
   --hashtags "#gta6 #gtavi …"`. Nota honesta (no promete visitas); por debajo de 40, `--estado descartado`.
3. **Miniaturas**: `python <skill>/scripts/miniatura.py <proyecto>/clips` hace la de todos los clips que no la tengan
   (`<clip>-miniatura.jpg`, 1080×1920, sin subtítulos, con el título de la ficha y el logo). Mírala; si el fotograma no convence,
   `miniatura.py <clip.mp4> --t <segundo del vídeo original>` o `--titulo "…"`. Hazla después de poner el título con fichas.py.
4. Abre el **panel**: `python <skill>/scripts/panel.py` (busca en `Documentos/Clips`; o `panel.py <carpeta>`). Se queda abierto en
   http://127.0.0.1:8770 mientras lo uses (en segundo plano). Dile a la persona que puede arrastrar los clips entre columnas, editar y
   copiar título y descripción, descargarlos y compartir sus resultados en la comunidad gratis de Skool con el botón «Comparte en Skool».
   Si pide «puntúa mis clips nuevos», repite el paso 2 con los que salen sin nota.
   **Abrir el panel** (frase de la persona: «Abre el panel de clips»): `panel.py` en segundo plano y dile la dirección que imprime
   (si el 8770 está ocupado usa el siguiente). Si ya hay uno abierto, dale esa dirección.
5. **Cambios pedidos** («Aplica los cambios que he pedido en el panel de clips»): `fichas.py <carpeta> --cambios` lista cada clip con lo
   que pide la persona y la orden para rehacerlo. Rehaz el clip (mismo `--salida`, mueve `--t0/--t1`, cambia `--titulo`, `--quitar`…),
   rehaz su miniatura si cambió el título y pásalo a «Por revisar» (`fichas.py <clip> --estado por_revisar --notas "Hecho: …"`).

## GTA 6 · ideas de directos y vídeos de referencia
`referencias/investigacion.md` (15 vídeos y directos comprobados el 19-11-2026, con su URL y para qué sirven). Para los vídeos
explicativos de curiosidades y guías de GTA 6 usa la skill **gta6-curiosidades**.
