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
  const DURATION = 38.97;

  // [inicio escena, fin escena, inicio habla, fin habla] de cada frase
  const SEG = [[0, 4.0, 0.65, 3.9], [4.0, 9.38, 4.08, 9.28], [9.38, 14.32, 9.46, 14.22], [14.32, 19.6, 14.4, 19.5], [19.6, 23.98, 19.68, 23.88], [23.98, 27.98, 24.06, 27.88], [27.98, 33.66, 28.06, 33.56], [33.66, 38.97, 33.74, 37.47]];
  const LINES = [
    '¿Sabías que todo un pueblo cruzó el mar, caminando en seco?',
    'Los israelitas estaban atrapados: el mar delante, y el ejército de Faraón detrás.',
    'Seiscientos carros de guerra venían a toda velocidad, y el pueblo tuvo mucho miedo.',
    'Pero Moisés dijo: «No temáis; estad firmes, y ved la salvación que Jehová hará hoy».',
    'Moisés extendió su vara sobre el mar, y Dios lo abrió en dos.',
    'Caminaron en seco por en medio del mar, con muros de agua a cada lado.',
    'Éxodo 14 dice: Jehová peleará por vosotros, y vosotros estaréis tranquilos.',
    'Cuando no ves salida, Dios puede abrir un camino donde no lo hay.',
  ];
  const KEY = /^(mar|seco|atrapados|Faraón|Seiscientos|carros|miedo|«No|temáis|firmes|salvación|vara|abrió|muros|agua|Jehová|peleará|tranquilos|salida|camino)/i;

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
