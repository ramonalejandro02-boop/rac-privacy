// LA PARTITURA — única fuente de verdad para la música, la voz y la imagen.
// Voz: la voz clonada del usuario (../zaqueo/voz.wav). Los tiempos de cada frase vienen de voz_segs.json.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;

  const FPS = 30;
  const FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const WIDE = W / H > 1.2;
  const STYLE = 'watercolor';
  const clock = makeClock({ bpm: 84, offset: 0 }); // tierno y lento: 1 compás = 3.33 s
  const { T, BEAT } = clock;
  const DURATION = 41.99;

  // [inicio escena, fin escena, inicio habla, fin habla] de cada frase
  const SEG = [[0, 6.05, 0.65, 5.95], [6.05, 11.31, 6.13, 11.21], [11.31, 16.79, 11.39, 16.69], [16.79, 20.7, 16.87, 20.6], [20.7, 26.52, 20.78, 26.42], [26.52, 30.85, 26.6, 30.75], [30.85, 36.88, 30.93, 36.78], [36.88, 41.99, 36.96, 40.49]];
  const LINES = [
    '¿Sabías que uno de los hombres más odiados de Jericó se subió a un árbol solo para ver pasar a Jesús?',
    'Se llamaba Zaqueo. Era jefe de los cobradores de impuestos y todo el pueblo lo despreciaba.',
    'Era pequeño de estatura y la multitud no lo dejaba ver, así que corrió y se subió a un árbol.',
    'Cuando Jesús llegó a ese lugar miró hacia arriba y lo llamó por su nombre.',
    '«Zaqueo, date prisa y desciende, porque hoy es necesario que pose yo en tu casa».',
    'Zaqueo bajó lleno de gozo y ese día su vida cambió para siempre.',
    'Lucas 19:10 dice: El Hijo del Hombre vino a buscar y a salvar lo que se había perdido.',
    'A Jesús no lo detiene tu pasado. Se detiene por ti.',
  ];
  const KEY = /^(«?odiados|árbol|Jesús|Zaqueo|«Zaqueo|despreciaba|pequeño|sicómoro|nombre|casa|gozo|siempre|buscar|salvar|perdido|pasado|ti\.)/i;

  // palabras con tiempos estimados (por longitud, con pausa en la puntuación) -> subtítulos en frases cortas
  const subtitles = [];
  LINES.forEach((line, i) => {
    const [, , s0, s1] = SEG[i];
    const toks = line.split(' ');
    const wts = toks.map((w) => w.length + 2 + (/[,.:]$/.test(w) ? 5 : 0));
    const tot = wts.reduce((a, b) => a + b, 0);
    let acc = 0;
    const words = toks.map((w, k) => { const t = s0 + (s1 - s0) * acc / tot; acc += wts[k]; return { w, t, end: s0 + (s1 - s0) * acc / tot, key: KEY.test(w) }; });
    let cur = [];
    words.forEach((w, k) => {
      cur.push(w);
      const len = cur.map((x) => x.w).join(' ').length;
      if (/[,.:]$/.test(w.w) || len > 26 || k === words.length - 1) { subtitles.push({ t: cur[0].t, end: cur[cur.length - 1].end + 0.25, text: cur.map((x) => x.w).join(' '), words: cur }); cur = []; }
    });
  });

  const S = { s1: [SEG[0][0], SEG[0][1]], s2: [SEG[1][0], SEG[1][1]], s3: [SEG[2][0], SEG[2][1]], s4: [SEG[3][0], SEG[3][1]], s5: [SEG[4][0], SEG[4][1]], s6: [SEG[5][0], DURATION] };

  // armonía suave: Am – F – C – G (y un final en C)
  const { chords, chordAt } = makeChords(clock, {
    Am: { notes: ['A3', 'C4', 'E4'], bass: 'A1' }, F: { notes: ['A3', 'C4', 'F4'], bass: 'F1' },
    C: { notes: ['G3', 'C4', 'E4'], bass: 'C2' }, G: { notes: ['G3', 'B3', 'D4'], bass: 'G1' }, Cmaj9: { notes: ['E4', 'G4', 'B4', 'D5'], bass: 'C2' },
  }, [[0, 0, 4, 'C'], [1, 0, 4, 'G'], [2, 0, 4, 'Am'], [3, 0, 4, 'F'], [4, 0, 4, 'C'], [5, 0, 4, 'G'], [6, 0, 4, 'Am'], [7, 0, 4, 'F'], [8, 0, 4, 'C'], [9, 0, 4, 'G'], [10, 0, 4, 'F'], [11, 0, 4, 'G'], [12, 0, 4, 'Cmaj9'], [13, 0, 4, 'Cmaj9']]);

  const ev = { jesus: SEG[3][0] + 0.2, shoulder: SEG[3][0] + 2.6, rise: SEG[4][0] + 0.6, dove: SEG[5][0] + 2.0, end: DURATION };
  const markers = { s1: S.s1[0], s2: S.s2[0], s3: S.s3[0], jesus: ev.jesus, shoulder: ev.shoulder, verse: S.s5[0], final: S.s6[0], dove: ev.dove };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, S, SEG, m, chords, chordAt, ev, markers, subtitles };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
