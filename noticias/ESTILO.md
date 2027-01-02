# Reglas de los videos de noticias

## Estilo visual: rotar siempre con la skill Fábrica de Reels
Usar siempre un estilo distinto de `.claude/skills/fabrica-reels/estilos.md`. DESCARTAR los estilos de muchos colores que parecen circo/piñata (pop sticker, /cine15 concurso de ritmo, /pixel6 synthwave, /cartoon2d3 mascota pastel, /3d5 bloques de colores, /cine16 juguete de bloques). Preferir estilos sobrios de pocos colores.

Cada video usa un estilo distinto al anterior (catálogo: `.claude/skills/fabrica-reels/estilos.md` en la rama de la fábrica de reels).

| # | Video | Estilo |
|---|---|---|
| 01 | Licencias por primera vez | Collage de periódico + mapa (/ilustracion5 + /ilustracion6) |
| 02 | Congreso 4.0 con el PNUD | Keynote oscura (/cine10) |
| 03 | Transferencias de Gobernación | Periódico |
| 04 | Gabinete Social | Periódico |
| 05 | Permiso de operación en línea | Periódico → pizarra blanca (/cine4), versión final |
| 06 | Amnistía ENEE | Espías de los 60 (/cine5) |
| 07 | Reformas electorales | Art Déco (/cine6) |
| 08 | Gabinete Social: ¿atenderá a la gente? | Maqueta blanca con proyección (/cine1) |
| 09 | Gabinete Social: cómo funcionará | Dibujo de una sola línea (/cine3) y tablero de nodos (/interfaz2) |
| 10 | Licencias siguen en todos los departamentos | Papel recortado (/ilustracion3) |
| 11 | Desempleo +37.6% | Infografía papel crema con figuritas (/ilustracion4) |
| 12 | Inflación 6.98%, la más alta de Centroamérica | Objetos realistas de estudio (/3d3) |
| 13 | Bajan los combustibles: ¿llega la rebaja a la comida? | Producto desmontado, estudio negro con despiece y líneas guía (/cine2) |
| 14 | Reserva estratégica de granos ante El Niño | Miniatura tilt-shift: maqueta vista desde arriba, cámara que viaja (/cine18) |
| 15 | Fin del congelamiento de la tarifa eléctrica | Cuarto de noche con paneles holográficos y foco que se apaga (/3d2) |
| 16 | Poder de compra: el lempira vale menos | Mundo vóxel de bloques 3D con números en píxeles extruidos (/3d6) |
| 17 | Basura en el mercado El Rápido (SPS) | Libro desplegable de papel sobre mesa de madera, piezas pop-up y páginas que pasan (/cine17) |
| 18 | Estimulación de lluvias: US$1.03 millones sin medición | Ilustración épica oscura: claroscuro pintado, campesino bajo cielo enorme, letras grabadas (/ilustracion2) |
| 19 | Cifras rojas: canasta, empleo y migración | Vitral: ventana de vidrio emplomado que se ilumina, haces de luz de colores (/cine8) |
| 20 | Bajan combustibles: ¿y la promesa de bajar precios? | Caricatura de los años 30 en blanco y negro, grano de película, personajes etiqueta propios, ascensor vs. escaleras (/cine11) |
| 21 | Basura en colonias de San Pedro Sula | Grabado en linóleo (afiche de protesta: tinta negra con gubia, un rojo, papel) — estilo propio nuevo; versión alterna en mapa ilustrado (/ilustracion6) |
| 22 | Reformas electorales: confianza en el conteo | Acta electoral: papel cuadriculado, tinta azul a mano, dedo entintado violeta, sellos (estilo propio nuevo) |
| 23 | Focalizar el congelamiento de la tarifa eléctrica | Recibo térmico que sale de una impresora, letra de máquina, sellos y amarillo eléctrico (estilo propio nuevo). Teatro de sombras RECHAZADO por el usuario |
| 24 | Salario mínimo 2027: ¿alcanza? | Debate cinético VS: textos que golpean con sacudida, barras en carrera, medidor, pantalla dividida con VS, barridos de color (estilo propio nuevo, más dinámico) |
| 25 | Honduras vuelve a la Cuenta del Milenio | Explicador ilustrado en fondo blanco: dibujos planos grandes que se arman con la voz, cámara suave, cortes con círculo de color (estilo propio nuevo). Tablero de aeropuerto RECHAZADO por el usuario |
| 26 | Aguinaldo: ¿disfrutar o aguantar enero? | Editorial cinético (skill Motion Reel): papel claro, tipografía enorme con resorte, un solo acento naranja, barridos de cámara entre escenas, desenfoque de movimiento. Plastilina RECHAZADA |
| 27 | ENEE filas SPS | Gráficos de noticiero TV (azul marino, cintillos rojos, tarjetas de datos, siluetas en fila) | Anton + Inter |
| 28 | Agua cada 9 días (capital) | Sequía líquida: fondo de tierra agrietada arena, agua azul que llena letras, represas y barriles; transición de ola de agua | Bricolage Grotesque + DM Sans |

Siguientes a usar: ver el orden de rotación en `CATALOGO_ESTILOS.md` (empieza por pop sticker e isométrico amarillo/negro).

## Audio
- Sin música. Solo voz (es-HN-CarlosNeural, voseo).
- Efectos de sonido: MÁXIMO 3 en todo el video, suaves, solo en momentos clave. Nada de sonidos continuos (marcador, borrador, tic-tac) ni uno por cada animación.
- Ritmo: voz a velocidad -4% (pausada). `herramientas/tighten.py` deja pausas internas de máx. 0.22 s; 0.38 s entre escenas; cierre de 1.4 s. Sin silencios largos, pero con respiro (que no vaya muy rápido).
- -14 LUFS.

## Diseño
- LEGIBILIDAD PRIMERO: tres zonas fijas que no se pisan — títulos arriba (≈230-470 px), arte al centro (≈500-1330 px), subtítulos abajo (≈1400-1580 px) sin nada encima. Todo texto sobre fondo sólido con contraste. Revisar fotogramas buscando textos tapados antes de renderizar.
- Lo visual puede ser rico: más animaciones y efectos que expliquen, siempre con coherencia (movimiento con sentido: fila impaciente, punto que recorre el tiempo, rayitas de énfasis, vibración al confirmar).
- Lo que NO se satura es el SONIDO.

## Guion
- Sin muletillas: nada de "Y…", "También…", "Además…", "La meta:", "Ojo con esto".
- Arrancar con algo que la gente vive o siente (gancho emocional).
- NUNCA pedir interacción explícita (Meta lo castiga como cebo): nada de "Comentá", "Compartí", "Etiquetá", botones SÍ/NO para votar ni "👇" en el pie de post. Cerrar con una frase que invite sola a contar la experiencia, p. ej. "Todos tenemos alguna historia de cuando sacamos la licencia."

## Lo que NO lleva
- Fecha en pantalla.
- Línea de fuente dentro del video.
- Nombres de organizaciones beneficiarias (solo montos o descripciones genéricas).

## Cambiar de estilo = cambiar TODO
Un estilo nuevo no es solo otra paleta. Cada video nuevo lleva diseño, objetos, ideas de escena y tipo de animación distintos
(ej.: periódico = sellos y notas con cinta; pop sticker = stickers con borde blanco, rayos girando, rebotes elásticos, golpe de zoom con destello).

## Personas reales
- No afirmar quejas, delitos ni fallas de una persona si no hay fuente. Plantearlo como pregunta y dejar que el público cuente su experiencia en los comentarios.
- No mencionar a CONAFEPH ni sus gestiones o reclamos propios en los videos de noticias.

## Estilos PROHIBIDOS (ya usados en otros chats — no repetir)
Pop sticker · isométrico/maqueta amarillo-negro (y /3d4) · caricatura 2D con diálogos (y familia /cartoon2d*) · pro negro/rojo F1 · negro con formas curvas · silueta que camina · plano técnico/blueprint (/cine7) · negro + naranja neón · dibujado a mano animation-studio · cuento 2D ilustrado · mecánica con insertos 3D · bloques naranja/navy · terminal retro (/cine9) · pixel art (familia /pixel*, /cine13, /cine14) · chat que se escribe solo (/interfaz4) · maniquíes 3D (/3d1) · neón radiografía · oscuro corporativo · fondos con casitas · libreta dibujada · 3D primera persona · imágenes IA con paralaje.
Tampoco los de muchos colores tipo circo (/pixel6, /cine15, /3d5, /cine16).

## Estilos DISPONIBLES (Fábrica de Reels, sin usar)
/ilustracion1 rayos X · /cine12 comedia de ciencia ficción · /3d7 vóxel de cine · /interfaz3 neón paso a paso.
Ya usados en estos videos de noticias (se pueden repetir más adelante, sin seguidos): periódico, keynote oscura, pizarra blanca, espías 60s, Art Déco, maqueta blanca con proyección, una sola línea, tablero de nodos, papel recortado, infografía papel crema, objetos realistas de estudio.

## Zona segura de Facebook Reels (1080×1920, medida en captura real)
- Arriba 0–250 px: lo tapa la barra del celular / perfil. Títulos desde y ≥ 280.
- Abajo desde y = 1680: nombre de la cuenta y texto. Nada importante debajo de 1670.
- Derecha x > 900 entre y = 1240 y 1680: botones de me gusta, comentar, compartir y guardar.
- Lados: Facebook recorta ~60–70 px por lado. Todo lo importante dentro de x 80–1000.
- Subtítulos a y ≈ 1420, dentro de x 80–900 (centro ≈ 490, ancho máx. ≈ 800) para no chocar con los botones.
- Nunca inventar precios, cifras o datos de ejemplo (p. ej. un recibo): si no hay dato real, usar íconos (↑) o texto genérico.

- Estilos rechazados por el usuario: teatro de sombras (video 23), tablero de aeropuerto (video 25), plastilina (video 26).

## Reglas añadidas (video 20)
- Sin nombres de personas en voz, pantalla ni pie de post (usar el rol).
- Pausas: tighten.py MAXGAP=.14; timeline +.22 entre escenas; cierre +1.2.
- Íconos sincronizados a palabras (diccionario WICON → función de ícono) sobre el subtítulo, zona y≈1262, x entre 90 y 860.
- Si el MP4 pasa de 100 MB (grano de película), recomprimir con crf 28.

## Voz (desde video 25)
- Voz: **es-MX-JorgeNeural**, acento latino neutro, rate +9%, MAXGAP .11 (pausas máx. ~0.13 s). (Andrew Multilingual se descartó: el usuario lo sintió con acento de España.)
- Se sintetiza **todo el guion de una sola vez** (herramientas/voz.py) para que la entonación fluya entre frases; luego tighten.py con MAXGAP=.16 (ninguna pausa pasa de ~0.18 s).
- Las escenas se cortan por las marcas de palabra (timeline continuo), sin pausas añadidas entre escenas; cierre +1.2 s.

## Márgenes nuevos (desde video 25, tomados del chat "Video para datos curiosos", versión fondo blanco)
- Zona útil: x 70–950 (derecha ~120 px libres para botones), y 250–1520 (abajo 400 px libres).
- Subtítulos: centro x≈510, y≈1410, ancho máx. ~800 (equivale a left/right 100, top 1360 de ese chat).
- Barra de progreso a y≈1490 (dentro de la zona).
- El contenido principal se escala (~0.82) para que quepa en la zona útil.

## Banda de animaciones (desde video 25)
- Franja y 1160–1340 con animaciones grandes sincronizadas a palabras clave del guion (avión, banderas, regalo/monedas, checks, plano, carretera con camión, milpa creciendo, sello, puerta con luz, balanza, casas, lupa, calle con gente).
- Reemplaza a los íconos chiquitos sobre el subtítulo. Cada animación dura hasta la siguiente palabra clave.


## Portada dentro del video (desde video 26)
- Primer cuadro = portada vertical (3–5 palabras grandes, alto contraste, un elemento visual fuerte, dentro de la zona segura) durante 0.3 s y fundido rápido al gancho.
- También se incrusta como miniatura del MP4 (stream attached_pic) y se guarda portada.jpg en la carpeta.

## Skill de diseño (desde video 26)
- Usar las reglas de estudio de la skill **motion-reel** (ya instalada): resortes en vez de fundidos, desenfoque de movimiento (3 sub-cuadros), barridos con las dos escenas en pantalla, nada de título centrado sobre degradado, un solo color de acento, algo nuevo cada 2–4 s, revisar hojas de fotogramas antes de entregar.

## Reglas para Meta (recibidas desde el chat «Video reacciones para videos chinos»)
1. Abrir con pregunta intrigante o dato que sorprenda en los primeros segundos.
2. Título claro y provocador (que invite a hacer clic, sin mentir).
3. Narración con explicación propia y original (no copiar el reel fuente).
4. Ritmo ágil.
5. Cerrar invitando a reflexionar de forma genuina, sin llamadas artificiales a comentar/compartir.

## Control de calidad antes de entregar (desde video 29)
- Pasar el MP4 final por la skill `framotion:video-quality-check` (imagen congelada o negra, inicio lento, volumen, silencios).
- Ningún tramo visual quieto más de 0,7 s.
- Skills de apoyo disponibles (gratis, sin login): mint-3d-icons (íconos 3D CC0), kosha:type-pairing / color-palette / motion-design, video-hooks, instagram-reels-skills.
- La voz de este chat sigue siendo es-MX-JorgeNeural +9% (la que eligió el usuario), aunque otros chats usen Dalia o Karla.
