# Reglas fijas para los reels de la página

1. **Nunca pedir interacción en el video ni en el guion**: nada de "escribe amén", "comenta", "comparte",
   "dale like", "etiqueta a alguien". Facebook lo trata como cebo de interacción y baja el alcance.
   Cerrar con una frase que complete el mensaje (bendición, versículo, consuelo).
2. Sin marca de agua (@Alejandro Curiosidades).
3. Zona segura de Facebook Reels (1080×1920): lo importante dentro de x 80–1000, y 260–1670;
   en la franja y 1240–1670 no pasar de x 900.
4. Voz: la voz clonada del dueño (reels/voz/clonar.py), sin silencios largos.
5. Sonido limpio: voz + música suave, sin whoosh ni golpes frecuentes.
6. Estilo preferido actual: animación tipo cuento (animation-studio), público adulto.

## Portada dentro del video (desde dic 2026)
- Cada video lleva la PORTADA incluida en el MP4; no se manda aparte.
- Vertical 1080×1920, estilo miniatura: 3 a 5 palabras muy grandes con alto contraste, que nombren la situación o deseo de quien mira. Personaje con expresión y un solo elemento visual fuerte. Respetar la zona segura (x 80–1000, y 260–1670).
- Va como primer cuadro: unos 0,3 s y luego un fundido rápido al gancho.
- También va como miniatura incrustada del MP4 (attached_pic con ffmpeg).
- Antes de entregar, comprobar que el primer cuadro es la portada y que el video arranca bien después del fundido.
- No rehacer los videos ya entregados, salvo que se pida.

## Reglas para Meta (desde dic 2026)
1. Abrir con una pregunta intrigante o un dato que sorprenda en los primeros segundos.
2. Título claro y provocador que invite a hacer clic, pero sin exagerar ni mentir.
3. La narración aporta explicaciones propias y nuevas (nada de contenido no original).
4. Ritmo ágil para mantener la retención.
5. Cierre que invite a reflexionar de forma genuina. Sigue vigente la regla de NO pedir "escribe amén", comentar, compartir ni etiquetar.

## Estilo actual: LUZ MINIMALISTA (desde dic 2026, pedido por el usuario con un TikTok de referencia)
- Fondo negro con polvo de luz y piso apenas visible; figuritas blancas que brillan (cabeza esfera + cuerpo de peón), focos de luz desde arriba.
- Íconos de línea blanca con brillo (pozo, cárcel, puerta, candado, calendario, gráficas), píldoras blancas con letras negras espaciadas.
- Subtítulo ARRIBA (y≈390, dentro de zona segura), blanco en negrita, palabra clave en itálica con serifa; palabras que aparecen una a una.
- UN solo acento dorado (#F2C14E) para el giro de Dios; antes de eso todo es blanco y gris.
- Cortes rápidos: 2–3 tomas por frase con micro-fundido a negro.
- Proyecto base: reels/jose-luz (film.js con bg/spot/pawn/icon/pill/captions).

## Actualización del estilo (luz minimalista v2) — base: reels/manto-luz
- MÁS MOVIMIENTO en todo: figuras que respiran, se mecen, caminan (rebote + inclinación), giran la cabeza; llamas vivas con chispas; árboles que se mecen con el viento y sueltan hojas; cámara en mano suave y empuje entre escenas; letreros que entran con resorte y brillo.
- Personajes coherentes: ella/él con velo, Jesús dorado con manto; manos y objetos dibujados con relleno (no solo líneas sueltas).
- Letras: Montserrat (texto) + Playfair Display itálica (palabras clave, frases bíblicas). Fuentes en engine/fonts y registradas en engine/video/boot.js.
- MÚSICA MUY BAJA: GAIN { pad: 0.45, keys: 0.25, bass: 0.15, drums: 0.1, verb: 0.25 } y duck depth 0.75 → música ~17 dB por debajo de la voz. No subirla.

## Voz fluida (pedido: "evita tantos silencios")
- unir_voz.py ahora deja solo ~0.28 s entre frases (PAUSA 0.16 + LEAD 0.12) y acorta pausas internas a 0.12 s.
- Verificar: `ffmpeg -i <tema>/voz.wav -af silencedetect=n=-40dB:d=0.35 -f null -` debe dar 0 silencios.
- Al final del video dejar solo ~1.5 s después de la última frase.

## Estilo VITRAL (nuevo, base: reels/bartimeo-vitral)
- Todo es vidrio de colores unido con plomo oscuro (#141118), como ventana de iglesia: fondo de mosaico con luz que recorre el vidrio, brillo que barre y rayos.
- Personas de vidrio con cara pintada sencilla (ojos, cejas, boca; barba solo en la quijada), túnica + capa, aureola dorada en Jesús. Respiran, caminan, gritan, se sientan y se levantan.
- Letreros tipo cartela crema con Playfair; subtítulos arriba con contorno oscuro (Montserrat + Playfair itálica dorada en palabras clave).
- Se mantiene: voz fluida, música muy baja, portada dentro del MP4, sin pedir interacción.

## Vitral v2 + voz más fluida (base: reels/zaqueo-vitral)
- Vidrio con relieve (borde interior sombreado, filo de luz en el plomo), burbujas en el mosaico y resplandor cálido.
- Caras expresivas: ojos con brillo que parpadean, cejas y boca según el ánimo (mood: smile, surprised, sad, angry), mejillas.
- Hojas de vidrio que se mecen una por una; árbol con ramas.
- Voz: unir_voz.py con PAUSA 0.10, LEAD 0.08 y atempo 1.06 (TEMPO=1.0 para desactivarlo). Meta: 0 pausas > 0.3 s.
- Evitar palabras raras que la voz clonada pronuncia mal (p. ej. "sicómoro"); usar sinónimos simples.

## Estilo SILUETAS AL ATARDECER (base: reels/techo-siluetas)
- Cielos en degradado según el momento (tarde, noche con luna y estrellas, alba dorada, rojo para tensión), sol con resplandor y rayos que giran, nubes que pasan.
- Colinas en 3 capas con bruma; palmeras, pasto, pájaros y polvo dorado en movimiento.
- Personas en silueta negra con filo de luz del lado del sol; caminan, cargan, se arrodillan, se acuestan y se levantan. Jesús con resplandor detrás de la cabeza.
- Interiores cálidos con lámparas de aceite que titilan; corte del techo para mostrar el hueco.
- Letras: Cinzel (letreros con líneas doradas), Cormorant Garamond itálica (palabras clave y versículo), Montserrat (subtítulos).

## Estilo ACUARELA SOBRE PERGAMINO (base: reels/rut-acuarela)
- Fondo de papel antiguo con manchas; paisajes en manchas de acuarela (multiply) con bordes de pigmento; tinta que se dibuja sola.
- Personajes de tinta + acuarela con base opaca (para que no se ensucien con el fondo): respiran, caminan, abrazan, lloran (lágrimas), parpadean.
- Polvo de oro que brilla, flores que florecen, trigo y pasto que se mecen, pluma que escribe el camino.
- Letras: Lora (subtítulos en tinta), Dancing Script (palabras clave en rojo y versículos), Cinzel Decorative (rúbricas con rombos dorados).
- Transiciones a color papel (no a negro).

## Estilo TRÁILER ÉPICO (más atrapador; base: reels/david-epico)
- Cine oscuro con luz de fuego, chispas, neblina, rayos de luz y franjas de cine arriba y abajo.
- Cortes rápidos (2 tomas por escena) con zoom de golpe y destello; temblor de cámara en pasos, risas, impactos y caídas.
- Letras gigantes Anton que entran de golpe; contadores (40 DÍAS), medidas (2,9 M), íconos que aparecen uno por uno (5 piedras), etiquetas en caja de color.
- Subtítulos virales: 2-3 palabras a la vez en Montserrat 900 mayúsculas, palabra activa en caja amarilla, palabras clave en naranja.
- Siluetas con filo de luz; efectos: piedra con estela, onda expansiva, polvo, líneas de velocidad.
- La música sigue muy baja (no subirla aunque el estilo sea épico).

## Estilo CINE ÍNTIMO (desde traicion-cine) — estilo actual
- Pedido: "identificarte con las personas": primero un problema real de gente común, luego el mensaje bíblico.
- Escenas de vida cotidiana con luz práctica (lámpara, celular, velas), lluvia en la ventana, bokeh, calle mojada;
  cámara que se acerca despacio, fundidos lentos de 0.7 s entre escenas (sin flashes ni golpes).
- Títulos en Playfair itálica que pasan de desenfocados a nítidos; subtítulos sobrios abajo (y≈1585) con claves en dorado.
- Símbolo final de esperanza (corazón reparado con oro, amanecer). Automatización: ver AUTOMATICO.md.
