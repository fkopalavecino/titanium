/* Titanium · adapta la rutina del día según la molestia del check-in (solo propone; el profe aplica).
   Cada zona tiene una lista [patrón, riesgo]: 3 = carga mucho la zona, 2 = la carga, 1 = la toca poco. Para corregir un criterio, se edita acá.
   Nivel 1–3: cambia solo los saltos e impacto, y lo demás que carga la zona queda «más liviano» · 4–6: cambia 3 y 2 · 7–10: cambia todo lo que toca la zona. */
(() => {
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const PRE = /^((?:(?:min(?:uto)?|est\.?|estacion|par|test|ronda|intervalo)\s*(?:im)?(?:par|\d+)|\d+[a-d]?)\s*·\s*)/i;
  const prefijo = n => (String(n || '').match(PRE) || [''])[0];
  const IMPACTO = 'salto(?! con barra)|saltos|jump|pogo|burpee|skipping|skater|drop landing|\\btrote|\\bcorrer|\\bcarrera|sprint \\d+ ?m|escalera de agilidad|cambios? de direccion|5-10-5|shuffle|pasos sobre vallas|trotadora|mountain climber|\\bcomba|cuerda';
  const CUAD = 'sentadilla|squat|zancada|lunge|step-?up|step-?down|thruster|prensa|extension de cuadriceps|pistol|cosaco|cossack|get-?up|wall ball(?!.*(rotacional|lateral|pecho|sobre la cabeza|encima))';
  const LANZ = 'lanzamiento';
  const BISAGRA = 'peso muerto|deadlift|rumano|good morning|swing|jefferson|hiperextension|silla romana|clean|snatch|cargada|arranque';
  const PLANCHA_ALTA = 'toque de hombro|arrastre de disco|bear crawl|plancha alta|inchworm|flexion(es)? (?!escapular en pared)|flexiones|mountain climber|burpee|saludo al sol|get-?up';
  const VERT = 'press militar|press de hombro|press hombro|push press|thruster|por encima de la cabeza|sobre la cabeza|overhead|bottom-?up|get-?up|snatch|wall ball(?!.*(pecho|rotacional|lateral))|handstand|pino';
  // movilidad, respiración y estiramientos no se tocan
  const LIBRE = /movilidad|estiramiento|respiracion|savasana|gato-?camello|libro abierto|open book|apertura de libro|apertura toracica|extension toracica|rotacion toracica en|postura del nino|chin tuck|foam|rodillo|piernas arriba|90\/90|enhebrar|pausa entre|vuelta a la calma|alfabeto|aproximaciones|montana en la pared|paloma|bisagra de cadera con/;
  const Z = {
    'Rodilla': [[IMPACTO, 3], ['sentadilla (trasera|frontal)|zancada|bulgara|lunge|thruster|prensa|extension de cuadriceps|pistol|cosaco|cossack|step-?down|get-?up', 3], [CUAD, 2], ['trineo empuje', 2], ['curl nordico|curl femoral|copenhag', 2], ['peso muerto (con barra hex|con hex)', 1], ['airbike|bicicleta|mejor del mundo|greatest', 1], ['caminata.*inclin', 2]],
    'Tobillo o pie': [[IMPACTO, 3], ['trineo empuje', 2], ['zancada|step-?up|step-?down|bulgara|a una pierna.*(bosu|rumano)|rumano a una pierna|cosaco', 2], ['elevacion de talon', 2], ['caminata|equilibrio|trineo|sentadilla (?!isom)|wall ball|thruster', 1]],
    'Cadera': [[IMPACTO, 3], ['copenhag|cosaco|cossack|zancada|bulgara|aductor|split', 3], ['sentadilla(?! isom)|squat|step-?up|step-?down|thruster|prensa|wall ball(?!.*(pecho|rotacional|lateral))|get-?up', 2], [BISAGRA, 2], ['elevacion de (piernas|rodillas)|toes to bar|monster|caminata lateral|trineo empuje', 2], ['hip thrust|airbike|bicicleta|clamshell|almeja|abduccion de cadera', 1]],
    'Zona lumbar': [[BISAGRA, 3], ['sentadilla (trasera|frontal)|remo con barra|pendlay|thruster|toes to bar|elevacion de (piernas|rodillas)|crunch|abdominal|rollout|turkish|get-?up', 3], [IMPACTO, 3], ['lanzamiento|rotacional|lenador|landmine rot|rotacion con landmine|battle rope|bear crawl', 2], ['press militar.*(barra|pie)|push press|hip thrust con barra|remo unilateral|granjero|farmer|maleta|carry|trineo empuje|sentadilla|bulgara|zancada|wall ball|hollow|skierg|sled pull|trineo traccion', 2], ['plancha|remo|airbike|bicicleta|step-?up|hip thrust', 1]],
    'Espalda alta': [['dominada|pull-?up|remo con barra|pendlay|remo unilateral|sentadilla trasera|peso muerto|jalon', 3], ['press militar|push press|thruster|granjero|farmer|maleta|carry|skierg|battle rope|toes to bar|colgad|colgarse|remo(?! con banda)|swing|fondos|pullover|burpee|sled pull|trineo traccion|lanzamiento|wall ball', 2], ['remo con banda|band pull|face pull|y-t|airbike|press|flexion', 1]],
    'Hombro': [[VERT, 3], ['fondos|\\bdips|dominada|pull-?up|toes to bar|elevaciones? lateral|pullover|press inclinado|kipping|dislocacion', 3], ['press (de )?(banca|pecho)|press en|flexion(?:es)?\\b(?! (plus en pared|escapular))|bear crawl|toque de hombro|arrastre de disco|burpee|inchworm|colgad|colgarse|jalon|battle rope|skierg|lanzamiento|sentadilla trasera|swing|plancha alta|y-t|pajaro|a 90|saludo al sol|muscle', 2], ['press landmine|remo|face pull|band pull|plancha|airbike(?! solo piernas)|granjero|farmer|maleta|peso muerto|curl|triceps', 1]],
    'Cuello': [['sentadilla trasera|curl-?up|crunch|abdominal|toes to bar', 3], [VERT, 3], ['dominada|elevaciones? lateral|encogimiento|shrug|granjero|farmer|maleta|hollow|swing|peso muerto|battle rope|skierg|burpee|salto|jump|get-?up|colgad|trote|lanzamiento', 2], ['remo|press|plancha|airbike|elevacion de (piernas|rodillas)', 1]],
    'Codo': [['fondos|\\bdips|dominada|pull-?up|curl (de biceps|con|martillo|barra)|triceps(?! y dorsal)|rompecraneo|press frances|agarre cerrado|muscle', 3], ['remo(?! con banda| escapular)|press(?! landmine)|flexion(?:es)?\\b(?! (plus en pared|escapular))|granjero|farmer|maleta|colgad|colgarse|toes to bar|swing|peso muerto|rumano|battle rope|skierg|burpee|jalon|carry|sled pull|trineo traccion|thruster|lanzamiento|wall ball', 2], ['remo con banda|press landmine|bear crawl|inchworm|face pull|band pull|airbike(?! solo piernas)', 1]],
    'Muñeca': [[PLANCHA_ALTA, 3], ['sentadilla frontal|clean|snatch|cargada|muneca y antebrazo|bottom-?up|swing', 3], ['press(?! landmine)|fondos|curl (de biceps|con|martillo|barra)|granjero|farmer|maleta|colgad|colgarse|dominada|toes to bar|peso muerto|rumano|remo(?! con banda| escapular)|battle rope|thruster|carry|wall ball|lanzamiento|triceps|rollout|skierg', 2], ['remo con banda|press landmine|goblet|face pull|bird dog|airbike(?! solo piernas)', 1]],
  };
  Object.keys(Z).forEach(k => { Z[k] = Z[k].map(([p, n]) => [new RegExp(p), n]); });
  const SEGURO = { 'Rodilla': /isometrica|wall sit|espanola|spanish|al cajon con peso corporal/, 'Tobillo o pie': /elevacion de talones sentado|pared|isometrica/, 'Cadera': /isometrica/, 'Zona lumbar': /isometrica|sentadilla.*al cajon/ };
  const riesgo = (nombre, z) => { const n = norm(nombre).replace(norm(prefijo(nombre)), '').replace(/\(.*?\)/g, ' ').replace(/pallof press|press pallof|en press/g, 'pallof'); if (!Z[z] || LIBRE.test(n)) return 0; const r = Math.max(0, ...Z[z].map(([re, v]) => re.test(n) ? v : 0)); return r && SEGURO[z]?.test(n) ? 1 : r; };
  const PAT = [
    ['cardio', /skierg|airbike|bicicleta|trotadora|caminata|battle rope|\btrote|\bremo erg/], ['lanz', /lanzamiento/], ['impacto', new RegExp(IMPACTO)],
    ['core', /plancha|dead bug|bird dog|hollow|rollout|lenador|pallof|crunch|curl-?up|toes to bar|elevacion de (piernas|rodillas)|bear crawl|copenhag|inchworm|abdominal|rotacion con landmine|get-?up/],
    ['carga', /granjero|farmer|maleta|carry|trineo|sled/], ['cuad', new RegExp(CUAD)], ['gemelo', /elevacion de (talon|gemelo)|soleo/],
    ['bisagra', new RegExp(BISAGRA + '|hip thrust|puente|curl (nordico|femoral|de isquios)|isquio')], ['tironV', /dominada|pull-?up|jalon|colgad|colgarse|pullover|muscle/], ['tironH', /remo|sled pull/],
    ['empujeV', new RegExp(VERT)], ['empujeH', /press|flexion|fondos|dips/], ['brazo', /curl|triceps|rompecraneo|frances|elevaciones? lateral|pajaro|y-t|face pull|band pull|dislocacion|rotacion externa|muneca y/],
  ];
  const patron = n => { const x = norm(n); return (PAT.find(([, re]) => re.test(x)) || ['otro'])[0]; };
  // reemplazos [nombre, dosis por serie]; van en orden de preferencia y solo se usa el que no moleste a ninguna de sus zonas
  const PIERNA = [['Puente de glúteo con pausa 2 s', '12'], ['Puente a una pierna', '10/lado'], ['Curl de isquios en fitball', '10'], ['Abducción de cadera en decúbito lateral', '15/lado'], ['Sentadilla isométrica en la pared', '30 s']];
  const CORE = [['Dead bug', '8/lado'], ['Bird dog con pausa', '8/lado'], ['Plancha lateral en rodillas', '20 s/lado'], ['Puente de glúteo con pausa 2 s', '12']];
  const ESCAP = [['Rotación externa con banda', '15/lado'], ['Retracción escapular', '12'], ['Deslizamientos en pared', '10']];
  const R = {
    cuad: [['Hip thrust con mancuerna', '12'], ...PIERNA], bisagra: PIERNA, gemelo: [['Elevación de talones sentado con disco', '15'], ['Dorsiflexión con banda', '15'], ...PIERNA], core: CORE, carga: CORE,
    impacto: [['Lanzamiento de wall ball al pecho contra la pared', '8'], ['Puente de glúteo con pausa 2 s', '12'], ...CORE], lanz: [['Puente de glúteo con pausa 2 s', '12'], ...CORE],
    tironV: [['Remo con mancuernas con pecho apoyado en banco', '12'], ['Remo con banda', '15'], ...ESCAP], tironH: [['Remo con mancuernas con pecho apoyado en banco', '12'], ['Remo con banda', '15'], ...ESCAP],
    empujeV: [['Press de hombros sentado con mancuernas', '10'], ['Press landmine a una mano', '10/lado'], ...ESCAP], empujeH: [['Press de pecho con mancuernas en banco', '10'], ['Press landmine a una mano', '10/lado'], ['Flexión plus en pared', '12'], ...ESCAP],
    brazo: [...ESCAP, ['Band pull-apart', '15']], otro: CORE,
    cardio: [['SkiErg suave', ''], ['AirBike suave', ''], ['AirBike solo piernas', ''], ['Caminata', '']],
  };
  const PREF = { 'Zona lumbar': { cuad: [['Sentadilla isométrica en la pared', '30 s'], ['Step-up al cajón bajo', '10/lado']] }, 'Hombro': { cuad: [['Sentadilla goblet', '10']], empujeH: [['Press landmine a una mano', '10/lado']] }, 'Cuello': { cuad: [['Sentadilla goblet', '10']] },
    'Espalda alta': { cuad: [['Sentadilla búlgara', '10/lado']], bisagra: [['Hip thrust con barra', '10']] }, 'Muñeca': { cuad: [['Sentadilla isométrica en la pared', '30 s']], bisagra: [['Hip thrust con barra', '10']] }, 'Codo': { bisagra: [['Hip thrust con barra', '10']], cuad: [['Sentadilla búlgara', '10/lado']] }, 'Rodilla': { bisagra: [['Peso muerto rumano con mancuernas', '10']] } };
  // lesión de la ficha → zona: el reemplazo tampoco puede cargar una lesión que ya tiene
  const LES = { hombro: 'Hombro', lumbar: 'Zona lumbar', 'hernia-disc': 'Zona lumbar', cuello: 'Cuello', 'rodilla-pf': 'Rodilla', rotuliano: 'Rodilla', menisco: 'Rodilla', tobillo: 'Tobillo o pie', aquiles: 'Tobillo o pie', gemelo: 'Tobillo o pie', pie: 'Tobillo o pie', ingle: 'Cadera', cadera: 'Cadera', codo: 'Codo', dorsal: 'Espalda alta', muneca: 'Muñeca' };
  const nSer = d => (String(d || '').match(/^\s*(\d+(?:\s*[–-]\s*\d+)?)\s*[×x]/) || [])[1] || '';
const descanso = d => String(d || '').split('·').map(x => x.trim()).slice(1).filter(x => /^(desc(anso)?\.?\s*|luego\s*)?\d+(:\d+)?(\s*[–-]\s*\d+)?\s*(s|seg|min|')(\s*de (pausa|descanso))?$/i.test(x)).pop() || '';
  // dosis del reemplazo: mantiene las series y el descanso del original; el cardio conserva su tiempo o calorías
  function dosisDe(orig, rep, maquina, breve) { const o = String(orig || '');
    if (maquina) { const m = o.match(/^\s*(\d+)\s*\+\s*(\d+)\s*min/i); if (m) return (Number(m[1]) + Number(m[2])) + ' min';
      return /^\s*\d+(?:\s*[–-]\s*\d+)?\s*(cal|s\b|seg|min)/i.test(o) ? o : breve + ', ritmo cómodo'; }
    const n = nSer(o), ds = descanso(o); return n ? `${n} × ${rep}${ds ? ' · ' + ds : ''}` : rep; }
  function calc({ bloques, zonas, nivel, lesiones = [], hechos = [] }) {
    const zs = (zonas || []).filter(z => Z[z]); const nv = Number(nivel) || 5; if (!zs.length || !(bloques || []).length) return { cambios: [], bloques, sinRegla: (zonas || []).filter(z => !Z[z]) };
    const corte = nv >= 7 ? 1 : 2, tope = nv >= 7 ? 0 : 1; const lz = [...new Set(lesiones.map(l => LES[l]).filter(Boolean))].filter(z => !zs.includes(z));
    const usados = new Set(bloques.flatMap(b => (b.ejercicios || []).map(e => norm(e.nombre).replace(PRE, '')))); const hecho = new Set(hechos); const cambios = [];
    const nb = bloques.map((b, bi) => { const esC = !/bloque [ab]\b/i.test(b.titulo || '') && /bloque [c-z]\b|emom|amrap|tabata|h[ií]brid|circuito|for time|metcon|ergometr/i.test(b.titulo || '') && !/fuerza|core|movilidad/i.test(b.titulo || ''); const quit = [...(b.quitados || [])];
      const ej = (b.ejercicios || []).map((e, ei) => { if (e.antes || hecho.has(e.nombre)) return e;
        const r = Math.max(...zs.map(z => riesgo(e.nombre, z))); const antes = Object.assign({}, e), p = patron(e.nombre);
        if (r < corte) return e;
        if (nv <= 3 && !(r === 3 && p === 'impacto')) { if (!/m[aá]s liviano/i.test(e.dosis || '')) { const x = Object.assign({}, e, { dosis: [e.dosis, 'más liviano, sin dolor'].filter(Boolean).join(' · '), antes }); cambios.push({ tipo: 'baja', de: e.nombre, bloque: b.titulo }); return x; } return e; }
        const cardio = p === 'cardio' || esC; const lista = cardio ? [...R.cardio, ...(esC ? CORE : [])] : [...zs.flatMap(z => PREF[z]?.[p] || []), ...(R[p] || R.otro)];
        const ok = lista.filter(([n]) => zs.every(z => riesgo(n, z) <= tope) && lz.every(z => riesgo(n, z) <= 1));
        const maq = n => (norm(n).match(/skierg|airbike/) || [])[0]; // en un EMOM no repite la misma máquina
        const s = ok.find(([n]) => !usados.has(norm(n)) && !(cardio && maq(n) && [...usados].some(u => u.includes(maq(n)))) && !(esC && n === 'Caminata')) || (cardio && !esC ? ok[0] : esC ? ok.find(([n]) => !usados.has(norm(n))) : null); /* en el circuito, si no queda nada seguro sin repetir, se quita */ const pre = prefijo(e.nombre);
        if (!s) { cambios.push({ tipo: 'quita', de: e.nombre, bloque: b.titulo }); quit.push({ i: ei, e: antes }); return null; }
        usados.add(norm(s[0])); const x = { nombre: pre + s[0], dosis: dosisDe(e.dosis, s[1], cardio && !s[1], /emom/i.test(b.titulo || '') ? '35 s' : '1 min'), antes }; cambios.push({ tipo: 'cambio', de: e.nombre, a: x.nombre, dosis: x.dosis, bloque: b.titulo }); return x; }).filter(Boolean);
      // un bloque nunca queda vacío: deja una opción suave en lugar del primer ejercicio
      if (!ej.length && quit.length > (b.quitados || []).length) { const q = quit.splice((b.quitados || []).length, 1)[0]; const cam = zs.concat(lz).every(z => riesgo('Caminata', z) <= tope);
        const x = cam ? { nombre: 'Caminata', dosis: '1 min, ritmo cómodo', antes: q.e } : { nombre: 'Respiración diafragmática 90/90 en el suelo', dosis: '5 respiraciones', antes: q.e };
        const c = cambios.find(c => c.tipo === 'quita' && c.de === q.e.nombre && c.bloque === b.titulo); if (c) Object.assign(c, { tipo: 'cambio', a: x.nombre, dosis: x.dosis }); ej.push(x); }
      return Object.assign({}, b, { ejercicios: ej }, quit.length ? { quitados: quit } : {}); });
    return { cambios, bloques: nb, fuerte: nv >= 7, sinRegla: (zonas || []).filter(z => !Z[z]) }; }
  // lo que ya se aplicó (para mostrarlo) y cómo volver atrás sin perder otros ajustes del profe
  const aplicados = bloques => (bloques || []).flatMap(b => [...(b.ejercicios || []).filter(e => e.antes).map(e => e.antes.nombre === e.nombre ? { tipo: 'baja', de: e.nombre } : { tipo: 'cambio', de: e.antes.nombre, a: e.nombre, dosis: e.dosis }), ...(b.quitados || []).map(q => ({ tipo: 'quita', de: q.e.nombre }))]);
  const deshacer = bloques => (bloques || []).map(b => { const { quitados, ...x } = b; x.ejercicios = (b.ejercicios || []).map(e => e.antes ? e.antes : e); (quitados || []).slice().sort((p, q) => p.i - q.i).forEach(q => x.ejercicios.splice(Math.min(q.i, x.ejercicios.length), 0, q.e)); return x; });
  window.TLAdapta = { calc, aplicados, deshacer, riesgo, patron, norm };
})();
