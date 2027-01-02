# Reel automático cada hora (carpeta EMAUS de Google Drive)

Pedido del dueño: cada hora (antes cada 3 horas), un reel nuevo en estilo **CINE ÍNTIMO** (ver REGLAS.md), subido a
Drive › VIDEOS PARA REDES SOCIALES › **EMAUS** (id de carpeta `1HC6OSUrKzt6yRDScYvtn7dEkLjv2njWh`).

## Contenido
- Empieza con un **problema real de personas** (con quien el público se identifique), sin exagerar.
- Después el mensaje bíblico (un versículo RVR1960) que aporte esperanza.
- Tema y versículo nuevos cada vez: revisar `temas_usados.md` y anotar el nuevo al terminar.
- Todas las reglas de REGLAS.md siguen: voz clonada del dueño, nunca pedir interacción, música muy baja,
  portada de 3–5 palabras en el primer cuadro, sin silencios largos, zona segura de Facebook.

## Pasos
1. Entorno de voz: `sh voz/instalar_entorno.sh <venv>` (solo si el contenedor se reinició).
2. `<tema>/clon/lines.json` (8 frases) → `voz/clonar.py` → arreglar frases mal dichas → `unir_voz.py <tema>`
   → 0 silencios > 0.3 s.
3. Proyecto `<tema>-cine`: copiar el último proyecto cine, escribir las 8 escenas con la biblioteca
   (room, rainWindow, lamp, bed, phone, bubble, table, cup, candle, street, umbrella, heart, hands,
   lightRays, motes, title, kicker), sincronizar SEG, render, portada incrustada, revisar cuadro 0/20.
4. Comprimir para Drive (límite ~7 MB por el conector: x264 2 pasadas a ~6.3 MB, portada JPG incrustada) y subir el MP4 a EMAUS con la propiedad de app `rac_reel=1` (así solo se cuentan y borran videos míos).
5. Rotación: antes de subir, contar en EMAUS los archivos con `rac_reel=1`. Si ya hay **5**, mandarlos
   a la papelera (los 5) y luego subir el nuevo, que pasa a ser el 1 del siguiente ciclo. Así el 5.º
   siempre se queda 3 horas más. Nunca tocar archivos que no subí yo.
6. Avisar al chat "Publicar reel en Facebook Emaús" (sesión session_018kcqgoxcLqFNGVRtjhCLcQ) con el nombre
   del archivo, el link de Drive, el título, la descripción y los hashtags, para que lo suba a Facebook.
7. Commit y push (nunca los audios de voz). Avisar al dueño con título, descripción y hashtags.
