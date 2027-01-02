# Guía para los próximos reels de karting (Mauro Osorto)

## Zona segura de Facebook Reels (video 1080×1920)
- Arriba 0–250 px: lo tapa la barra del celular y el perfil.
- Abajo desde y=1680: lo tapan el nombre de la cuenta y el texto.
- Derecha x>900 entre y=1240 y 1680: botones de me gusta, comentar y compartir.
- Lados: se recortan unos 60–70 px.
- Todo lo importante va dentro de x 80–1000, y 260–1670, sin pasar de x=900 en la franja y 1240–1670.
- Subtítulos en y≈1420, sin chocar con los botones de la derecha.

## Estilo acordado
- Fondo negro. Voz B (Chatterbox, clon ref_alex).
- Gancho fuerte desde el primer cuadro. Mascota solo en círculo pequeño y al final, nunca al inicio.
- Movimiento suave y coherente: los karts siempre avanzan hacia adelante; nada de rebotes, pulsos, parpadeos ni copias fantasma; elementos sin exagerar de tamaño.
- Efectos de sonido solo en transiciones (whoosh y acelerón corto de motor).
- Cierre: logo MO + Maurito + SÍGUELO; logos secundarios Perzav y Willy Karts (logo vertical) al mismo tamaño visual.
- Revisar cada video cuadro por cuadro y medir el temblor antes de entregarlo.

## Publicación
- Con cada video entregar: un título llamativo + 2 hashtags con buen SEO.

## Criterio de fondo (mensaje que conecte)
- Una sola idea por video; saber en una frase qué debe sentir o pensar quien lo ve.
- Gancho que nombre la situación o el deseo de quien mira, no solo un efecto visual.
- Emoción que active (asombro, entusiasmo); datos dentro de una historia.
- Personas con quien identificarse; estructuras pregunta → respuesta, antes → después, «esto es para ti si…».
- Verdad: no inventar datos; si algo es ejemplo o aproximado, decirlo.
- Pregunta antes de entregar: ¿qué siente la persona al terminar y por qué lo compartiría?
- Cada video lleva portada incluida DENTRO del video (primer cuadro 0.3 s + fundido, y miniatura attached_pic). No se manda aparte. Estilo miniatura YouTube 9:16: pocas palabras gigantes, personaje, contraste.

## Reglas para Meta (Facebook/Instagram)
1. Abrir con una pregunta intrigante o un dato sorprendente en los primeros segundos.
2. Título claro y provocador, que invite a hacer clic.
3. Narración con explicaciones propias y nuevas (Meta desincentiva el contenido no original).
4. Ritmo ágil para cuidar la retención.
5. Cerrar invitando a reflexionar o interactuar de forma genuina, sin llamadas artificiales.

## Nueva línea (desde video 27)
- Historias reales y conmovedoras de karting + datos llamativos (dinero, récords), no solo técnica de pista/llantas.
- Herramienta: Remotion (React) en `video_*/remotion/`, render con `--browser-executable=/opt/pw-browsers/chromium`; voz Chatterbox B; animaciones sincronizadas a palabras (helper `wt`).
- Look documental: fondo negro cálido, dorado, tipografía serif + manuscrita, bokeh lento, rim light.
- Video 28 añade paquetes oficiales: @remotion/transitions (crossZoom, blurSlide, filmBurn, dreamyZoom), @remotion/light-leaks, @remotion/paths (evolvePath), @remotion/noise, @remotion/three (llanta 3D). Render con `--gl=angle --timeout=240000 --concurrency=3`.

## Automejoras compartidas desde el chat de reels gaming (pendiente probar)
- Voz alternativa: Kokoro v1.0 local (kokoro-onnx), lang="es-419", voz em_alex o em_santa, speed 1.08–1.12; generar el guion completo de una vez. Cadena: highpass 80 → EQ +3 dB 3,2 kHz → compresor 3:1 → loudnorm I=-16 TP=-2.
- Audio: efectos en bus aparte sin ducking; música ~0,42× RMS de la voz; todo a −16 LUFS.
- Control: sin tramos quietos de más de 0,7 s; verificar que el cuadro 1 sea la portada.
- Desde el chat Villa Sara (pendiente probar): voz Edge TTS sin login (es-MX-JorgeNeural hombre; también es-HN-KarlaNeural), con tiempos por palabra (WordBoundary) y guion completo de una vez; 3D sin GPU con swiftshader; técnica "animación + foto real" (tarjetas con borde blanco que crecen en 0,9 s). Preferencias: sin cortes bruscos ni zooms de golpe, transiciones lentas, portada de 3 a 5 palabras grandes.
- Skills ya instaladas en la cuenta (gratis, sin login): framotion:video-quality-check (usar SIEMPRE antes de entregar), video-shotcraft, cinematic-video-editor, tweenkit, animation-studio, mint-3d-icons, kosha:motion-design/headline-craft, video-hooks:video-script, instagram-reels-skills. Evitar las que piden cuenta (poppify, ai-reels, creative-claw, aitopia, cellcog, codesign, icons8). Karting mantiene voz masculina (probar es-MX-JorgeNeural).
