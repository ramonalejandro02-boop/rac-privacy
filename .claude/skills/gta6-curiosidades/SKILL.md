---
name: gta6-curiosidades
description: "Hace en volumen vídeos cortos MUY visuales de curiosidades y guías de GTA 6 («cómo conseguir el coche de Brian O'Connor», easter eggs, secretos, ubicaciones, trucos) para TikTok, Reels y Shorts (y versión horizontal para YouTube): investiga en foros, wikis y vídeos con una fuente por dato, escribe el guion con gancho, genera la voz de David Martin (ElevenLabs) palabra a palabra y anima cada idea en su palabra con un kit visual estilo GTA 6 propio (atardecer de costa, minimapa con ruta, tarjeta de misión, pasos, ficha, estrellas, «¡CONSEGUIDO!», capturas del juego con zoom). Úsala cuando pida vídeos de GTA 6 de curiosidades, guías, secretos o «cómo conseguir/encontrar X en GTA 6», o muchos vídeos de GTA 6 de golpe, aunque no nombre la skill."
---

# GTA 6 · curiosidades y guías en volumen

Se apoya en la skill **videos-explicativos-claude** (motor de escenas HTML que se pintan para cualquier instante, voz con tiempos,
render y mezcla). Esta skill añade el **kit visual estilo GTA 6** (`kit/`), la **plantilla** de guía (`plantillas/escena-gta.html`),
la investigación de GTA 6 (`referencias/`) y la creación de proyectos en lote. `<skill>` = esta carpeta; `<explica>` =
`~/.claude/skills/videos-explicativos-claude`. Habla claro: la persona lo usa para producir rápido.
Guía visual del kit GTA 6 (esta skill + **clips-de-directos**): `<skill>/guia/guia.html` (y `guia.pdf`).

## Qué sabe hacer
- **Investiga** cada tema en foros, wikis, prensa y vídeos (`referencias/investigar.md`) con **una URL por dato** y su certeza
  (oficial, comunidad comprobada o rumor). Lo que no tiene fuente no sale. Trae 10 temas ya investigados (`referencias/ideas.md`).
- **Crea los proyectos de golpe**: uno (`nuevo.py "tema"`) o muchos (`nuevo.py --lote temas.json`), cada uno con su carpeta,
  el kit, el guion, las fuentes y el estilo.
- **Escribe el guion** de 35-50 s con gancho (propone 3), misión, mapa, pasos, ficha, prueba y cierre; en volumen, un solo OK para todos.
- **Pone la voz de David Martin** (ElevenLabs) con sus **tiempos palabra a palabra** (conector MCP, API o tu MP3 alineado con Whisper).
- **Monta la escena sin tocar HTML**: `escena.py` la escribe desde `video.json` y ancla cada pieza a su frase exacta de la voz.
  Piezas del kit: atardecer de costa con palmeras y mar, **minimapa** con ruta, **mapa** con pin, **tarjeta de misión**, **pasos**
  que se marcan hechos, **ficha**, **estrellas** de búsqueda, sello «¡CONSEGUIDO!», **capturas** con zoom lento y **planos** a pantalla
  completa (imágenes o **clips de gameplay** con zoom, pin y mapa inclinado en **2.5D**), subtítulos palabra a palabra, sonidos y grano.
- **Cierra con TU cuenta**: tu logo o foto de perfil, tu nombre y **«Comenta X»** («y te paso la guía completa») en la última frase de la voz.
- **Revisa antes de renderizar** (0 anclas perdidas, hoja de fotogramas) y **renderiza** previa rápida y final **1080×1920 a 60 fps**
  con **música propia** (outrun, synthwave, trap: sintetizada, sin derechos de terceros) bajo la voz y máster a **−14 LUFS**.
- **Entrega** por vídeo: MP4, guion, fuentes y leyenda con los hashtags de tu cuenta. **No publica nada.**
- Pendiente: la versión horizontal para YouTube (`nuevo.py --formato horizontal` la apunta, pero el render aún saca solo 1080×1920).

## Qué instala sola y para qué
Al empezar en un equipo nuevo: `python <skill>/scripts/preparar.py` (o `--kit` para las dos skills del kit GTA 6). Dice qué hay, qué
falta y **qué es cada cosa en sencillo**. Si falta algo, **pide permiso** y luego `python <skill>/scripts/preparar.py --instalar --si`
(sin `--si` pregunta antes de cada cosa). Nunca pide contraseñas ni claves.

| Programa o recurso | Qué es | Para qué lo usa la skill | Cómo se instala |
|---|---|---|---|
| Skill **videos-explicativos-claude** | el motor (escenas, voz, render, mezcla) | convertir la escena en vídeo | viene en el zip del kit GTA 6 |
| **Node.js 18+** | programa que mueve las animaciones | fotografiar cada fotograma | winget `OpenJS.NodeJS.LTS` · brew `node` |
| **Google Chrome** | navegador «sin ventana» | dibujar cada fotograma a 1080×1920 | winget `Google.Chrome` · brew cask |
| **Playwright** | mando a distancia de Chrome | controlar Chrome durante el render | npm, en `Documentos/Videos explicativos` |
| **ffmpeg** | la navaja suiza del vídeo | unir fotogramas, voz, música y −14 LUFS | winget `Gyan.FFmpeg` · brew `ffmpeg` |
| **numpy + scipy** | cálculo y sonido | componer la música propia y mezclarla | pip |
| **ElevenLabs** (voz David Martin) | voz en off con tiempos | la narración | cuenta propia ([enlace de afiliado](https://try.elevenlabs.io/1g3b3lh61c6s)) + conector en Claude, o la clave que la persona guarda en `~/.viegas/elevenlabs.env` |
| faster-whisper (opcional) | IA que escribe lo que se dice | sacar los tiempos de TU voz grabada | pip |
| Letras **Anton** y **Bebas Neue** | tipografías libres | titulares y tarjetas | vienen dentro de `kit/` |
| **Tu logo o foto de perfil** | tu marca | el cierre con «Comenta X» | `clips-de-directos/scripts/marca.py` (de un archivo o del enlace de tu canal) |

**Estilo propio, no copia:** atardecer de ciudad costera, neón, minimapa, misiones… evocan el juego sin calcarlo. **Nunca** el logo de
GTA VI, la tipografía de Rockstar, su mapa oficial ni sus personajes dibujados; las capturas del juego van como capturas (con su pie).

## 1 · Elegir los temas (investigación con fuentes)
Lee `referencias/investigar.md` (dónde buscar cada día: subreddits, foros, wikis, quién publica descubrimientos) y
`referencias/ideas.md` (temas ya investigados, con su fuente y su certeza). Para cada tema:
- **Una URL por dato** en `fuentes.md` y su certeza: **oficial** (Rockstar), **comunidad comprobada** (varias fuentes / vídeo
  mostrándolo) o **rumor**. Un rumor solo sale dicho como rumor («la comunidad cree que…»). **Nada inventado**: si no se sabe el
  paso exacto, el vídeo no promete el paso.
- Mira 1-2 vídeos virales del mismo tema para entender qué funciona (no para copiarlos).

## 2 · Crear los proyectos
- Uno: `python <skill>/scripts/nuevo.py "Cómo conseguir el coche X"` → `Documentos/Videos explicativos/GTA 6/<fecha · tema>/`.
- En lote: `python <skill>/scripts/nuevo.py --lote temas.json` con `[{"tema": "...", "fuentes": ["url", …]}, …]`.

## 3 · Guion (`voz.txt`)
35-50 s (90-120 palabras), frases cortas para el oído. Estructura de guía:
**gancho** (el resultado o el secreto en ≤ 8 palabras: «Este coche no está en ninguna tienda») → **la misión** (qué vas a
conseguir) → **dónde** (mapa) → **2-4 pasos** concretos → **la ficha** (qué es: tipo, zona, cuándo, precio) → **la prueba** (captura) →
**cierre** que vuelve al gancho («Y ya lo tienes en tu garaje»). Curiosidad en vez de guía: gancho → contexto → 2-3 datos con su
fuente → el giro → cierre. Propón 3 ganchos y deja elegir. En volumen: **una ronda de OK para todos los guiones juntos**.

## 4 · Voz
**Esta instalación NO usa ElevenLabs.** Voz por defecto: Edge TTS (neuronal, gratis, con tiempos palabra a palabra):
`python <explica>/scripts/voz.py <proyecto> --edge es-ES-AlvaroNeural --velocidad +8%` (otras: `es-ES-ElviraNeural`,
`es-MX-JorgeNeural`, `es-MX-DaliaNeural`; lista: `edge-tts --list-voices`). Vale para publicar. No pidas clave ni conector de ElevenLabs.

Original del kit (solo si algún día se usa ElevenLabs):
Como en `<explica>/SKILL.md` §4. Lo normal: `python <explica>/scripts/voz.py <proyecto> --api` (voz **David Martin**,
`Nh2zY9kknu6z4pZy6FhD`, ya es la de serie; la clave va en `~/.viegas/elevenlabs.env` y **nunca** se imprime ni se pide en el chat) o
el conector MCP de ElevenLabs y `--elevenlabs voz/eleven.json`. Si la persona genera el MP3 a mano en ElevenLabs: `--alinear voz.mp3`.
`--prueba --permitir-prueba` (voz del sistema) **solo** para ensayar: nunca en un vídeo que se publica.

## 5 · La escena (`escena.html`)
Parte de la plantilla y cambia las **palabras ancla** por las de `voz.txt` (`X.en('palabra exacta')`, `X.debe` en las obligatorias)
y los textos. Piezas del kit (`kit/gta.js`, API en su cabecera):
`G.cielo` (fondo, siempre) · `G.minimapa` (ruta que se dibuja y el mapa que sigue al jugador) · `G.mapa` (zoom al pin) ·
`G.mision` · `G.pasos` (cada paso en su palabra, se marca hecho al pasar al siguiente) · `G.ficha` · `G.estrellas` ·
`G.sello('¡CONSEGUIDO!')` · `G.captura` (captura del juego con zoom lento; pon las imágenes en `recursos/`). Además todo el motor
`X` (cámara viva, subtítulos palabra a palabra, sonidos, grano). **Un cambio visual cada 2-4 s**; el primer fotograma ya es el gancho.
Capturas del juego: de tus propias partidas, o fotogramas de vídeos con permiso (ver `referencias/derechos.md`); sácalas con
`ffmpeg -ss <s> -i video.mp4 -frames:v 1 recursos/x.jpg`.

## 6 · Revisar y renderizar (los scripts de <explica>)
1. `node <explica>/scripts/render.mjs <proyecto> comprobar` → **0 anclas perdidas**.
2. `node <explica>/scripts/render.mjs <proyecto> hoja 18` → **mira `resultados/hoja.jpg`**: se lee en el móvil, nada tapado por los
   subtítulos, cada idea en su palabra.
3. Previa: `node <explica>/scripts/render.mjs <proyecto> video` · Final: `… video --calidad final --mb 3` (1080×1920, 60 fps,
   música `outrun-1` bajo la voz, −14 LUFS). Música en `estilo.json` (`outrun-*`, `synthwave-*`, `trap-*`).
4. Entrega por vídeo: el MP4, `voz.txt`, `fuentes.md` y una leyenda (gancho + 2 frases + «fuentes en los comentarios»).

## Volumen (muchos al día)
Investiga 10 temas → `nuevo.py --lote` → todos los guiones → un OK → voces → escenas (copiando la escena de un vídeo aprobado y
cambiando anclas y textos) → hojas → render final de todos en segundo plano. Los vídeos que funcionen se guardan como plantilla en
`plantillas/` para el siguiente.

## Cierre con tu cuenta y «Comenta X»
El kit **no trae ninguna marca**. La primera vez, antes del primer vídeo, pregunta a la persona por su marca:
«¿Quieres que los vídeos acaben con tu logo y tu nombre? Pásame tu logo o foto de perfil, o el enlace de tu canal de YouTube, Twitch,
Instagram o TikTok, y dime la palabra para el «Comenta X» (por ejemplo GTA)». Luego:
`python ~/.claude/skills/clips-de-directos/scripts/marca.py --desde <enlace>` (o `--logo archivo.png`) `--nombre "@cuenta" --palabra GTA`.
Instagram no siempre deja bajar la foto sin sesión: entonces que te pase el archivo. La marca se guarda en `kit/marca/` y vale
también para los clips de directos.
- La voz termina con la frase del cierre: lo normal, **«Comenta GTA y te paso la guía completa.»** (o «Sígueme en @cuenta»). Esa
  frase va en `voz.txt` y en `"cta": {"en": "Comenta GTA"}` del `video.json` (o una vez para todos: `marca.py --en "Comenta GTA"`).
- `escena.py` pone el cierre solo: `G.cta()` con el logo redondo, el nombre, «COMENTA "GTA"» en amarillo y la promesa debajo; el sello
  se va, los subtítulos se apagan y el vídeo se alarga 1,6 s. `"cta": false` lo quita; sin marca puesta, no hay cierre.
- Si usas «Comenta X», recuérdale a la persona que tenga preparada la respuesta automática (o que conteste a mano) con la guía prometida.
