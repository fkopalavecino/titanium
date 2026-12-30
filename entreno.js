/* Titanium · cálculos de entrenamiento que comparten el panel y la app: músculos por ejercicio, ritmos de running y tendencia de cargas */
(() => {
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const limpio = n => norm(n).replace(/^((min(uto)?|est\.?|par|test|ronda|intervalo)\s*(im)?(par|\d+)?|\d+[a-d]?)\s*[·.]\s*/, '').replace(/\s*\(.*?\)/g, '').trim();
  /* ---------- músculos: [patrón, principales (1 serie), secundarios (media serie)]; gana la primera regla que calza ---------- */
  const MUS = ['Pecho', 'Espalda', 'Hombro', 'Bíceps', 'Tríceps', 'Cuádriceps', 'Isquios', 'Glúteo', 'Gemelo', 'Core'];
  const NADA = /movilidad|estiramiento|respiracion|gato-?camello|libro abierto|apertura (de libro|toracica)|foam|rodillo|chin tuck|airbike|skierg|bicicleta|trotadora|caminata|\btrote|battle rope|pausa|aproximacion|rodilla a la pared|bisagra de cadera con|mejor del mundo|greatest|90\/90|dislocacion|wall slides|deslizamiento|equilibrio|escalera|rotacion toracica|paloma|mariposa|guirnalda|flexor de cadera|postura|en banco$(?<=^dorsal en banco)|en marco|sprint|direccion|shuffle|skater|mountain climber|alfabeto|toalla|cobra|esfinge|guerrero|split$|skipping|salto|jump|pogo|lanzamiento|cardio/;
  const RE = [
    [/thruster|wall ball/, ['Cuádriceps', 'Hombro'], ['Glúteo', 'Tríceps']], [/burpee|get-?up/, [], ['Core']],
    [/copenhag|aductor/, ['Core'], []], [/hip thrust|puente|patada de gluteo|clamshell|almeja|abduccion|monster|caminata lateral/, ['Glúteo'], ['Isquios']],
    [/rumano|good morning|buenos dias/, ['Isquios', 'Glúteo'], ['Espalda']], [/peso muerto|deadlift|swing|clean|snatch|cargada|arranque/, ['Isquios', 'Glúteo'], ['Espalda', 'Cuádriceps']],
    [/hiperextension|silla romana|extension de espalda|jefferson|superman/, ['Isquios', 'Glúteo'], ['Core']], [/curl (femoral|nordico|de isquio)|isquio|nordico/, ['Isquios'], []],
    [/bulgara|zancada|lunge|step-?up|step-?down|subida al cajon|split squat/, ['Cuádriceps', 'Glúteo'], ['Isquios']], [/sentadilla|squat|prensa(?! .*talon)|extension de cuadriceps|cuadriceps|cosaco|hack/, ['Cuádriceps'], ['Glúteo']],
    [/trineo empuje/, ['Cuádriceps'], ['Glúteo', 'Gemelo']], [/trineo (arrastre|traccion)|sled/, ['Espalda'], ['Cuádriceps']],
    [/talon|gemelo|soleo|pantorrilla/, ['Gemelo'], []],
    [/rompecraneo|frances|triceps|pushdown/, ['Tríceps'], []], [/fondos|\bdips/, ['Tríceps', 'Pecho'], ['Hombro']], [/agarre cerrado/, ['Tríceps', 'Pecho'], []],
    [/face pull|pajaro|posterior|y-t|band pull|rotacion externa/, ['Hombro'], ['Espalda']], [/elevacion(es)? (lateral|frontal)|remo al menton/, ['Hombro'], []],
    [/pallof|plancha|dead bug|bird dog|hollow|rollout|crunch|curl-?up|abdominal|toes to bar|elevacion de (pierna|rodilla)|lenador|rotacion con landmine|bear crawl|granjero|farmer|paseo|maleta|carry|ab wheel|inchworm/, ['Core'], []],
    [/press (militar|de hombro|hombro|landmine)|push press|press sobre|arnold|handstand/, ['Hombro'], ['Tríceps']],
    [/pullover/, ['Espalda'], ['Pecho']], [/press|flexion(es)?\b(?! (escapular|plus|plantar))|push-?up|apertura|cruce|pec deck/, ['Pecho'], ['Tríceps', 'Hombro']],
    [/dominada|pull-?up|chin-?up|jalon|remo|muscle/, ['Espalda'], ['Bíceps']], [/retraccion|escapular|flexion plus|colgad|colgarse/, [], ['Espalda']],
    [/curl/, ['Bíceps'], []],
  ];
  function musculos(nombre) { const partes = limpio(nombre).replace(/^superserie:\s*/, '').split(/\s\+\s/); const m = {}; let ok = false;
    partes.forEach(p => { if (NADA.test(p)) { ok = true; return; } const r = RE.find(([re]) => re.test(p)); if (!r) return; ok = true; r[1].forEach(x => m[x] = (m[x] || 0) + 1); r[2].forEach(x => m[x] = (m[x] || 0) + 0.5); });
    return ok ? m : null; }
  const nSer = d => { const m = String(d || '').match(/^\s*(\d+)(?:\s*[–-]\s*(\d+))?\s*[×x]/); return m ? (m[2] ? (Number(m[1]) + Number(m[2])) / 2 : Number(m[1])) : 0; };
  // series por músculo de una semana (lista de rutinas): cuenta los ejercicios con series («3 × 10») fuera del calentamiento y del bloque final
  function seriesSemana(rutinas) { const t = Object.fromEntries(MUS.map(k => [k, 0])); const sin = new Set();
    rutinas.forEach(r => (r.bloques || []).forEach((b, i, L) => { const tt = norm(b.titulo); if (/bloque a\b|activacion|calentamiento|movilidad|preparacion/.test(tt) && L.length > 1) return; if (/emom|amrap|tabata|circuito|for time|bloque c\b|bloque final/.test(tt) && L.length > 1) return;
      (b.ejercicios || []).forEach(e => { const n = nSer(e.dosis); if (!n) return; const m = musculos(e.nombre); if (!m) { sin.add(String(e.nombre).replace(/^\d+[a-d]?\s*·\s*/, '')); return; } Object.entries(m).forEach(([k, v]) => t[k] += v * n); }); }));
    return { t, sin: [...sin] }; }
  /* ---------- running: fórmula de Daniels y Gilbert (VDOT) desde un tiempo de carrera ---------- */
  const vo2 = v => -4.60 + 0.182258 * v + 0.000104 * v * v; // v en m/min
  const frac = t => 0.8 + 0.1894393 * Math.exp(-0.012778 * t) + 0.2989558 * Math.exp(-0.1932605 * t); // t en min
  const vdot = (m, s) => vo2(m / (s / 60)) / frac(s / 60);
  const velDe = o2 => (-0.182258 + Math.sqrt(0.182258 ** 2 + 4 * 0.000104 * (o2 + 4.60))) / (2 * 0.000104);
  const ritmo = o2 => 60000 / velDe(o2); // segundos por km
  function tiempoPara(vd, m) { let a = m / 500 * 60, b = m / 60 * 60; for (let i = 0; i < 60; i++) { const c = (a + b) / 2; if (vdot(m, c) > vd) a = c; else b = c; } return (a + b) / 2; }
  const DIST = [[5000, '5K'], [10000, '10K'], [21097.5, '21K'], [42195, '42K']];
  function ritmos(m, s) { const vd = vdot(m, s); if (!(vd >= 15 && vd <= 88)) return null; const p = x => ritmo(vd * x);
    return { vdot: vd, umbral: p(0.88), zonas: [['Suave', p(0.74), p(0.62), 'La mayor parte de tu semana. Puedes conversar.'], ['Umbral', p(0.89), p(0.86), 'Exigente y parejo. Tramos de 8 a 20 min.'], ['Series', p(1), p(0.95), 'Fuerte, de 2 a 5 min. Sin esprintar.']],
      equiv: DIST.map(([d, l]) => [l, tiempoPara(vd, d), Math.abs(d - m) < 1]) }; }
  const mmss = s => { s = Math.round(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const hms = s => { s = Math.round(s); const h = Math.floor(s / 3600); return h ? h + ':' + String(Math.floor(s % 3600 / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0') : mmss(s); };
  const aSeg = t => { const p = String(t || '').trim().replace(/[.,;'h ]+/g, ':').split(':').filter(x => x !== ''); if (p.length < 2 || p.length > 3 || p.some(x => !/^\d{1,3}$/.test(x)) || p.slice(1).some(x => Number(x) > 59)) return null; return p.reduce((a, x) => a * 60 + Number(x), 0); };
  /* ---------- tendencia: compara la fuerza estimada (kg y reps juntos) de las últimas sesiones de un ejercicio ---------- */
  const e1 = x => { const ss = (x.sets && x.sets.length ? x.sets : [x]).filter(s => s && s.kg > 0 && s.r > 0 && s.r <= 15); return ss.length ? Math.max(...ss.map(s => s.kg * (1 + s.r / 30))) : null; };
  // xs: [{f, kg, r, sets}] de la más antigua a la más nueva
  function tendencia(xs, hoy) { let v = xs.map(x => ({ x, v: e1(x) })).filter(y => y.v);
    // un salto así de grande es otra forma de anotar (una mancuerna o el par, con o sin la barra): se compara solo desde ahí
    for (let i = v.length - 1; i > 0; i--) { const q = v[i].v / v[i - 1].v; if (q < 0.68 || q > 1.55) { v = v.slice(i); break; } }
    const n = v.length; if (n < 4) return null; const u = v[n - 1]; const dias = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
    if (dias(u.x.f, hoy) > 14) return null; const [c, b, a] = [v[n - 1], v[n - 2], v[n - 3]]; const cae = 1 - c.v / v[n - 4].v;
    if (c.v < b.v * 0.995 && b.v < a.v * 0.995 && a.v <= v[n - 4].v * 1.001 && cae >= 0.06) return (cae > 0.35 ? null : 0) === null ? null : { k: 'baja', pct: Math.round(cae * 100), de: v[n - 4].x, a: c.x, n: 3 };
    if (c.v < v[n - 4].v * 0.94 && b.v < v[n - 4].v * 0.94 && cae >= 0.1) return (cae > 0.35 ? null : 0) === null ? null : { k: 'baja', pct: Math.round(cae * 100), de: v[n - 4].x, a: c.x, n: 2 };
    const pr = v.slice(0, -5); if (pr.length) { const tope = Math.max(...pr.map(y => y.v)); const ult = v.slice(-5); if (Math.max(...ult.map(y => y.v)) <= tope * 1.005 && dias(ult[0].x.f, u.x.f) >= 21) return { k: 'igual', n: 5, desde: ult[0].x.f, a: c.x }; }
    return null; }
  window.TLEnt = { MUS, musculos, seriesSemana, ritmos, mmss, hms, aSeg, DIST, tendencia, limpio, norm };
})();
