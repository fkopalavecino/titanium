/* Titanium · cálculo de metas nutricionales y pauta automática (3 opciones por comida con los mismos macros).
   Lo usan el panel del profe y la app del alumno. Requiere alimentos.js (window.TL_ALIMENTOS). */
(function () {
  const BASE = (window.TL_ALIMENTOS || []).map(a => ({ n: a[0], e: a[1] || '', kcal: a[2], prot: a[3], carb: a[4], gras: a[5], pn: a[6] || '', pg: a[7] || 0 }));
  const food = (n, e) => BASE.find(a => a.n === n && a.e === (e || '')) || BASE.find(a => a.n === n);
  const r = x => Math.round(Number(x) || 0);

  /* ---------- metas ---------- */
  const OBJ = {
    bajar: { l: 'Bajar grasa', ic: '🔥', aj: [-25, -15], def: -20, txt: 'Déficit del 15 al 25 %' },
    recomp: { l: 'Recomposición corporal', ic: '⚖️', aj: [-10, 0], def: -5, txt: 'Bajar grasa y subir músculo a la vez' },
    mantener: { l: 'Mantener', ic: '🎯', aj: [0, 0], def: 0, txt: 'Comer lo que gastas' },
    subir: { l: 'Ganar músculo', ic: '💪', aj: [5, 10], def: 7, txt: 'Superávit del 5 al 10 %' },
  };
  const ACT = [['sed', 1.2, 'Sedentario', 'No entrena'], ['1-3', 1.375, '1 a 3 días', 'Entrena 1 a 3 días'], ['3-5', 1.55, '3 a 5 días', 'Entrena 3 a 5 días'], ['6-7', 1.725, '6 a 7 días', 'Entrena 6 a 7 días']];
  const factor = (dias, fisico) => { const f = (ACT.find(a => a[0] === dias) || ACT[2])[1]; return fisico ? Math.max(f, 1.725) : f; };
  // datos del último InBody con peso: peso, % grasa, masa libre de grasa, músculo, basal
  // f (opcional): fecha del InBody a usar; si no está, el último
  function datos(inbody, f) {
    const ls = (inbody || []).filter(x => x && Number(x.peso) && !x.pend).slice().sort((a, b) => String(a.f).localeCompare(String(b.f))); // lo que subió el alumno cuenta recién cuando el profe lo aprueba
    const x = (f && ls.find(y => y.f === f)) || ls[ls.length - 1]; if (!x) return null; const n = v => (v == null || v === '' || isNaN(+v)) ? null : +v;
    const peso = n(x.peso), pgc = n(x.pgc), tmb = n(x.tmb), mme = n(x.mme);
    let mlg = n(x.mlg); if (mlg == null && pgc != null) mlg = Math.round(peso * (1 - pgc / 100) * 10) / 10;
    const sexo = x.sexo || (ls.slice().reverse().find(y => y.sexo) || {}).sexo || null;
    return { f: x.f, peso, pgc, mlg, mme, sexo, tmb: tmb >= 800 && tmb <= 4500 ? tmb : null };
  }
  function basal(d) { if (!d) return null; if (d.tmb) return { v: d.tmb, src: 'InBody' }; if (d.mlg) return { v: 370 + 21.6 * d.mlg, src: 'Katch-McArdle' }; return null; }
  function calcMetas(d, o) {
    const b = basal(d); if (!b || !d.peso) return null; o = o || {};
    const obj = OBJ[o.obj] ? o.obj : 'recomp', ob = OBJ[obj];
    const aj = Math.min(ob.aj[1], Math.max(ob.aj[0], o.aj != null && o.aj !== '' ? +o.aj : ob.def));
    const fac = factor(o.dias, o.fisico), get = b.v * fac;
    const kcal = Math.round(get * (1 + aj / 100) / 10) * 10;
    const pRango = aj < 0 ? [2.0, 2.4] : [1.6, 2.2];
    const pkg = Math.min(pRango[1], Math.max(pRango[0], o.pkg ? +o.pkg : (aj < 0 ? 2.2 : obj === 'subir' ? 2.0 : 1.8)));
    const gkg = Math.min(1, Math.max(0.8, o.gkg ? +o.gkg : 0.9));
    // con % de grasa alto, proteína y grasa van sobre un peso de referencia (su masa magra a un % de grasa saludable), no el peso total.
    // El corte depende del sexo: mujeres sobre 32 % (referencia a 32 %), hombres sobre 25 % (referencia a 25 %). Sin sexo: 25 %.
    const sx = o.sexo || d.sexo || ''; const corte = sx === 'm' ? 0.32 : 0.25;
    const pRef = d.mlg && d.pgc > corte * 100 ? Math.min(d.peso, d.mlg / (1 - corte)) : d.peso;
    // topes: proteína ≤ 3 g por kg de masa magra; grasa entre 20 y 30 % de las calorías (así los carbos no quedan demasiado bajos)
    const prot = Math.min(r(pRef * pkg), d.mlg ? r(d.mlg * 3) : Infinity);
    const gras = Math.max(Math.ceil(kcal * 0.2 / 9), Math.min(r(pRef * gkg), Math.floor(kcal * 0.3 / 9)));
    const carb = Math.max(0, r((kcal - prot * 4 - gras * 9) / 4));
    return { kcal, prot, carb, gras, obj, sexo: sx, pRef: Math.round(pRef * 10) / 10, dias: o.dias || '3-5', fisico: !!o.fisico, aj, pkg, gkg, factor: fac, basal: r(b.v), basalSrc: b.src, get: r(get), peso: d.peso, ib: d.f };
  }

  /* ---------- alertas: revisar antes de enviar ---------- */
  // devuelve [{ t: 'warn' | 'info', m: 'texto' }]
  function alertas(m, d, sexo) { const out = []; if (!m || !m.kcal) return out; const sx = sexo || m.sexo || (d && d.sexo);
    if (m.basal && m.kcal < m.basal) out.push({ t: 'warn', m: `Las calorías (${m.kcal}) quedan bajo su metabolismo basal (${m.basal}). Sube la actividad o baja el déficit.` });
    const piso = sx === 'm' ? 1200 : sx === 'h' ? 1500 : 1200;
    if (m.kcal < piso) out.push({ t: 'warn', m: `Menos de ${piso} kcal: es muy bajo para ${sx === 'h' ? 'un hombre' : sx === 'm' ? 'una mujer' : 'un adulto'}. Revisa el ajuste.` });
    if (m.get && m.kcal < m.get * 0.75) out.push({ t: 'warn', m: `Déficit de ${Math.round((1 - m.kcal / m.get) * 100)} %: más del 25 % cuesta sostenerlo y se pierde músculo.` });
    if (d && d.tmb && d.mlg) { const km = Math.round(370 + 21.6 * d.mlg); if (Math.abs(km - d.tmb) / km > 0.12) out.push({ t: 'warn', m: `El basal del equipo (${d.tmb}) no cuadra con su masa magra (${km} según Katch-McArdle). Revisa que el InBody esté bien leído.` }); }
    if (!sx) out.push({ t: 'info', m: 'Falta el sexo en su ficha: la proteína y los mínimos se calculan como hombre.' });
    if (d && d.pgc == null) out.push({ t: 'info', m: 'Su InBody no tiene % de grasa: la proteína se calcula sobre el peso total.' });
    if (m.prot && m.peso && m.prot / m.peso > 2.6) out.push({ t: 'info', m: `Proteína alta para su peso (${(m.prot / m.peso).toFixed(1).replace('.', ',')} g/kg).` });
    return out; }
  /* ---------- pauta ---------- */
  const COMIDAS = { 4: [['desayuno', 'Desayuno', 0.25], ['almuerzo', 'Almuerzo', 0.30], ['once', 'Once / Snack', 0.20], ['cena', 'Cena', 0.25]],
    5: [['desayuno', 'Desayuno', 0.22], ['colacion', 'Colación', 0.10], ['almuerzo', 'Almuerzo', 0.28], ['once', 'Once / Snack', 0.18], ['cena', 'Cena', 0.22]] };
  const ENS = 'Ensalada surtida (lechuga, tomate, pepino)';
  // cada plato: nombre (t), alimentos fijos [nombre, estado, g] + 3 que se ajustan (proteína, carbohidrato, grasa)
  // veg: solo se usa en pautas vegetarianas/veganas. Cada pauta toma 3 platos distintos al azar.
  const T = {
    desayuno: [
      { t: 'Porridge de avena con leche, plátano y canela', std: 1, ord: 2, fijo: [['Leche descremada', '', 200], ['Plátano', '', 60]], v: [['Proteína whey (polvo)'], ['Avena en hojuelas'], ['Mantequilla de maní']] },
      { t: 'Marraqueta con huevos revueltos y palta', prim: 1, ord: 1, fijo: [['Huevo entero', '', 100], ['Tomate', '', 60]], v: [['Clara de huevo'], ['Pan marraqueta'], ['Palta']] },
      { t: 'Panqueques de avena con plátano y frutillas', ord: 4, elab: 1, fijo: [['Plátano', '', 60], ['Frutillas', '', 80], ['Huevo entero', '', 50], ['Miel', '', 10]], v: [['Clara de huevo'], ['Avena en hojuelas'], ['Mantequilla de maní']] },
      { t: 'Huevos revueltos con espinaca y queso + tostada', fijo: [['Huevo entero', '', 100], ['Espinaca', '', 40]], v: [['Clara de huevo'], ['Pan de molde integral'], ['Queso gauda / mantecoso']] },
      { t: 'Pan con jamón, queso, tomate y palta', fijo: [['Tomate', '', 50], ['Palta', '', 40]], v: [['Jamón de pavo'], ['Pan marraqueta'], ['Queso gauda / mantecoso']] },
      { t: 'Yogur con avena, frutillas y nueces', fijo: [['Frutillas', '', 100]], v: [['Yogur griego natural 0%'], ['Avena en hojuelas'], ['Nueces']] },
      { t: 'Tostadas con palta y huevo', fijo: [['Huevo entero', '', 100]], v: [['Clara de huevo'], ['Pan de molde integral'], ['Palta']] },
      { t: 'Avena cocida con leche, manzana y canela', fijo: [['Manzana', '', 100], ['Leche descremada', '', 150]], v: [['Proteína whey (polvo)'], ['Avena en hojuelas'], ['Almendras']] },
      { t: 'Huevos a la copa con pan y jamón', fijo: [['Huevo entero', '', 100], ['Tomate', '', 50]], v: [['Jamón de pavo'], ['Pan de molde integral'], ['Queso gauda / mantecoso']] },
      { t: 'Pan con quesillo y tomate', fijo: [['Tomate', '', 80]], v: [['Quesillo'], ['Pan marraqueta'], ['Palta']] },
      { t: 'Omelette de espinaca con tostada y tomate', ord: 5, fijo: [['Huevo entero', '', 100], ['Espinaca', '', 40], ['Tomate', '', 60]], v: [['Clara de huevo'], ['Pan marraqueta'], ['Palta']] },
      { t: 'Batido de whey con leche, plátano y avena', std: 1, ord: 3, fijo: [['Leche descremada', '', 250], ['Plátano', '', 80]], v: [['Proteína whey (polvo)'], ['Avena en hojuelas'], ['Mantequilla de maní']] },
      { t: 'Batido de proteína vegetal, avena y plátano con chía', veg: 1, fijo: [['Plátano', '', 80]], v: [['Proteína vegetal (polvo)'], ['Avena en hojuelas'], ['Semillas de chía']] },
    ],
    colacion: [
      { t: 'Yogur con manzana y almendras', fijo: [], v: [['Yogur griego natural 0%'], ['Manzana'], ['Almendras']] },
      { t: 'Yogur con plátano y nueces', prim: 1, fijo: [], v: [['Yogur proteico'], ['Plátano'], ['Nueces']] },
      { t: 'Huevo duro con galletas de arroz y maní', fijo: [['Huevo entero', '', 50]], v: [['Clara de huevo'], ['Galletas de arroz'], ['Maní tostado']] },
      { t: 'Licuado de plátano y maní', fijo: [['Leche descremada', '', 200]], v: [['Proteína whey (polvo)'], ['Plátano'], ['Mantequilla de maní']] },
      { t: 'Galletas de arroz con jamón, tomate y palta', fijo: [['Tomate', '', 40]], v: [['Jamón de pavo'], ['Galletas de arroz'], ['Palta']] },
      { t: 'Quesillo con tomate y galletas de arroz', fijo: [['Tomate', '', 60]], v: [['Quesillo'], ['Galletas de arroz'], ['Aceitunas']] },
      { t: 'Sándwich chico de pavo', fijo: [['Lechuga', '', 20]], v: [['Jamón de pavo'], ['Pan de molde integral'], ['Palta']] },
      { t: 'Edamame con mandarina y almendras', veg: 1, fijo: [], v: [['Edamame', ''], ['Mandarina'], ['Almendras']] },
    ],
    almuerzo: [
      { t: 'Pollo a la plancha con arroz y ensalada', prim: 1, ord: 1, fijo: [[ENS, '', 200]], v: [['Pechuga de pollo', 'cocido'], ['Arroz blanco', 'cocido'], ['Aceite de oliva']] },
      { t: 'Carne molida con papas y ensalada', std: 1, ord: 2, fijo: [[ENS, '', 200]], v: [['Carne molida 5% grasa', 'cocido'], ['Papa', 'cocido'], ['Palta']] },
      { t: 'Salmón al horno con camote y verduras', fijo: [['Brócoli', 'cocido', 100], ['Zanahoria', 'cocido', 60]], v: [['Salmón', 'cocido'], ['Camote', 'cocido'], ['Aceite de oliva']] },
      { t: 'Charquicán magro de vacuno', elab: 1, fijo: [['Zapallo camote', 'cocido', 100], ['Porotos verdes', 'cocido', 60], ['Cebolla', '', 30]], v: [['Vacuno magro (posta, lomo)', 'cocido'], ['Papa', 'cocido'], ['Aceite de oliva']] },
      { t: 'Lentejas guisadas con pollo y verduras', std: 1, ord: 3, fijo: [['Zanahoria', 'cocido', 50], ['Pimentón', '', 40], ['Cebolla', '', 30]], v: [['Pechuga de pollo', 'cocido'], ['Lentejas', 'cocido'], ['Aceite de oliva']] },
      { t: 'Fideos integrales a la boloñesa', fijo: [['Tomate', '', 100], ['Champiñones', '', 60], ['Cebolla', '', 30]], v: [['Carne molida 5% grasa', 'cocido'], ['Fideos integrales', 'cocido'], ['Aceite de oliva']] },
      { t: 'Merluza a la plancha con quínoa y ensalada', fijo: [[ENS, '', 200]], v: [['Merluza / reineta', 'cocido'], ['Quínoa', 'cocido'], ['Palta']] },
      { t: 'Carne a la cacerola con puré', elab: 1, fijo: [['Zanahoria', 'cocido', 60], ['Cebolla', '', 30], [ENS, '', 100]], v: [['Vacuno magro (posta, lomo)', 'cocido'], ['Puré de papas (con leche)'], ['Aceite de oliva']] },
      { t: 'Salteado de vacuno al wok con arroz', elab: 1, fijo: [['Pimentón', '', 50], ['Cebolla', '', 40], ['Zanahoria', 'cocido', 40]], v: [['Vacuno magro (posta, lomo)', 'cocido'], ['Arroz blanco', 'cocido'], ['Aceite de oliva']] },
      { t: 'Arroz chaufa de pollo', elab: 1, fijo: [['Huevo entero', '', 50], ['Pimentón', '', 40], ['Cebolla', '', 30]], v: [['Pechuga de pollo', 'cocido'], ['Arroz blanco', 'cocido'], ['Aceite de oliva']] },
      { t: 'Tallarines con salsa de tomate y pollo', fijo: [['Tomate', '', 120], ['Cebolla', '', 30]], v: [['Pechuga de pollo', 'cocido'], ['Fideos / pasta', 'cocido'], ['Aceite de oliva']] },
      { t: 'Lomo saltado liviano', elab: 1, fijo: [['Tomate', '', 80], ['Cebolla', '', 50], ['Pimentón', '', 40]], v: [['Vacuno magro (posta, lomo)', 'cocido'], ['Papa', 'cocido'], ['Aceite de oliva']] },
      { t: 'Pollo asado con papas doradas y ensalada chilena', fijo: [['Tomate', '', 100], ['Cebolla', '', 20]], v: [['Trutro de pollo sin piel', 'cocido'], ['Papa', 'cocido'], ['Aceite de oliva']] },
      { t: 'Lomo de cerdo con arroz integral y ensalada de repollo', fijo: [['Repollo', '', 100], ['Zanahoria', 'crudo', 50]], v: [['Lomo de cerdo', 'cocido'], ['Arroz integral', 'cocido'], ['Aceite de oliva']] },
      { t: 'Cazuela de pollo', elab: 1, fijo: [['Zapallo camote', 'cocido', 80], ['Choclo', 'cocido', 50], ['Porotos verdes', 'cocido', 50], ['Zanahoria', 'cocido', 40]], v: [['Trutro de pollo sin piel', 'cocido'], ['Papa', 'cocido'], ['Aceite de oliva']] },
      { t: 'Porotos granados con zapallo y pollo a la plancha', elab: 1, fijo: [['Zapallo camote', 'cocido', 80], ['Choclo', 'cocido', 40], ['Cebolla', '', 30]], v: [['Pechuga de pollo', 'cocido'], ['Porotos', 'cocido'], ['Aceite de oliva']] },
      { t: 'Pollo arvejado con arroz', elab: 1, fijo: [['Arvejas', 'cocido', 60], ['Zanahoria', 'cocido', 50], ['Cebolla', '', 30]], v: [['Pechuga de pollo', 'cocido'], ['Arroz blanco', 'cocido'], ['Aceite de oliva']] },
      { t: 'Wrap de carne con verduras salteadas', ord: 4, fijo: [['Pimentón', '', 60], ['Cebolla', '', 30], ['Lechuga', '', 30]], v: [['Vacuno magro (posta, lomo)', 'cocido'], ['Tortilla de trigo (wrap)'], ['Palta']] },
      { t: 'Merluza con puré y ensalada chilena', ord: 5, fijo: [['Tomate', '', 100], ['Cebolla', '', 20]], v: [['Merluza / reineta', 'cocido'], ['Puré de papas (con leche)'], ['Aceite de oliva']] },
      { t: 'Porotos con zapallo y huevo', veg: 1, fijo: [['Zapallo camote', 'cocido', 80], [ENS, '', 150]], v: [['Huevo entero'], ['Porotos', 'cocido'], ['Aceite de oliva']] },
      { t: 'Tofu salteado con arroz integral y verduras', veg: 1, fijo: [['Brócoli', 'cocido', 100], ['Pimentón', '', 50]], v: [['Tofu'], ['Arroz integral', 'cocido'], ['Aceite de oliva']] },
      { t: 'Tempeh con quínoa y ensalada', veg: 1, fijo: [[ENS, '', 200]], v: [['Tempeh'], ['Quínoa', 'cocido'], ['Palta']] },
    ],
    once: [
      { t: 'Marraqueta con atún, tomate y palta', fijo: [['Tomate', '', 60]], v: [['Atún en agua (escurrido)'], ['Pan marraqueta'], ['Palta']] },
      { t: 'Pan con palta y huevo', fijo: [['Huevo entero', '', 50]], v: [['Clara de huevo'], ['Pan marraqueta'], ['Palta']] },
      { t: 'Barros Jarpa liviano (jamón y queso)', ord: 5, fijo: [['Tomate', '', 50]], v: [['Jamón de pavo'], ['Pan marraqueta'], ['Queso gauda / mantecoso']] },
      { t: 'Sándwich de pavo, lechuga y palta', fijo: [['Tomate', '', 50], ['Lechuga', '', 20]], v: [['Jamón de pavo'], ['Pan de molde integral'], ['Palta']] },
      { t: 'Wrap de pollo con lechuga, tomate y palta', fijo: [['Lechuga', '', 30], ['Tomate', '', 50]], v: [['Pechuga de pollo', 'cocido'], ['Tortilla de trigo (wrap)'], ['Palta']] },
      { t: 'Hallulla con quesillo y tomate', fijo: [['Tomate', '', 60]], v: [['Quesillo'], ['Pan hallulla'], ['Palta']] },
      { t: 'Marraqueta con jurel, palta y tomate', std: 1, ord: 2, fijo: [['Tomate', '', 60]], v: [['Jurel en lata'], ['Pan marraqueta'], ['Palta']] },
      { t: 'Sándwich de pollo, tomate y mayo light', fijo: [['Tomate', '', 50], ['Lechuga', '', 20]], v: [['Pechuga de pollo', 'cocido'], ['Pan marraqueta'], ['Mayonesa light']] },
      { t: 'Bowl de yogur griego con avena, frutas y nueces', prim: 1, ord: 1, fijo: [['Plátano', '', 50], ['Frutillas', '', 60]], v: [['Yogur griego natural 0%'], ['Avena en hojuelas'], ['Nueces']] },
      { t: 'Batido de whey con leche y plátano', std: 1, ord: 3, fijo: [['Leche descremada', '', 250], ['Plátano', '', 80]], v: [['Proteína whey (polvo)'], ['Avena en hojuelas'], ['Mantequilla de maní']] },
      { t: 'Omelette con tomate y tostada', fijo: [['Huevo entero', '', 100], ['Tomate', '', 60], ['Espinaca', '', 30]], v: [['Clara de huevo'], ['Pan marraqueta'], ['Palta']] },
      { t: 'Porridge de avena con leche y plátano', ord: 4, fijo: [['Leche descremada', '', 200], ['Plátano', '', 60]], v: [['Proteína whey (polvo)'], ['Avena en hojuelas'], ['Mantequilla de maní']] },
      { t: 'Pan pita con tofu, pepino y palta', veg: 1, fijo: [['Pepino', '', 60], ['Tomate', '', 50]], v: [['Tofu'], ['Pan pita integral'], ['Palta']] },
    ],
    cena: [
      { t: 'Ensalada de fideos con pollo, tomate y palta', fijo: [['Tomate', '', 80], ['Zapallo italiano', '', 60], ['Lechuga', '', 30]], v: [['Pechuga de pollo', 'cocido'], ['Fideos / pasta', 'cocido'], ['Palta']] },
      { t: 'Wrap de pollo con verduras salteadas', std: 1, ord: 2, fijo: [['Pimentón', '', 50], ['Cebolla', '', 30], ['Lechuga', '', 30]], v: [['Pechuga de pollo', 'cocido'], ['Tortilla de trigo (wrap)'], ['Palta']] },
      { t: 'Pollo al horno con papitas doradas y ensalada', prim: 1, ord: 1, fijo: [[ENS, '', 150]], v: [['Pechuga de pollo', 'cocido'], ['Papa', 'cocido'], ['Aceite de oliva']] },
      { t: 'Carne molida con arroz y ensalada', fijo: [[ENS, '', 200]], v: [['Carne molida 5% grasa', 'cocido'], ['Arroz blanco', 'cocido'], ['Aceite de oliva']] },
      { t: 'Huevos con ensalada, pan y palta', fijo: [[ENS, '', 150], ['Huevo entero', '', 100]], v: [['Clara de huevo'], ['Pan marraqueta'], ['Palta']] },
      { t: 'Salmón con quínoa y brócoli', fijo: [['Brócoli', 'cocido', 150]], v: [['Salmón', 'cocido'], ['Quínoa', 'cocido'], ['Aceite de oliva']] },
      { t: 'Panqueques de avena con plátano y frutillas', std: 1, ord: 3, fijo: [['Plátano', '', 60], ['Frutillas', '', 80], ['Huevo entero', '', 50], ['Miel', '', 10]], v: [['Clara de huevo'], ['Avena en hojuelas'], ['Mantequilla de maní']] },
      { t: 'Sándwich de pollo desmenuzado con tomate y palta', std: 1, ord: 5, sinPostre: 1, fijo: [['Tomate', '', 60], ['Lechuga', '', 20]], v: [['Pechuga de pollo', 'cocido'], ['Pan marraqueta'], ['Palta']] },
      { t: 'Omelette de verduras con pan', std: 1, ord: 4, sinPostre: 1, fijo: [['Huevo entero', '', 100], ['Espinaca', '', 40], ['Tomate', '', 60], ['Pimentón', '', 40]], v: [['Clara de huevo'], ['Pan marraqueta'], ['Palta']] },
      { t: 'Merluza al horno con camote y porotos verdes', fijo: [['Porotos verdes', 'cocido', 150]], v: [['Merluza / reineta', 'cocido'], ['Camote', 'cocido'], ['Aceite de oliva']] },
      { t: 'Pavo salteado con arroz integral y verduras', fijo: [['Zapallo italiano', '', 100], ['Zanahoria', 'cocido', 50]], v: [['Pechuga de pavo', 'cocido'], ['Arroz integral', 'cocido'], ['Aceite de oliva']] },
      { t: 'Pollo al jugo con fideos integrales y champiñones', fijo: [['Champiñones', '', 80], ['Espinaca', '', 40]], v: [['Pechuga de pollo', 'cocido'], ['Fideos integrales', 'cocido'], ['Aceite de oliva']] },
      { t: 'Ensalada chilena con pollo y papas', fijo: [['Tomate', '', 120], ['Cebolla', '', 30]], v: [['Pechuga de pollo', 'cocido'], ['Papa', 'cocido'], ['Aceite de oliva']] },
      { t: 'Budín de zapallo italiano con tostada', elab: 1, fijo: [['Zapallo italiano', '', 150], ['Cebolla', '', 30], ['Huevo entero', '', 50]], v: [['Clara de huevo'], ['Pan de molde integral'], ['Aceite de oliva']] },
      { t: 'Tomaticán de vacuno con arroz', elab: 1, fijo: [['Tomate', '', 120], ['Choclo', 'cocido', 40], ['Cebolla', '', 30]], v: [['Vacuno magro (posta, lomo)', 'cocido'], ['Arroz blanco', 'cocido'], ['Aceite de oliva']] },
      { t: 'Garbanzos salteados con tofu y verduras', veg: 1, fijo: [['Zapallo italiano', '', 100], ['Pimentón', '', 50]], v: [['Tofu'], ['Garbanzos', 'cocido'], ['Aceite de oliva']] },
      { t: 'Tempeh con camote y brócoli', veg: 1, fijo: [['Brócoli', 'cocido', 150]], v: [['Tempeh'], ['Camote', 'cocido'], ['Aceite de oliva']] },
    ],
  };
  // unidades (se redondea a unidades enteras o medias) y topes razonables
  const UNI = { 'Huevo entero': [50, 'huevo', 'huevos'], 'Clara de huevo': [33, 'clara', 'claras'], 'Pan marraqueta': [50, '½ marraqueta', ''], 'Pan de molde integral': [30, 'rebanada', 'rebanadas'], 'Pan hallulla': [45, '½ hallulla', ''], 'Pan de masa madre': [40, 'rebanada', 'rebanadas'], 'Pan amasado': [50, '½ pan amasado', ''], 'Pan de molde blanco': [27, 'rebanada', 'rebanadas'], 'Tortilla de trigo (wrap)': [20, '½ tortilla', ''], 'Galletas de arroz': [9, 'galleta', 'galletas'] };
  const PASO = n => UNI[n] ? UNI[n][0] : /Aceite|Mantequilla de maní|Almendras|Nueces|Maní|chía|Linaza|whey|Proteína vegetal|Queso|Jamón|Quesillo/.test(n) ? 5 : 10;
  const FRUTA = /Plátano|Manzana|Pera|Piña|Mandarina|Naranja|Kiwi|Durazno|Uvas|Mango|Melón|Sandía|Arándanos|Frutillas|Frambuesas/;
  const POSTRE = ['Naranja', 'Manzana', 'Pera', 'Mandarina', 'Kiwi', 'Durazno', 'Plátano'];
  ['almuerzo', 'cena'].forEach(k => (T[k] || []).forEach((t, i) => { if (!t.sinPostre && !t.fijo.some(([n]) => FRUTA.test(n))) t.fijo.push([POSTRE[i % POSTRE.length], '', 120]); }));
  const TOPE = n => /Aceite/.test(n) ? 25 : /Tofu/.test(n) ? 250 : /Tempeh|Seitán|Edamame/.test(n) ? 200 : /Lentejas|Porotos|Garbanzos/.test(n) ? 350 : /cottage/.test(n) ? 300 : FRUTA.test(n) ? 250 : /Pan de molde|Pan pita/.test(n) ? 150 : /whey|Proteína vegetal/.test(n) ? 50 : /Jamón de pavo/.test(n) ? 120 : /Quesillo/.test(n) ? 200 : /Tortilla de trigo/.test(n) ? 80 : /Galletas de arroz/.test(n) ? 54 : /Plátano|Manzana|Pera|Piña|Mandarina|Arándanos/.test(n) ? 250 : /Chía|chía/.test(n) ? 30 : /Mantequilla de maní|Almendras|Nueces|Maní/.test(n) ? 40 : /Palta/.test(n) ? 120 : /Clara/.test(n) ? 330 : /Huevo entero/.test(n) ? 200 : /Pan/.test(n) ? 200 : /Avena/.test(n) ? 120 : /Yogur/.test(n) ? 400 : 450;
  const mac = (f, g) => ({ kcal: f.kcal * g / 100, prot: f.prot * g / 100, carb: f.carb * g / 100, gras: f.gras * g / 100 });
  function suma(items) { return items.reduce((t, it) => { const f = food(it.n, it.e); if (!f) return t; const m = mac(f, it.g); return { kcal: t.kcal + m.kcal, prot: t.prot + m.prot, carb: t.carb + m.carb, gras: t.gras + m.gras }; }, { kcal: 0, prot: 0, carb: 0, gras: 0 }); }
  // mínimos cuadrados con pesos por kcal (prot y carb ×4, grasa ×9) sobre las variables libres, con límites
  function resolver(fs, obj, lo, esc) { lo = lo || [0, 0, 0]; esc = esc || 1;
    const W = [4, 4, 9]; const col = f => [f.prot / 100, f.carb / 100, f.gras / 100];
    const fijo = [null, null, null];
    for (let it = 0; it < 10; it++) {
      const libres = [0, 1, 2].filter(i => fijo[i] == null && fs[i].n !== '_'); [0, 1, 2].forEach(i => { if (fs[i].n === '_') fijo[i] = 0; });
      const rest = [0, 1, 2].map(k => obj[k] - [0, 1, 2].reduce((s, i) => s + (fijo[i] != null ? col(fs[i])[k] * fijo[i] : 0), 0));
      // normal equations: (AᵀWA) x = AᵀW b
      const A = [0, 1, 2].map(k => libres.map(i => col(fs[i])[k] * W[k])); const b = rest.map((v, k) => v * W[k]);
      const n = libres.length; const M = [...Array(n)].map((_, a) => [...Array(n)].map((_, c) => A.reduce((s, row) => s + row[a] * row[c], 0)));
      const y = [...Array(n)].map((_, a) => A.reduce((s, row, k) => s + row[a] * b[k], 0));
      const x = gauss(M, y); if (!x) { libres.forEach(i => { fijo[i] = 0; }); break; }
      // primero se fijan los que pasan su tope o no llegan a su mínimo; un negativo se saca de a uno (el peor), así no se pierden alimentos de más
      let mal = false; libres.forEach((i, j) => { const tp = Math.round(TOPE(fs[i].n) * esc), mn = Math.min(lo[i] || 0, tp); if (mn > 0 && x[j] < mn) { fijo[i] = mn; mal = true; } else if (x[j] > tp) { fijo[i] = tp; mal = true; } });
      if (!mal) { let peor = -1; libres.forEach((i, j) => { if (x[j] < 0 && (peor < 0 || x[j] < x[libres.indexOf(peor)])) peor = i; }); if (peor >= 0) { fijo[peor] = 0; mal = true; } }
      if (!mal) { libres.forEach((i, j) => { fijo[i] = x[j]; }); break; }
      if (libres.length === 0) break;
    }
    return fijo.map(v => v || 0);
  }
  function gauss(M, y) { const n = y.length; if (!n) return []; const a = M.map((row, i) => [...row, y[i]]);
    for (let c = 0; c < n; c++) { let p = c; for (let i = c + 1; i < n; i++) if (Math.abs(a[i][c]) > Math.abs(a[p][c])) p = i; if (Math.abs(a[p][c]) < 1e-9) return null; [a[c], a[p]] = [a[p], a[c]];
      for (let i = 0; i < n; i++) if (i !== c) { const k = a[i][c] / a[c][c]; for (let j = c; j <= n; j++) a[i][j] -= k * a[c][j]; } }
    return a.map((row, i) => row[n] / row[i]); }
  // reparte los gramos de los alimentos variables (con su rol p/c/g) para llegar a los macros de la comida
  function nombrado(n, t) { if (!t) return false; const tt = sinTilde(t);
    if (/^Pan|Tortilla de trigo|Galletas/.test(n) && /tostada|sandwich|marraqueta|hallulla|wrap|pan |pan$|galleta/.test(tt)) return true;
    return [corto(n), corto(n).split(' ')[0]].some(c => c.length > 2 && tt.includes(sinTilde(c))); }
  function ajustar(vs, fijos, meta, titulo) {
    const fm = suma(fijos); const fs = vs.map(v => food(v.n, v.e)).filter(Boolean); const roles = vs.filter(v => food(v.n, v.e)).map(v => v.r);
    while (fs.length < 3) { fs.push({ n: '_', e: '', prot: 0, carb: 0, gras: 0 }); roles.push(null); }
    const obj = [meta.prot - fm.prot, meta.carb - fm.carb, meta.gras - fm.gras];
    const redo = (x, i) => { const st = PASO(fs[i].n); let g = Math.round(x / st) * st; if (g === 0 && x >= st * 0.35) g = st; return g; };
    // la proteína que da nombre al plato nunca desaparece: aporta al menos ~30 % de la proteína de la comida
    // y ningún alimento que da nombre al plato queda en 0 g (tostadas sin pan, «con nueces» sin nueces): mínimo de una porción chica
    const esComp = fijos.some(x => x.r === 'f' && REAL[x.n]); // la proteína que completa (jamón, leche) no tiene mínimo
    const lo = fs.map((f, i) => f.n === '_' ? 0 : roles[i] === 'p' && f.prot > 4 && meta.prot > 0 && !esComp ? Math.round(meta.prot * 0.3 / (f.prot / 100))
      : !nombrado(f.n, titulo) ? 0 : roles[i] === 'c' && meta.carb > 0 ? (UNI[f.n] ? UNI[f.n][0] * (/Galletas|Tortilla/.test(f.n) ? 2 : 1) : FRUTA.test(f.n) ? 50 : 20) : roles[i] === 'g' && meta.gras > 0 ? (PASO(f.n) === 5 ? 5 : f.n === 'Palta' ? 30 : 10) : 0);
    const esc = Math.max(1, (meta.kcal || 0) / 550); // personas que comen mucho: porciones máximas más grandes
    let x = resolver(fs, obj, lo, esc);
    // 1º se redondean los alimentos por unidad (claras, pan) y se reajustan los demás para compensar
    const uni = fs.map((f, i) => !!UNI[f.n] && x[i] > 0);
    if (uni.some(Boolean)) { const fijo = fs.map((f, i) => uni[i] ? redo(x[i], i) : f.n === '_' ? 0 : null);
      const rest = [0, 1, 2].map(k => obj[k] - fs.reduce((sm, f, i) => sm + (fijo[i] ? [f.prot, f.carb, f.gras][k] / 100 * fijo[i] : 0), 0));
      const libres = fs.map((f, i) => fijo[i] == null ? i : -1).filter(i => i >= 0);
      if (libres.length) { const sub = resolver([...libres.map(i => fs[i]), ...Array(3 - libres.length).fill(null)].map(f => f || { n: '_', prot: 0, carb: 0, gras: 0 }), rest, [...libres.map(i => lo[i]), 0, 0, 0].slice(0, 3), esc); libres.forEach((i, j) => { fijo[i] = sub[j]; }); }
      x = fijo; }
    const vars = fs.map((f, i) => f.n === '_' ? null : { n: f.n, e: f.e, g: redo(x[i], i), r: roles[i] }).filter(it => it && it.g > 0);
    // porción real: nadie se come 7 claras o 230 g de quesillo de una; el resto de la proteína la pone otro alimento que calce
    const pv = vars.find(v => v.r === 'p'), cap = pv && REAL[pv.n];
    if (cap && pv.g > cap * 1.1) { const fijo = Object.assign({}, pv, { g: cap, r: 'f' });
      const dulce = /panqueque|avena|porridge|plátano|miel|yogur|licuado|frutilla|batido/i.test(titulo || '');
      const comp = (dulce ? ['Proteína whey (polvo)', 'Leche descremada'] : COMP[pv.n] || []).find(n => !vs.some(v => v.n === n) && !fijos.some(v => v.n === n));
      if (comp) return ajustar(vs.map(v => v.r === 'p' ? { n: comp, e: '', r: 'p' } : v), [fijo, ...fijos], meta, titulo);
      // ya no queda con qué completar: se deja la porción real y el resto lo ajustan pan y grasa
      return [...ajustar(vs.filter(v => v.r !== 'p'), [fijo, ...fijos], meta, titulo)]; }
    // medio vaso de leche no es un vaso de leche: si queda muy poca, se saca
    if (pv && pv.n === 'Leche descremada' && pv.g < 100 && fijos.some(x => x.r === 'f' && REAL[x.n])) return ajustar(vs.filter(v => v.r !== 'p'), fijos, meta, titulo);
    return afinar([...vars, ...fijos], meta);
  }
  // afinado final: mueve de a un paso (½ marraqueta, 5 g de aceite…) lo que acerque las calorías a la meta sin desarmar la proteína
  const MINV = { 'Queso gauda / mantecoso': 15 };
  function afinar(items, meta) { if (!meta || !meta.kcal) return items; const sc = it => { const t = suma(it); return Math.abs(t.kcal - meta.kcal) + 4 * Math.max(0, Math.abs(t.prot - meta.prot) - Math.max(3, meta.prot * 0.05)); };
    // porciones mínimas que se ven como tal (5 g de queso no es una lámina): se suben y el resto se reacomoda
    let cur = items.map(x => MINV[x.n] && x.g < MINV[x.n] ? Object.assign({}, x, { g: MINV[x.n] }) : Object.assign({}, x)), best = sc(cur); const piso = cur.map(x => MINV[x.n] ? MINV[x.n] : x.n === 'Palta' && x.g >= 30 ? 30 : x.n === 'Jamón de pavo' ? 20 : /Tortilla/.test(x.n) && x.g >= 40 ? 40 : PASO(x.n));
    // leche y fruta también se pueden mover un poco (±40 %, de a 10 g) para cerrar los últimos kcal
    const fino = cur.map(x => !x.fx && ('f' === x.r || 'fr' === x.r) && /Leche|Plátano|Frutillas|Manzana|Pera|Naranja|Kiwi|Mandarina|Durazno|Arándanos/.test(x.n) ? [Math.round(x.g * 0.6), Math.round(x.g * 1.4)] : null); // la palta que da nombre no baja de ¼
    const pasada = f => { best = f(cur); for (let it = 0; it < 30; it++) { let mej = null;
      cur.forEach((x, i) => { if (!'pcg'.includes(x.r) && !fino[i]) return; const st = fino[i] ? 10 : PASO(x.n); [-st, st].forEach(d => { const g = x.g + d; if (fino[i] ? (g < fino[i][0] || g > fino[i][1]) : (g < piso[i] || (g > TOPE(x.n) && d > 0))) return; if (REAL[x.n] && g > REAL[x.n] && d > 0) return; const c2 = cur.map((y, j) => j === i ? Object.assign({}, y, { g }) : y); const v = f(c2); if (v < best - 0.5 && (!mej || v < mej.v)) mej = { v, c2 }; }); });
      if (!mej) break; cur = mej.c2; best = mej.v; } };
    pasada(sc);
    // si cuidando la proteína no se llega a ±10 kcal, manda la caloría (la proteína queda un poco más baja)
    if (Math.abs(suma(cur).kcal - meta.kcal) > 10) pasada(it => Math.abs(suma(it).kcal - meta.kcal));
    return cur; }
  // máximo por comida que se ve como una porción normal, y con qué se completa la proteína si hace falta más
  const REAL = { 'Clara de huevo': 99, 'Quesillo': 100, 'Jamón de pavo': 60, 'Queso gauda / mantecoso': 60, 'Leche descremada': 250 };
  const COMP = { 'Clara de huevo': ['Leche descremada', 'Jamón de pavo'], 'Quesillo': ['Leche descremada', 'Jamón de pavo'], 'Jamón de pavo': ['Leche descremada'], 'Queso gauda / mantecoso': ['Jamón de pavo', 'Leche descremada'], 'Leche descremada': ['Jamón de pavo'] };
  function opcion(tpl, meta) {
    const esc = Math.min(1, meta.kcal / 550); // en comidas chicas los fijos (huevos, fruta) se achican
    const fijos = tpl.fijo.map(([n, e, g]) => { const st = PASO(n); return { n, e: e || '', g: Math.max(st, Math.round(g * esc / st) * st), r: rolFijo(n, e) }; });
    const items = ajustar(tpl.v.map(([n, e], i) => ({ n, e: e || '', r: 'pcg'[i] })), fijos, meta, tpl.t);
    return { t: conComp(tpl.t, items), items };
  }
  // si se completó la proteína con jamón o quesillo, el nombre lo dice («Pan con quesillo, jamón y tomate»)
  function conComp(t, items) { const W = [], lt = t.toLowerCase(); const comp = new Set(Object.values(COMP).flat());
    const capado = items.some(x => x.r === 'f' && REAL[x.n]);
    if (capado) items.forEach(x => { if (!comp.has(x.n) || x.n === 'Leche descremada' || !(x.g > 0)) return; const w = x.n === 'Jamón de pavo' ? 'jamón' : x.n === 'Clara de huevo' ? 'claras' : x.n.toLowerCase(); if (!lt.includes(w) && !(w === 'jamón' && lt.includes('pavo')) && !(w === 'claras' && lt.includes('huevo'))) W.push(w); });
    if (items.some(x => x.n === 'Palta' && x.g >= 30) && !lt.includes('palta')) W.push('palta');
    const leche = capado && items.some(x => x.n === 'Leche descremada' && x.g >= 100) && !lt.includes('leche') ? ' + vaso de leche' : '';
    if (!W.length) return t + leche;
    const i = t.lastIndexOf(' y '); if (i > 0) t = t.slice(0, i) + ', ' + t.slice(i + 3);
    return t + (W.length > 1 ? ', ' + W.slice(0, -1).join(', ') : '') + ' y ' + W[W.length - 1] + leche; }
  /* ---------- variar: cambiar un alimento por otro del mismo tipo manteniendo los macros ---------- */
  const CAT = {
    p: [['Pechuga de pollo', 'cocido'], ['Pechuga de pavo', 'cocido'], ['Trutro de pollo sin piel', 'cocido'], ['Carne molida 5% grasa', 'cocido'], ['Vacuno magro (posta, lomo)', 'cocido'], ['Lomo de cerdo', 'cocido'], ['Merluza / reineta', 'cocido'], ['Salmón', 'cocido'], ['Atún en agua (escurrido)'], ['Jurel en lata'], ['Clara de huevo'], ['Huevo entero'], ['Yogur griego natural 0%'], ['Yogur proteico'], ['Quesillo'], ['Jamón de pavo'], ['Proteína whey (polvo)'], ['Tofu'], ['Tempeh'], ['Seitán'], ['Proteína de soya texturizada', 'crudo'], ['Edamame', 'cocido'], ['Proteína vegetal (polvo)']],
    c: [['Arroz blanco', 'cocido'], ['Arroz integral', 'cocido'], ['Fideos / pasta', 'cocido'], ['Fideos integrales', 'cocido'], ['Quínoa', 'cocido'], ['Papa', 'cocido'], ['Camote', 'cocido'], ['Choclo', 'cocido'], ['Lentejas', 'cocido'], ['Porotos', 'cocido'], ['Garbanzos', 'cocido'], ['Cuscús', 'cocido'], ['Mote de trigo', 'cocido'], ['Puré de papas (con leche)'], ['Granola'], ['Pan marraqueta'], ['Pan hallulla'], ['Pan de masa madre'], ['Pan amasado'], ['Pan de molde integral'], ['Pan de molde blanco'], ['Pan pita integral'], ['Tortilla de trigo (wrap)'], ['Galletas de arroz'], ['Avena en hojuelas'], ['Plátano'], ['Manzana'], ['Pera'], ['Naranja'], ['Mandarina'], ['Kiwi'], ['Uvas'], ['Mango'], ['Piña'], ['Frutillas'], ['Arándanos'], ['Dátiles']],
    g: [['Aceite de oliva'], ['Palta'], ['Almendras'], ['Nueces'], ['Maní tostado'], ['Mantequilla de maní'], ['Semillas de chía'], ['Linaza molida'], ['Aceitunas'], ['Queso gauda / mantecoso']],
    v: [[ENS], ['Lechuga'], ['Tomate'], ['Pepino'], ['Zanahoria', 'crudo'], ['Brócoli', 'cocido'], ['Coliflor', 'cocido'], ['Zapallo italiano'], ['Espinaca'], ['Porotos verdes', 'cocido'], ['Betarraga', 'cocido'], ['Repollo'], ['Champiñones'], ['Pimentón'], ['Cebolla'], ['Zapallo camote', 'cocido']],
    fr: [['Frutillas'], ['Arándanos'], ['Frambuesas'], ['Plátano'], ['Manzana'], ['Pera'], ['Naranja'], ['Mandarina'], ['Kiwi'], ['Durazno'], ['Uvas'], ['Piña'], ['Mango'], ['Melón'], ['Sandía']],
  };
  const CAT_L = { p: 'Proteína', c: 'Carbohidrato', g: 'Grasa', v: 'Verdura', fr: 'Fruta' };
  const en = (k, n, e) => CAT[k].some(([a, b]) => a === n && (b || '') === (e || ''));
  function rolFijo(n, e) { return en('v', n, e) ? 'v' : en('fr', n, e) ? 'fr' : 'f'; }
  // rol de un alimento ya puesto (las pautas antiguas no lo traen guardado)
  function rol(it) { if (it.r && CAT[it.r]) return it.r; if (en('v', it.n, it.e) || CAT.v.some(([a]) => a === it.n)) return 'v'; if (/^(Huevo entero|Clara de huevo)$/.test(it.n)) return 'p'; const f = food(it.n, it.e); if (!f) return 'f';
    const k = [f.prot * 4, f.carb * 4, f.gras * 9]; const i = k.indexOf(Math.max(...k)); return 'pcg'[i]; }
  // grupos propios: la leche se cambia por otra leche y la miel por otro endulzante, nunca por pan
  const GRUPOS = [['Leche descremada', 'Leche semidescremada', 'Leche entera', 'Bebida de almendras sin azúcar'], ['Miel', 'Mermelada', 'Manjar']];
  const FRUTAS_POSTRE = ['Plátano', 'Manzana', 'Pera', 'Naranja', 'Mandarina', 'Kiwi', 'Durazno', 'Frutillas', 'Uvas', 'Piña', 'Mango', 'Melón', 'Sandía', 'Arándanos'];
  function alternativas(it) { const gr = GRUPOS.find(g => g.includes(it.n)) || (it.r === 'fr' && FRUTAS_POSTRE.includes(it.n) ? FRUTAS_POSTRE : null); if (gr) return gr.filter(n => n !== it.n && food(n, '')).map(n => ({ n, e: '', r: it.r || 'f' }));
    const r = it.r && CAT[it.r] ? it.r : rol(it); if (!CAT[r]) return []; return CAT[r].filter(([n, e]) => !(n === it.n && (e || '') === (it.e || ''))).map(([n, e]) => ({ n, e: e || '', r })); }
  // cambia el alimento ii de la opción por (n, e) y reajusta los gramos para mantener los macros de la comida
  const rolDe = x => (x.r && (CAT[x.r] || x.r === 'f')) ? x.r : rol(x);
  // separa variables (una por rol p/c/g) y fijos, y reajusta
  function reajustar(items, meta, titulo) { const vs = [], fijos = [], vistos = new Set();
    items.forEach(x => { const r = rolDe(x); if ('pcg'.includes(r) && r.length === 1 && !vistos.has(r)) { vistos.add(r); vs.push(Object.assign({}, x, { r })); } else fijos.push(Object.assign({}, x, { r })); });
    return { items: ajustar(vs, fijos.filter(x => x.g > 0), meta, titulo) }; }
  // cambia el alimento ii de la opción por (n, e) y reajusta los gramos para mantener los macros de la comida
  function cambiar(op, ii, n, e, meta, ck) {
    const it = op.items[ii]; const r = rolDe(it); const nuevo = { n, e: e || '', r };
    if (r === 'v' || r === 'fr' || r === 'f') { // fijos: verdura con los mismos gramos; fruta con las mismas kcal
      const fo = food(it.n, it.e), fnw = food(n, e); const st = PASO(n);
      nuevo.g = r !== 'v' && fo && fnw && fnw.kcal ? Math.max(st, Math.round(it.g * fo.kcal / fnw.kcal / st) * st) : it.g;
      if (GRUPOS[0].includes(n)) nuevo.g = Math.min(nuevo.g, Math.round(it.g * 1.2 / 10) * 10); } // un vaso sigue siendo un vaso: la bebida de almendras no pasa a 3 vasos
    const tN = retitular(op.t, it.n, n) || op.t; let items = reajustar(op.items.map((x, i) => i === ii ? nuevo : x), meta, tN).items;
    // si falta un rol variable (ej. el carbohidrato era la fruta), el fijo que más aporta ese macro pasa a ajustarse
    if (meta && !cuadra(items, meta)) { const roles = new Set(items.map(rolDe));
      const prom = items.map(x => { const r = rolDe(x); if (r === 'v' || 'pcg'.includes(r)) return x; const nr = rol(Object.assign({}, x, { r: undefined }));
        if ('pcg'.includes(nr) && !roles.has(nr)) { roles.add(nr); return Object.assign({}, x, { r: nr }); } return x; });
      const alt = reajustar(prom, meta, tN).items; if (err(alt, meta) < err(items, meta)) items = alt; }
    // si el alimento que salió traía la grasa (ej. salmón) y la opción no tiene otra fuente, se agrega una para no perder kcal
    if (meta && !items.some(x => rolDe(x) === 'g') && meta.gras - suma(items).gras > 4) {
      const gk = /desayuno|once|colacion/.test(ck || '') ? 'Almendras' : 'Aceite de oliva';
      if (food(gk)) { const alt = reajustar([...items, { n: gk, e: '', r: 'g', g: 10 }], meta, tN).items; if (err(alt, meta) < err(items, meta)) items = alt; } }
    const t0 = op.t, viejo = it.n; op.items = items; const nt = retitular(t0, viejo, n); if (nt) op.t = nt; else if (!t0) delete op.t; return op; }
  /* ---------- sabor: que los cambios respeten el tipo de plato ---------- */
  // dulce (bowl, batido, avena) / salado (huevos, sándwich, tostadas saladas) / neutro (sirve en ambos)
  const S_DUL = /Yogur|whey|Proteína vegetal|Avena|Granola|Leche|Frutillas|Arándanos|Frambuesas|Plátano|Manzana|Pera|Naranja|Mandarina|Kiwi|Durazno|Uvas|Piña|Mango|Melón|Sandía|Dátiles|Mantequilla de maní|chía|Linaza/;
  const S_SAL = /Atún|Jurel|Jamón|Mayonesa|Puré|Pechuga|Trutro|Carne|Vacuno|cerdo|Salmón|Merluza|Quesillo|Queso gauda|Tomate|Palta|Aceite|Aceitunas|Espinaca|Champiñones|Lechuga|Pepino|Cebolla|Pimentón|Tofu|Tempeh|Seitán|soya|Ensalada|Brócoli|Zapallo|Repollo|Zanahoria|Porotos|Lentejas|Garbanzos|Arroz|Fideos|Quínoa|Papa|Camote|Cuscús|Mote|Choclo/;
  const saborDe = n => S_DUL.test(n) ? 'd' : S_SAL.test(n) ? 's' : 'n';
  function saborOp(items, sin) { let d = 0, sl = 0; items.forEach((x, i) => { if (i === sin) return; const k = saborDe(x.n); if (k === 'd') d++; else if (k === 's') sl++; }); return d && !sl ? 'd' : sl && !d ? 's' : d || sl ? 'm' : 'n'; }
  // ¿el alimento nuevo calza con el sabor del plato? (sin contar el que se saca)
  function calzaSabor(items, ii, n) { const fam = saborOp(items, ii), k = saborDe(n), sale = saborDe(items[ii].n);
    if (/Clara|Huevo/.test(n)) return fam !== 'd' && fam !== 'm';
    if (k === 'n') return true; if (fam === 'n') return true; if (fam === 'm') return k === sale; return k === fam; }
  // reglas por tipo de plato: el reemplazo debe ser del mismo «formato» (pan por pan, avena/fruta por avena/fruta, carnes en guisos…)
  const gC = n => /^Pan|Galletas|Tortilla/.test(n) ? 'pan' : (/Avena|Granola|Dátiles/.test(n) || FRUTA.test(n)) ? 'dul' : /Lentejas|Porotos|Garbanzos/.test(n) ? 'leg' : 'alm';
  const gG = n => /Palta|Aceite|Aceitunas|Queso|Mayonesa/.test(n) ? 's' : 'd';
  function compat(op, ii, n, ck) { const it = op.items[ii]; if (!it) return true; const r = rolDe(it), t = op.t || '', fuerte = /almuerzo|cena/.test(ck || '');
    const huevo = x => /Clara|Huevo/.test(x);
    if (GRUPOS.some(g => g.includes(it.n) && g.includes(n))) return true; // leche por leche, miel por mermelada
    if (r === 'fr' && FRUTA.test(n)) return true; // fruta por fruta siempre calza (el postre va aparte del plato)
    if (huevo(it.n) && /tortilla de claras|omelette|huevo|revuelto|panqueque|budín/i.test(t)) return huevo(n); // platos de huevo siguen siendo de huevo
    if (/Avena/.test(it.n) && /panqueque|avena|porridge|licuado/i.test(t)) return false; // sin avena ya no es el plato
    if (!calzaSabor(op.items, ii, n)) return false;
    if (r === 'p') {
      if (huevo(n) && !huevo(it.n) && (fuerte || saborOp(op.items, ii) !== 's')) return false; // huevo solo en platos salados de desayuno/once o reemplazando huevo
      if (fuerte) { if (/Atún|Jurel/.test(n) && !/Atún|Jurel/.test(it.n) && !/ensalada/i.test(t)) return false; // conservas solo donde ya había conserva o en ensaladas
        if (/boloñesa|charquicán|cazuela|pastel de choclo|tomaticán|arvejado|chaufa|tallarines|lomo saltado|asado|cacerola|wok|anticuchos|fajita|guisad|salteado|lentejas|porotos|garbanzos/i.test(t) && !/pollo|pavo|Carne|Vacuno|cerdo|soya|Seitán|Tempeh|Tofu/.test(n)) return false; } }
    if (r === 'c') { const a = gC(it.n), b = gC(n); if (!fuerte) return a === b;
      if (/boloñesa|tallarines/i.test(t)) return /Fideos/.test(n); if (/chaufa/i.test(t)) return /Arroz/.test(n); if (/lomo saltado|papas doradas|anticuchos/i.test(t)) return /Papa|Camote/.test(n); if (/puré/i.test(t)) return /Puré|Papa|Camote/.test(n); if (/wok|chaufa/i.test(t)) return /Arroz|Fideos|Quínoa/.test(n); if (/ensalada de fideos/i.test(t)) return /Fideos|Quínoa|Cuscús/.test(n); if (/charquicán|cazuela/i.test(t)) return /Papa|Camote|Choclo/.test(n); if (/pastel de choclo/i.test(t)) return /Choclo/.test(n); if (/porotos granados/i.test(t)) return /Porotos/.test(n); if (/puré/i.test(t)) return /Puré|Papa|Camote/.test(n);
      if (a === 'leg' || a === 'pan') return b === a; return b === 'alm' || b === 'leg'; }
    if (r === 'g') return gG(n) === gG(it.n) && !(/Queso/.test(n) && op.items.some(x => /Quesillo|cottage|Queso/.test(x.n)));
    return true; }
  // nombre corto para el título del plato
  const CORTO = { 'Pechuga de pollo': 'pollo', 'Trutro de pollo sin piel': 'trutro de pollo', 'Pechuga de pavo': 'pavo', 'Carne molida 5% grasa': 'carne molida', 'Vacuno magro (posta, lomo)': 'vacuno', 'Lomo de cerdo': 'cerdo', 'Merluza / reineta': 'merluza', 'Atún en agua (escurrido)': 'atún', 'Jurel en lata': 'jurel', 'Clara de huevo': 'claras', 'Huevo entero': 'huevo', 'Yogur griego natural 0%': 'yogur griego', 'Queso cottage': 'cottage', 'Jamón de pavo': 'pavo', 'Proteína whey (polvo)': 'proteína', 'Proteína vegetal (polvo)': 'proteína vegetal', 'Proteína de soya texturizada': 'soya', 'Arroz blanco': 'arroz', 'Fideos / pasta': 'fideos', 'Avena en hojuelas': 'avena', 'Pan marraqueta': 'marraqueta', 'Pan hallulla': 'hallulla', 'Pan de masa madre': 'pan de masa madre', 'Pan amasado': 'pan amasado', 'Pan de molde blanco': 'pan de molde', 'Pan de molde integral': 'pan integral', 'Pan pita integral': 'pan pita', 'Tortilla de trigo (wrap)': 'wrap', 'Galletas de arroz': 'galletas de arroz', 'Mote de trigo': 'mote', 'Aceite de oliva': 'aceite de oliva', 'Maní tostado': 'maní', 'Mantequilla de maní': 'maní', 'Semillas de chía': 'chía', 'Linaza molida': 'linaza', 'Queso gauda / mantecoso': 'queso', 'Miel': 'miel', 'Yogur proteico': 'yogur', 'Yogur griego natural 0%': 'yogur', 'Puré de papas (con leche)': 'puré', 'Mayonesa light': 'mayo light', 'Leche descremada': 'leche' };
  const corto = n => (CORTO[n] || n.replace(/\s*\(.*\)/, '')).toLowerCase();
  const sinTilde = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  // cambia el alimento en el título si aparece (Salmón al horno con camote → Pollo al horno con camote)
  function retitular(t, viejo, nuevo) { if (!t) return t; const cands = [viejo.toLowerCase().replace(/\s*\(.*\)/, ''), corto(viejo), corto(viejo).split(' ')[0]].filter(x => x && x.length > 2);
    for (const c of cands) { const st = sinTilde(t), i = st.indexOf(sinTilde(c)); if (i >= 0) { let nw = corto(nuevo); if (i === 0) nw = nw[0].toUpperCase() + nw.slice(1); const pl = (st.slice(i + c.length).match(/^(es|s)(?![a-z])/) || [''])[0]; let r = t.slice(0, i) + nw + t.slice(i + c.length + pl.length);
        // la preparación tiene que calzar con el alimento nuevo: el atún en lata no va «a la plancha»
        if (/Atún|Jurel|Clara|Huevo|Jamón|Quesillo|Queso|Yogur|Tofu/.test(nuevo)) r = r.replace(/\s+(a la plancha|al horno|asad[oa]s?|al jugo|grillad[oa]s?|a la parrilla)(?=\s|,|$)/i, '');
        return r; } }
    return null; }
  // ¿la opción da los mismos macros de la comida? (kcal ±8 %, proteína ±15 %)
  function err(items, meta) { const t = suma(items); return Math.abs(t.kcal - meta.kcal) / Math.max(1, meta.kcal) + Math.abs(t.prot - meta.prot) / Math.max(10, meta.prot); }
  function cuadra(items, meta) { const t = suma(items); return Math.abs(t.kcal - meta.kcal) <= Math.max(25, meta.kcal * 0.08) && Math.abs(t.prot - meta.prot) <= Math.max(5, meta.prot * 0.15); }
  // alternativas que calzan con la comida (no whey en el almuerzo ni carne molida en el desayuno)
  // y, si se pasa la opción y la meta, solo las que logran los mismos macros al cambiarlas
  function alternativasPara(it, ck, op, meta) { const ls = alternativas(it); const r = it.r && CAT[it.r] ? it.r : rol(it); const ok = /desayuno|once|colacion/.test(ck || '') ? DES_OK : COM_OK;
    let f = ok[r] ? ls.filter(x => ok[r].test(x.n)) : ls; if (!f.length) f = ls;
    if (op) { const ii = op.items.indexOf(it); if (ii >= 0) f = f.filter(x => compat(op, ii, x.n, ck)); }
    if (op && meta) { const ii = op.items.indexOf(it); if (ii >= 0) f = f.filter(x => { const c = JSON.parse(JSON.stringify(op)); cambiar(c, ii, x.n, x.e, meta, ck); return cuadra(c.items, meta); }); }
    return f; }
  // metas nuevas sobre una pauta ya armada: mismos platos y alimentos, gramos reajustados
  function reescalar(pauta, metas) { const cs = COMIDAS[pauta.comidas.length === 5 ? 5 : 4];
    pauta.comidas.forEach((c, i) => { const p = c.p || (cs[i] || [])[2]; if (!p) return; c.p = p;
      c.meta = { kcal: r(metas.kcal * p), prot: r(metas.prot * p), carb: r(metas.carb * p), gras: r(metas.gras * p) };
      c.ops = c.ops.map(op => { const o = reajustar(op.items.map(x => Object.assign({}, x)), c.meta); return op.t ? { t: op.t, items: o.items } : { items: o.items }; }); });
    return pauta; }
  function quitar(op, ii, meta) { const o = reajustar(op.items.filter((_, i) => i !== ii), meta); op.items = o.items; delete op.t; return op; }
  const DES_P = /Clara|Huevo|Yogur|cottage|Atún|whey/, DES_C = /Pan|Avena|Galletas|Tortilla|Plátano/;
  const COM_P = /Pechuga|Trutro|Carne molida|Vacuno|Lomo de cerdo|Merluza|Salmón|Atún|Jurel|Huevo|Clara/, COM_C = /Arroz|Fideos|Quínoa|Papa|Puré|Camote|Choclo|Lentejas|Porotos|Garbanzos|Cuscús|Mote/;
  // variar toda la opción: proteína y carbohidrato al azar (y a veces la grasa), con alimentos que calcen con esa comida
  // elige platos: sin alimentos excluidos primero, al azar y con proteínas distintas
  const esVeg = ex => (ex || []).includes('pollo') && (ex || []).includes('carne');
  // cuánto «sobra» de lo que no come: lo que se puede quitar (verdura) o reemplazar dentro del plato casi no resta
  const malos = (t, ex, k) => { const items = [...t.v.map(([n, e], i) => ({ n, e: e || '', r: 'pcg'[i] })), ...t.fijo.map(([n, e]) => ({ n, e: e || '', r: rolFijo(n, e) }))]; const op = { t: t.t, items };
    return items.reduce((s, it, i) => { if (!excluido(it.n, ex)) return s; if (it.r === 'v' || it.r === 'fr' || it.r === 'f') return s + 0.2;
      const ok = alternativas(it).some(x => !excluido(x.n, ex) && compat(op, i, x.n, k)); return s + (ok ? 0.1 : 1); }, 0); };
  // base del plato (para que las recetas de una comida no sean «lo mismo con otra proteína»)
  const famBase = n => /Arroz/.test(n) ? 'arroz' : /Papa|Puré|Camote/.test(n) ? 'papa' : /Fideos/.test(n) ? 'pasta' : /Lentejas|Porotos|Garbanzos/.test(n) ? 'legumbre' : /Quínoa|Cuscús|Mote/.test(n) ? 'grano' : /Choclo/.test(n) ? 'choclo' : /^Pan|Tortilla de trigo|Galletas/.test(n) ? 'pan' : /Avena|Granola/.test(n) ? 'avena' : /Yogur/.test(n) ? 'yogur' : n;
  const famProt = n => (n.match(/pollo|pavo|Carne|Vacuno|cerdo|Salmón|Merluza|Atún|Jurel|Huevo|Clara|Yogur|Quesillo|whey|Tofu|Tempeh|Edamame|vegetal|Jamón/) || [n])[0].replace(/Clara/, 'Huevo').replace(/Carne/, 'Vacuno').replace(/Salmón|Merluza|Atún|Jurel/, 'pez');
  // un plato ya está usado aunque su nombre haya crecido («…, palta y jamón»): todas sus palabras aparecen en el nombre usado
  const PAL = x => String(x || '').toLowerCase().split(/[^a-záéíóúñü]+/).filter(w => w.length > 2 && w !== 'con');
  const usado = (t, no) => (no || []).some(u => { if (u === t) return true; const su = new Set(PAL(u)); const w = PAL(t); return w.length > 0 && w.every(x => su.has(x)); });
  function elegir(k, ex, cant, no) { const veg = esVeg(ex); no = no || [];
    const ls = (T[k] || []).filter(t => (!t.veg || veg) && !usado(t.t, no)).map(t => ({ t, s: malos(t, ex, k) - (veg && t.veg ? 0.5 : 0) - (t.std ? 0.5 : 0) - (t.prim ? 3 : 0) + (t.elab ? 1.5 : 0) + Math.random() * 0.4 })).sort((a, b) => a.s - b.s).map(x => x.t);
    const fam = n => (n.match(/pollo|pavo|Carne|Vacuno|cerdo|Salmón|Merluza|Atún|Jurel|Huevo|Clara|Yogur|cottage|Quesillo|whey|Tofu|Tempeh|Edamame|vegetal/) || [n])[0].replace(/Clara/, 'Huevo').replace(/Carne/, 'Vacuno').replace(/Salmón|Merluza|Atún|Jurel/, 'pez');
    const out = [], prot = new Set(), base = new Set();
    // la receta 1 (la más clásica) y las estándar (el wrap de la cena) van siempre arriba, si la persona las puede comer
    ls.forEach(t => { if (out.length < cant && (t.prim || t.std) && malos(t, ex, k) < 1) { out.push(t); prot.add(fam(t.v[0][0])); base.add(famBase(t.v[1][0])); } });
    ls.forEach(t => { const f = fam(t.v[0][0]), b = famBase(t.v[1][0]); if (out.includes(t)) return; if (out.length < cant && !prot.has(f) && !base.has(b)) { out.push(t); prot.add(f); base.add(b); } });
    ls.forEach(t => { const f = fam(t.v[0][0]); if (out.length < cant && !out.includes(t) && !prot.has(f)) { out.push(t); prot.add(f); } });
    ls.forEach(t => { if (out.length < cant && !out.includes(t)) out.push(t); });
    // orden fijo pedido por el profe (desayuno: 1 pan con huevo y palta, 2 porridge, 3 batido de whey; 4 panqueques, 5 pan con jamón y queso); el resto, como salió
    return out.map((t, i) => ({ t, i })).sort((a, b) => ((a.t.ord || (a.t.prim ? 1 : 9)) - (b.t.ord || (b.t.prim ? 1 : 9))) || a.i - b.i).map(x => x.t); }
  // más platos ya armados para una comida (distintos a los de la pauta), cada uno cuadrando con la meta
  function platosExtra(k, meta, ex, usados, max, opsYa) { const out = []; max = max || 6;
    const P = new Set(), B = new Set(); (opsYa || []).forEach(o => { const v = (o.items || []).filter(x => 'pc'.includes(rolDe(x))); v.forEach(x => { if (rolDe(x) === 'p') P.add(famProt(x.n)); if (rolDe(x) === 'c') B.add(famBase(x.n)); }); });
    const cand = elegir(k, ex || [], 99, usados || []).map((t, i) => ({ t, i, s: (P.has(famProt(t.v[0][0])) ? 1 : 0) + (B.has(famBase(t.v[1][0])) ? 1 : 0) - (t.elab ? 1.5 : 0) })).sort((a, b) => ((a.t.ord >= 4 ? a.t.ord : 99) - (b.t.ord >= 4 ? b.t.ord : 99)) || a.s - b.s || a.i - b.i);
    for (const { t } of cand) { if (out.length >= max) break; if (malos(t, ex || [], k) >= 1) continue;
      const o = limpiar(opcion(t, meta), meta, k, ex || []); if (!cuadra(o.items, meta) && !((t.ord || t.prim || t.std) && casi(o.items, meta))) continue; out.push(o);
      o.items.forEach(x => { if (rolDe(x) === 'p') P.add(famProt(x.n)); if (rolDe(x) === 'c') B.add(famBase(x.n)); }); }
    return out; }
  // variar toda la opción: otro plato distinto (usados = nombres de las otras opciones de esa comida), con los mismos macros
  function variar(op, meta, comida, ex, usados) {
    // otro plato que no esté ya en la comida y que cuadre con la meta
    for (const nuevo of elegir(comida, ex, 99, [op.t, ...(usados || [])].filter(Boolean))) { if (malos(nuevo, ex, comida) >= 1) continue;
      const o = limpiar(opcion(nuevo, meta), meta, comida, ex); if (cuadra(o.items, meta)) return o; }
    return variarAlimentos(op, meta, comida, ex); }
  function variarAlimentos(op, meta, comida, ex) {
    const comidaFuerte = comida === 'almuerzo' || comida === 'cena';
    const pick = (r, it) => { let ls = alternativas(it).filter(x => !excluido(x.n, ex));
      if (r === 'p') ls = ls.filter(x => (comidaFuerte ? COM_P : DES_P).test(x.n)); else if (r === 'c') ls = ls.filter(x => (comidaFuerte ? COM_C : DES_C).test(x.n)); else ls = ls.filter(x => (comidaFuerte ? /Aceite de oliva|Palta|Aceitunas/ : /Almendras|Nueces|Maní|Mantequilla de maní|Palta|chía|Linaza/).test(x.n));
      const ii = o.items.indexOf(it); if (ii >= 0) { const sf = ls.filter(x => compat(Object.assign({}, o, { t: op.t }), ii, x.n, comida)); if (sf.length) ls = sf; }
      return ls.length ? ls[Math.floor(Math.random() * ls.length)] : null; };
    let o = { items: op.items.map(x => Object.assign({}, x, { r: rolDe(x) })) };
    ['p', 'c', 'g'].forEach(r => { if (r === 'g' && Math.random() < 0.5) return; const i = o.items.findIndex(x => x.r === r); if (i < 0) return; const nw = pick(r, o.items[i]); if (nw) o = cambiar(o, i, nw.n, nw.e, meta); });
    // si la comida quedó sin proteína/carbo/grasa (algún alimento quedó en 0 g), se repone uno para volver a cuadrar los macros
    let falta = false;
    ['p', 'c', 'g'].forEach(r => { if (o.items.some(x => x.r === r)) return; const nw = pick(r, { n: '', e: '', r }); if (nw) { o.items.push({ n: nw.n, e: nw.e, g: 0, r }); falta = true; } });
    if (falta) o = reajustar(o.items, meta);
    return limpiar(o, meta, comida, ex); }
  // las recetas fijas del profe (pan con huevo, batido, porridge, wrap) se aceptan con un margen un poco más amplio
  const casi = (items, meta) => { const t = suma(items); return Math.abs(t.kcal - meta.kcal) <= Math.max(40, meta.kcal * 0.08) && Math.abs(t.prot - meta.prot) <= Math.max(6, meta.prot * 0.2); };
  function generar(metas, nCom, ex) {
    const cs = COMIDAS[nCom === 5 ? 5 : 4];
    return { fecha: (d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'))(new Date()), nCom: cs.length, comidas: cs.map(([k, l, p]) => {
      const meta = { kcal: r(metas.kcal * p), prot: r(metas.prot * p), carb: r(metas.carb * p), gras: r(metas.gras * p) };
      // se arman los platos en orden de preferencia y se quedan los 3 primeros que cuadran con la meta (si no, los más cercanos)
      const cand = elegir(k, ex, 99); const ok = [], resto = [];
      for (const t of cand) { if (ok.length >= 3) break; const op = limpiar(opcion(t, meta), meta, k, ex); (cuadra(op.items, meta) || ((t.prim || t.std) && casi(op.items, meta)) || ((t.prim || t.std) && err(op.items, meta) < 0.2) ? ok : resto).push(op); }
      resto.sort((x, y) => err(x.items, meta) - err(y.items, meta));
      return { k, l, p, meta, ops: [...ok, ...resto].slice(0, 3) }; }) };
  }
  // medida casera para mostrar junto a los gramos
  const FR = q => { const e = Math.floor(q), f = q - e; const s = f >= 0.875 ? '' : f >= 0.625 ? '¾' : f >= 0.375 ? '½' : f >= 0.125 ? '¼' : ''; const ee = f >= 0.875 ? e + 1 : e; return (ee ? ee : '') + s || '¼'; };
  function medida(n, e, g) {
    const u = UNI[n]; if (u) { const q = g / u[0]; if (n === 'Pan marraqueta' || n === 'Pan hallulla' || n === 'Pan amasado' || n === 'Tortilla de trigo (wrap)') { const und = q / 2; return FR(und) + (n === 'Pan marraqueta' ? ' marraqueta' : n === 'Pan amasado' ? ' pan amasado' : n === 'Pan hallulla' ? ' hallulla' : und > 1 ? ' tortillas' : ' tortilla'); } const k = Math.round(q * 2) / 2; return FR(k) + ' ' + (k > 1 ? u[2] : u[1]); }
    const f = food(n, e); if (!f || !f.pg || /Ensalada/.test(n)) return '';
    const m = f.pn.match(/^(\d+)(?:\/(\d+))?\s+(.*)$/); const qty = m ? (m[2] ? +m[1] / +m[2] : +m[1]) : 1; let un = m ? m[3] : f.pn;
    const q = g / f.pg * qty; if (q < 0.15 || q > 8) return '';
    un = un.replace(/^unidad mediana$/, 'unidad').replace(/^unidades$/, 'unidad').replace(/^cucharadas$/, 'cucharada');
    const k = Math.round(q * 4) / 4; const pl = k > 1 && !/^(taza|lata|porción|unidad|lámina|cucharada|cucharadita|puñado|filete|bistec|chuleta|presa|trozo|vaso|copa)$/.test(un) ? '' : '';
    // plural de la primera palabra (rebanada → rebanadas, porción → porciones, unidad → unidades, scoop → scoops)
    const plu = w => /s$/.test(w) ? w : /ón$/.test(w) ? w.slice(0, -2) + 'ones' : /z$/.test(w) ? w.slice(0, -1) + 'ces' : /[aeiouáéíóú]$/.test(w) || w === 'scoop' ? w + 's' : w + 'es';
    const plural = k > 1 ? un.replace(/^[a-záéíóúñ]+/i, plu) : un;
    return '≈ ' + FR(k) + ' ' + plural + pl;
  }
  // gramos en crudo de un alimento pesado cocido (por calorías: el agua de cocción no aporta); null si no aplica
  function enCrudo(n, e, g) { if (e !== 'cocido' || !g) return null; const fc = food(n, 'cocido'), fr = food(n, 'crudo'); if (!fc || !fr || fr.e !== 'crudo' || !fr.kcal || !fc.kcal) return null;
    const r = g * fc.kcal / fr.kcal; return Math.max(5, Math.round(r / 5) * 5); }
  const nombre = (n, e) => n.replace(' (escurrido)', '') + (e === 'cocido' ? ' (cocido)' : e === 'crudo' ? ' (crudo)' : '');


  /* ---------- alimentos que no come ---------- */
  const EXCL = {
    lacteos: ['🥛 Lácteos', /Yogur|Leche|Quesillo|cottage|Queso|Crema de leche|whey|^Mantequilla$/],
    huevo: ['🥚 Huevo', /Huevo|Clara/],
    pescado: ['🐟 Pescados y mariscos', /Atún|Jurel|Salmón|Merluza/],
    pollo: ['🍗 Pollo y pavo', /pollo|pavo/i],
    carne: ['🥩 Carne de vacuno', /Carne molida|Vacuno/],
    cerdo: ['🐖 Cerdo', /cerdo|Vienesa/i],
    gluten: ['🌾 Gluten (pan, fideos, avena)', /Seitán|Pan |Pan$|Fideos|Avena|Cuscús|Tortilla|Galletas de agua|Mote|Harina|Cereal|Granola|Pizza|Empanada|Sopaipilla/],
    frutos_secos: ['🌰 Frutos secos', /Almendras|Nueces/],
    mani: ['🥜 Maní', /Maní/],
    legumbres: ['🫘 Legumbres', /Lentejas|Porotos|Garbanzos|Hummus|Arvejas/],
    soya: ['🌱 Soya / tofu', /Tofu|Tempeh|[Ss]oya|Edamame/],
  };
  // dietas: un toque marca varios grupos
  const DIETAS = { vegetariana: ['🥗 Vegetariana', ['pollo', 'carne', 'cerdo', 'pescado']], vegana: ['🌱 Vegana', ['pollo', 'carne', 'cerdo', 'pescado', 'huevo', 'lacteos']] };
  const dietaDe = ex => { const e = ex || []; return ['vegana', 'vegetariana'].find(k => DIETAS[k][1].every(x => e.includes(x))) || ''; };
  // alergias o alimentos escritos a mano: se guardan como 'x:texto' y excluyen todo alimento cuyo nombre lo contenga
  const nrm = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
  const raiz = t => { const w = nrm(t); return w.length > 4 ? w.replace(/(es|s)$/, '') : w; };
  const xMatch = (n, t) => { const r = raiz(t); return r.length >= 3 && nrm(n).includes(r); };
  const coincide = t => [...new Set(BASE.filter(a => xMatch(a.n, t)).map(a => a.n.replace(' (escurrido)', '')))];
  const exLabel = k => String(k).startsWith('x:') ? '⚠️ ' + k.slice(2) : (EXCL[k] || [k])[0];
  const excluido = (n, ex) => (ex || []).some(k => String(k).startsWith('x:') ? xMatch(n, k.slice(2)) : EXCL[k] && EXCL[k][1].test(n));
  const DES_OK = { p: /Clara|Huevo|Yogur|cottage|Atún|whey|Quesillo|Pechuga de pavo|Proteína vegetal|Tofu|Tempeh/, c: /Pan|Avena|Galletas|Tortilla|Plátano|Manzana|Pera|Kiwi|Mandarina|Naranja/, g: /Almendras|Nueces|Maní|Mantequilla de maní|Palta|chía|Linaza/ };
  const COM_OK = { p: /Pechuga|Trutro|Carne molida|Vacuno|Lomo de cerdo|Merluza|Salmón|Atún|Jurel|Huevo|Clara|Tofu|Tempeh|Seitán|soya texturizada|Edamame/, c: /Arroz|Fideos|Quínoa|Papa|Puré|Camote|Choclo|Lentejas|Porotos|Garbanzos|Cuscús|Mote|Pan |Tortilla/, g: /Aceite de oliva|Palta|Aceitunas/ };
  // cambia los alimentos que no come por otros del mismo tipo que sí calcen con esa comida
  function limpiar(op, meta, comida, ex) { if (!(ex || []).length) return op;
    const fuerte = comida === 'almuerzo' || comida === 'cena';
    for (let vuelta = 0; vuelta < 8; vuelta++) { const i = op.items.findIndex(x => excluido(x.n, ex)); if (i < 0) break; const r = rolDe(op.items[i]);
      if (r === 'f') { op = quitar(op, i, meta); continue; }
      const ok = (fuerte ? COM_OK : DES_OK)[r]; let ls = CAT[r] ? alternativas(Object.assign({}, op.items[i], { r })).filter(x => !excluido(x.n, ex)) : []; { const sf = ls.filter(x => compat(op, i, x.n, comida)); if (sf.length) ls = sf; } // que calce con el plato (palta → aceite o queso en lo salado, no nueces)
      const pref = ok ? ls.filter(x => ok.test(x.n)) : []; if (pref.length) ls = pref;
      // palta en panes y sándwiches → queso; en platos → aceite de oliva
      if (/Palta/.test(op.items[i].n)) { const pan = /pan|marraqueta|hallulla|tostada|sándwich|sandwich|wrap|galleta|barros|fajita/i.test(op.t || '') || op.items.some(x => /^Pan|Tortilla de trigo|Galletas/.test(x.n));
        const pr = ls.filter(x => pan ? /Queso/.test(x.n) : /Aceite de oliva/.test(x.n)); if (pr.length) ls = pr;
        else if (pan && !excluido('Queso gauda / mantecoso', ex)) ls = [{ n: 'Queso gauda / mantecoso', e: '', r }]; else if (!excluido('Aceite de oliva', ex)) ls = [{ n: 'Aceite de oliva', e: '', r }]; }
      if (!ls.length) { op = quitar(op, i, meta); continue; }
      const elegido = ls[Math.floor(Math.random() * ls.length)]; op = cambiar(op, i, elegido.n, elegido.e, meta, comida); }
    // si al sacar algo se fue el vaso de leche, el nombre no lo promete
    if (/\+ vaso de leche/.test(op.t || '') && !op.items.some(x => /Leche/.test(x.n) && x.g >= 100)) op = Object.assign({}, op, { t: op.t.replace(/\s*\+ vaso de leche/, '') });
    return op; }
  /* ---------- día de entreno: más carbohidratos antes y después de entrenar (mismo total del día) ---------- */
  const HORA_COM = { desayuno: 480, colacion: 660, almuerzo: 810, once: 1050, cena: 1230 }; // 08:00, 11:00, 13:30, 17:30, 20:30
  // comida antes (al menos 1 h antes y no más de 4 h) y después (desde 45 min después) de la clase de las «hora»
  function rolEntreno(pauta, hora) { const out = { pre: -1, post: -1 }; if (!pauta || !/^\d\d:\d\d$/.test(hora || '')) return out;
    const [h, mi] = hora.split(':').map(Number), t = h * 60 + mi;
    (pauta.comidas || []).forEach((c, i) => { const tc = HORA_COM[c.k]; if (tc == null) return; if (tc <= t - 60 && tc >= t - 240) out.pre = i; if (out.post < 0 && tc >= t + 45) out.post = i; });
    const cs = pauta.comidas || [], iDes = cs.findIndex(c => c.k === 'desayuno'), iCen = cs.findIndex(c => c.k === 'cena');
    if (t <= 570 && out.pre !== iDes && iDes >= 0) out.post = iDes; // clase temprano (hasta 09:30): toma desayuno al salir
    if (out.post < 0 && t >= 1170 && iCen >= 0 && out.pre !== iCen) out.post = iCen; // clase tarde (desde 19:30): la cena es la recuperación
    return out; }
  const SUBE = 1.25;
  function factoresEntreno(pauta, hora) { const cs = (pauta && pauta.comidas) || []; const r = rolEntreno(pauta, hora); const k = new Set([r.pre, r.post].filter(i => i >= 0));
    if (!k.size) return cs.map(() => 1);
    const tot = cs.reduce((s, c) => s + (c.meta.carb || 0), 0), sk = cs.reduce((s, c, i) => s + (k.has(i) ? c.meta.carb || 0 : 0), 0), rest = tot - sk;
    const baja = rest > 0 ? Math.max(0.6, (tot - sk * SUBE) / rest) : 1; return cs.map((c, i) => k.has(i) ? SUBE : baja); }
  const metaCarb = (m, f) => !m || f === 1 ? m : { kcal: Math.round(m.kcal + (m.carb || 0) * (f - 1) * 4), prot: m.prot, carb: Math.round((m.carb || 0) * f), gras: m.gras };
  function opCarb(op, f, meta) { if (!op || f === 1) return op; return opAjustada(op, f, meta); }
  /* ---------- día de descanso: ¾ de los carbohidratos ---------- */
  const DESC = 0.75;
  const metasDescanso = m => m && m.kcal ? { kcal: Math.round((m.kcal - m.carb * (1 - DESC) * 4) / 10) * 10, prot: m.prot, carb: Math.round(m.carb * DESC), gras: m.gras } : m;
  function escalaC(op, f) { return { t: op.t, items: op.items.map(x => { if (rol(x) !== 'c') return x; const st = PASO(x.n); return Object.assign({}, x, { g: Math.max(st, Math.round(x.g * f / st) * st) }); }) }; }
  // con la meta del día, busca cuánto bajar los carbos para quedar lo más cerca posible; si igual no calza, reajusta la receta entera
  function opAjustada(op, f, meta) { if (!op) return op; if (!meta || !meta.kcal) return escalaC(op, f);
    let mejor = null, md = Infinity; for (let k = 0; k <= 60; k++) { const ff = f * (0.7 + k * 0.01), o = escalaC(op, ff), d = Math.abs(suma(o.items).kcal - meta.kcal) + (Math.abs(ff - f) * 40); if (d < md) { md = d; mejor = o; } }
    mejor = { t: op.t, items: afinar(mejor.items, meta) }; const t = suma(mejor.items); if (Math.abs(t.kcal - meta.kcal) <= 10) return mejor;
    const r = reajustar(mejor.items, meta, op.t); return Math.abs(suma(r.items).kcal - meta.kcal) < Math.abs(t.kcal - meta.kcal) ? { t: op.t, items: r.items } : mejor; }
  function opDescanso(op, meta) { return opAjustada(op, DESC, meta); }
  /* ---------- evolución entre los dos últimos InBody y sugerencia ---------- */
  // compara el InBody elegido (f, o el último) con el anterior a él
  function evolucion(inbody, obj, f) {
    const ls = (inbody || []).filter(x => x && Number(x.peso) && !x.pend).slice().sort((a, b) => String(a.f).localeCompare(String(b.f))); // lo que subió el alumno cuenta recién cuando el profe lo aprueba
    let ib = f ? ls.findIndex(y => y.f === f) : -1; if (ib < 0) ib = ls.length - 1; if (ib < 1) return null;
    const a = ls[ib - 1], b = ls[ib]; const n = v => (v == null || v === '' || isNaN(+v)) ? null : +v;
    const dias = Math.max(1, Math.round((new Date(b.f) - new Date(a.f)) / 864e5)); const mes = 30 / dias;
    const gA = n(a.mgc) ?? (n(a.pgc) != null ? a.peso * a.pgc / 100 : null), gB = n(b.mgc) ?? (n(b.pgc) != null ? b.peso * b.pgc / 100 : null);
    const d = { dias, peso: b.peso - a.peso, grasa: gA != null && gB != null ? gB - gA : null, musc: n(a.mme) != null && n(b.mme) != null ? b.mme - a.mme : null };
    const gm = d.grasa != null ? d.grasa * mes : null, mm = d.musc != null ? d.musc * mes : null; let dk = 0, txt = '';
    if (obj === 'bajar') { if (gm == null) txt = 'Falta % de grasa para evaluar.'; else if (gm > -0.5) { dk = -150; txt = 'La grasa casi no bajó: resta ~150 kcal.'; } else if (mm != null && mm < -0.5) { dk = 100; txt = 'Bajó grasa pero también músculo: suma ~100 kcal y mantén la proteína alta.'; } else if (gm < -2.5) { dk = 100; txt = 'Baja muy rápido: suma ~100 kcal para cuidar el músculo.'; } else txt = 'Va bien: mantén la pauta.'; }
    else if (obj === 'subir') { if (mm == null) txt = 'Falta músculo esquelético para evaluar.'; else if (mm < 0.25) { dk = 150; txt = 'El músculo casi no subió: suma ~150 kcal.'; } else if (gm != null && gm > 1) { dk = -100; txt = 'Sube mucha grasa: resta ~100 kcal.'; } else txt = 'Va bien: mantén la pauta.'; }
    else if (obj === 'recomp') { if (gm == null) txt = 'Falta % de grasa para evaluar.'; else if (gm > 0.3 && (mm == null || mm < 0.2)) { dk = -100; txt = 'Sube grasa sin subir músculo: resta ~100 kcal.'; } else if (mm != null && mm < -0.3) { dk = 100; txt = 'Está perdiendo músculo: suma ~100 kcal.'; } else txt = 'Va bien: mantén la pauta.'; }
    else { if (Math.abs(d.peso * mes) > 1) { dk = d.peso > 0 ? -100 : 100; txt = d.peso > 0 ? 'Está subiendo de peso: resta ~100 kcal.' : 'Está bajando de peso: suma ~100 kcal.'; } else txt = 'Peso estable: mantén la pauta.'; }
    return Object.assign(d, { desde: a.f, hasta: b.f, dk, txt }); }
  /* ---------- PDF (HTML negro listo para imprimir / guardar como PDF) ---------- */
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nf = x => r(x).toLocaleString('es-CL');
  const MK = '<svg viewBox="123 138 394 461" style="width:46px;height:auto"><path fill="#ea203a" fill-rule="evenodd" d="M480,198 393,198 393,534 512,431 512,323 478,352 478,415 431,456 427,457 427,233 453,232 478,288 478,308 512,279ZM160,198 123,285 213,363 213,456 210,457 162,415 162,352 128,323 128,431 247,534 247,342 165,271 183,232 212,232 213,279 247,308 247,198Z"/><path fill="#cbcbcb" fill-rule="evenodd" d="M516,138 333,138 333,539 320,554 307,539 307,138 124,138 160,172 273,173 273,557 320,598 367,557 367,173 479,172Z"/></svg>';
  // consejos extra al entrenamiento según objetivo y días que entrena (se muestran en la app y al final del PDF)
  function consejos(meta) { const m = meta || {}, obj = m.obj || 'recomp', d = m.dias || '3-5', poco = d === 'sed' || d === '1-3';
    const L = []; const add = (ic, t, x) => L.push({ ic, t, d: x });
    if (obj === 'bajar') {
      add('👟', 'Pasos diarios', 'Apunta a 8.000–10.000 pasos al día. Si hoy haces menos, súbelos de a poco (unos 1.000 más por semana).');
      add('🚶', poco ? 'Muévete los días sin clase' : 'Días sin clase, actividad suave', poco ? 'Suma 2 o 3 caminatas de 30–40 min a ritmo en que puedas conversar (o bici suave). Con pocos días de entreno, esto marca la diferencia.' : 'Una caminata de 30 min o bici suave los días que no entrenas ayuda sin quitarte energía para la clase.');
      add('🍗', 'Proteína en cada comida', 'Cumplir tu proteína te ayuda a mantener músculo mientras bajas grasa y a tener menos hambre durante el día.');
      add('😴', 'Duerme 7–8 horas', 'Dormir poco aumenta el hambre y los antojos, y baja tu rendimiento. Es parte del plan, igual que comer y entrenar.');
      add('🥤', 'Si te da mucha hambre', 'Puedes tomar libremente bebidas zero, café o té sin azúcar, jalea zero y agua con limón, y sumar verduras: casi no tienen calorías. Si el hambre es constante, avísale a tu profe para ajustar tu pauta.');
    } else if (obj === 'subir') {
      add('🍽️', 'No te saltes comidas', 'Para ganar músculo hay que llegar a tus calorías. Si te cuesta, el batido de la pauta es la forma más fácil de sumar.');
      add('🏋️', poco ? 'Cada sesión cuenta' : 'Sube tus cargas', poco ? 'Con 1 a 3 días, prioriza los ejercicios base y anota tus cargas para ir subiendo semana a semana.' : 'Anota tus cargas en la app y busca subir un poco (peso o repeticiones) cada semana.');
      add('👟', 'Actividad moderada', 'Entre 6.000 y 8.000 pasos al día es suficiente: más cardio del necesario hace más difícil subir de peso.');
      add('😴', 'Duerme 7–9 horas', 'El músculo se construye descansando. Dormir bien es tan importante como entrenar.');
    } else {
      add('👟', 'Pasos diarios', 'Apunta a 7.000–9.000 pasos al día para mantenerte activo fuera de las clases.');
      add(poco ? '🚶' : '🏋️', poco ? 'Muévete los días sin clase' : 'Entrena con intención', poco ? 'Suma 1 o 2 caminatas de 30 min o bici suave a la semana; con pocos días de entreno ayuda mucho.' : 'Anota tus cargas en la app y busca progresar: eso es lo que construye músculo.');
      add('🍗', 'Proteína en cada comida', 'Te ayuda a ' + (obj === 'recomp' ? 'bajar grasa y subir músculo a la vez' : 'mantener tu músculo') + ' y a llegar a la siguiente comida sin tanta hambre.');
      add('😴', 'Duerme 7–8 horas', 'Descansar bien mejora tu energía, tu recuperación y el control del hambre.');
      if (obj === 'recomp') add('🥤', 'Si te da mucha hambre', 'Puedes tomar libremente bebidas zero, café o té sin azúcar, jalea zero y agua con limón, y sumar verduras: casi no tienen calorías. Si el hambre es constante, avísale a tu profe para ajustar tu pauta.');
    }
    return L; }

  function pdfHTML(pauta, metas, per) {
    const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    const fd = s => { const [y, m, d] = String(s).split('-').map(Number); return d + ' de ' + MES[m - 1] + ' de ' + y; };
    const datos = [['Nombre', per.nombre], ['Fecha', fd(pauta.fecha)], ['Edad', per.edad ? per.edad + ' años' : ''], ['Estatura', per.estatura ? per.estatura + ' cm' : ''],
      ['Peso', per.peso ? String(per.peso).replace('.', ',') + ' kg' : ''], ['% Grasa', per.pgc != null ? String(per.pgc).replace('.', ',') + ' %' : ''], ['Masa muscular', per.mme ? String(per.mme).replace('.', ',') + ' kg' : ''],
      ['Objetivo', (OBJ[metas.obj] || {}).l || '']].filter(x => x[1]);
    const cel = op => { const t = suma(op.items); return `<td>${op.t ? `<div class="pl">${esc(op.t)}</div>` : ''}<ul>${op.items.map(it => `<li><b>${nf(it.g)} g</b> ${esc(nombre(it.n, it.e))}${medida(it.n, it.e, it.g) ? ` <span>(${esc(medida(it.n, it.e, it.g))})</span>` : ''}${enCrudo(it.n, it.e, it.g) ? ` <span style="color:#f2b44f">= ${nf(enCrudo(it.n, it.e, it.g))} g en crudo</span>` : ''}</li>`).join('')}</ul><div class="tt">${nf(t.kcal)} kcal · P ${nf(t.prot)} · C ${nf(t.carb)} · G ${nf(t.gras)}</div></td>`; };
    return `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Pauta nutricional · ${esc(per.nombre)}</title>
<link href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700&family=Barlow+Condensed:wght@600;700;800&display=swap" rel="stylesheet">
<style>@page{size:A4;margin:0}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}html,body{background:#0e0c0f;color:#f2eef0;margin:0;font:13px/1.4 Barlow,system-ui,sans-serif;-webkit-text-size-adjust:100%;text-size-adjust:100%}
.pg{max-width:900px;min-width:860px;margin:0 auto;padding:22px}@media print{.pg{min-width:0}}.hd{display:flex;align-items:center;gap:14px;border-bottom:2px solid #d71f30;padding-bottom:12px;margin-bottom:14px}
h1{font:800 30px/1 'Barlow Condensed',sans-serif;margin:0;letter-spacing:.02em;text-transform:uppercase}.sub{color:#a69ea3;font:600 12px 'Barlow Condensed',sans-serif;letter-spacing:.2em;text-transform:uppercase}
h2{font:700 15px 'Barlow Condensed',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#ff5a68;margin:16px 0 8px}
table{width:100%;border-collapse:collapse;table-layout:fixed}td,th{border:1px solid #2f2a2e;padding:7px 9px;vertical-align:top;text-align:left}th{background:#1b181c;font:700 13px 'Barlow Condensed',sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#cbcbcb}
.dt td{background:#161317}.dt td:nth-child(odd){color:#a69ea3;width:16%}.dt td:nth-child(even){font-weight:600}
.mt{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.mt div{background:#1b181c;border:1px solid #2f2a2e;border-radius:10px;padding:10px;text-align:center}.mt b{display:block;font:800 26px/1 'Barlow Condensed',sans-serif}.mt span{color:#a69ea3;font-size:12px}
.ml{display:flex;flex-wrap:wrap;gap:2px 12px;justify-content:space-between;align-items:baseline;margin:16px 0 6px}.ml h2{margin:0}.ml span{color:#a69ea3;font-size:12px}
ul{margin:0;padding:0;list-style:none}li{padding:2px 0}li span{color:#a69ea3}.tt{margin-top:6px;padding-top:5px;border-top:1px dashed #2f2a2e;color:#a69ea3;font-size:11.5px}
.pl{font:700 14px 'Barlow Condensed',sans-serif;letter-spacing:.03em;color:#f2eef0;margin-bottom:5px;padding-bottom:4px;border-bottom:1px solid #d71f30}.ft{margin-top:18px;color:#6d656a;font-size:11px;text-align:center}.blk{break-inside:avoid}
@media print{.pg{max-width:none;padding:9mm 9mm 6mm}.blk{padding-top:7mm}.blk .ml{margin-top:0}.noprint{display:none}}
.cx{display:grid;grid-template-columns:1fr 1fr;gap:8px}.cx div{background:#1b181c;border:1px solid #2f2a2e;border-radius:10px;padding:10px 12px}.cx b{display:block;font:700 15px 'Barlow Condensed',sans-serif;letter-spacing:.03em;margin-bottom:3px}.cx span{color:#c9c1c6;font-size:12.5px}.cx div:last-child:nth-child(odd){grid-column:1/-1}
.noprint{position:fixed;right:16px;bottom:16px;background:#d71f30;color:#fff;border:0;border-radius:12px;padding:14px 20px;font:700 16px Barlow,sans-serif;cursor:pointer}</style></head>
<body><div class="pg"><div class="hd">${MK}<div><div class="sub">Titanium Sport Center</div><h1>Pauta nutricional</h1></div></div>
<h2>Datos personales</h2><table class="dt">${datos.reduce((rows, d, i) => { if (i % 2 === 0) rows.push([]); rows[rows.length - 1].push(d); return rows; }, []).map(row => `<tr>${row.map(([l, v]) => `<td>${esc(l)}</td><td>${esc(v)}</td>`).join('')}${row.length < 2 ? '<td></td><td></td>' : ''}</tr>`).join('')}</table>
<h2>Metas diarias</h2><div class="mt"><div><b>${nf(metas.kcal)}</b><span>kcal</span></div><div><b style="color:#ff5a68">${nf(metas.prot)} g</b><span>Proteína</span></div><div><b style="color:#f3b45b">${nf(metas.carb)} g</b><span>Carbohidratos</span></div><div><b style="color:#7cc0ff">${nf(metas.gras)} g</b><span>Grasas</span></div></div>
${pauta.comidas.map(c => `<div class="blk"><div class="ml"><h2>${esc(c.l)}</h2><span>≈ ${nf(c.meta.kcal)} kcal · P ${nf(c.meta.prot)} · C ${nf(c.meta.carb)} · G ${nf(c.meta.gras)} — elige 1 receta</span></div>
<table><tr><th>Receta 1</th><th>Receta 2</th><th>Receta 3</th></tr><tr>${c.ops.map(cel).join('')}</tr></table></div>`).join('')}
<div class="blk"><div class="ml"><h2>💡 Consejos extra</h2><span>Además de tu entrenamiento</span></div><div class="cx">${consejos(metas).map(c => `<div><b>${c.ic} ${esc(c.t)}</b><span>${esc(c.d)}</span></div>`).join('')}</div></div>
<div class="ft" style="color:#a69ea3;font-size:12px;line-height:1.5;display:grid;gap:4px;max-width:560px;margin-left:auto;margin-right:auto"><div>🏋️ <b>Días de entreno:</b> más carbohidratos en la comida antes y después de entrenar (tu app ajusta las porciones).</div><div>😴 <b>Días de descanso:</b> come ¾ de los carbohidratos (arroz, papa, pan, avena, fruta) ≈ ${nf(metasDescanso(metas).kcal)} kcal.</div>${per.excluir && per.excluir.length ? '<div>🚫 No incluye: ' + esc(per.excluir.map(k => exLabel(k).replace(/^\S+\s/, '')).join(', ')) + '.</div>' : ''}</div>
<div class="ft">Pesos en gramos según se indica: «cocido» = pesado ya cocinado; al lado va su equivalente en crudo. Verduras libres. Agua 2–3 litros al día. · Titanium Sport Center · ${esc(per.coach || 'Franco Palavecino')}</div></div>
<button class="noprint" onclick="window.print()">Guardar PDF / Imprimir</button></body></html>`;
  }

  // muestra la pauta dentro de la app (sin abrir otra ventana): así siempre se puede volver
  // el PDF se arma aquí mismo (hojas A4 negras, sin bordes blancos ni la dirección web que agrega Safari al imprimir) y se comparte
  const cargarJS = src => new Promise((ok, ko) => { if (document.querySelector('script[src="' + src + '"]')) { setTimeout(ok, 0); return; } const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
  async function libsPDF() {
    if (!window.html2canvas) await cargarJS('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
    if (!window.jspdf) await cargarJS('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'); }
  async function armarPDF(doc) {
    await libsPDF(); try { await doc.fonts.ready; } catch (_) {}
    const pg = doc.querySelector('.pg'); pg.style.margin = '0'; pg.style.width = '900px'; pg.style.maxWidth = pg.style.minWidth = '900px'; await new Promise(r => setTimeout(r, 50)); const W = pg.offsetWidth, H = Math.round(W * 297 / 210), M = 34, S = 2;
    const y0 = pg.getBoundingClientRect().top; const units = [];
    // cada comida va entera en una página; datos + metas van juntos al inicio
    [...pg.children].forEach(el => { const r = el.getBoundingClientRect(); if (!r.height) return;
      const corta = el.classList.contains('blk') || (el.classList.contains('ft') && !units.some(u => u.ft));
      if (!units.length || corta) units.push({ a: r.top - y0, b: r.bottom - y0, ft: el.classList.contains('ft') }); else units[units.length - 1].b = r.bottom - y0; });
    const cv = await window.html2canvas(pg, { scale: S, backgroundColor: '#0e0c0f', useCORS: true, logging: false, windowWidth: doc.documentElement.clientWidth, windowHeight: doc.documentElement.scrollHeight });
    const pags = []; let cur = null;
    units.forEach(u => { if (cur && u.b - cur.a > H - 2 * M) { pags.push(cur); cur = null; } if (!cur) cur = { a: u.a, b: u.b }; else cur.b = u.b; });
    if (cur) pags.push(cur);
    const pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true });
    pags.forEach((pp, k) => { const c = document.createElement('canvas'); c.width = W * S; c.height = H * S; const x = c.getContext('2d');
      x.fillStyle = '#0e0c0f'; x.fillRect(0, 0, c.width, c.height); const h = Math.min(pp.b - pp.a, H - 2 * M);
      x.drawImage(cv, 0, pp.a * S, W * S, h * S, 0, M * S, W * S, h * S);
      x.fillStyle = '#6d656a'; x.font = (10 * S) + 'px Barlow, sans-serif'; x.textAlign = 'right'; if (pags.length > 1) x.fillText((k + 1) + ' / ' + pags.length, (W - 22) * S, (H - 14) * S);
      if (k) pdf.addPage(); pdf.addImage(c.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, 210, 297); });
    pg.style.margin = pg.style.width = pg.style.maxWidth = pg.style.minWidth = ''; return pdf.output('blob'); }
  function verPDF(html) {
    document.getElementById('tl-pdfv')?.remove();
    const v = document.createElement('div'); v.id = 'tl-pdfv';
    v.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#0e0c0f;display:flex;flex-direction:column;padding-top:env(safe-area-inset-top)';
    v.innerHTML = '<div style="display:flex;gap:8px;padding:10px 12px;border-bottom:1px solid #2f2a2e;align-items:center"><button data-pv="x" style="height:44px;padding:0 16px;border-radius:12px;border:1px solid #2f2a2e;background:#1b181c;color:#f2eef0;font:600 16px Barlow,sans-serif">‹ Volver</button><span style="flex:1"></span><button data-pv="p" style="height:44px;padding:0 16px;border-radius:12px;border:0;background:#d71f30;color:#fff;font:700 16px Barlow,sans-serif">⏳ Preparando PDF…</button></div><iframe title="Pauta nutricional" style="flex:1;border:0;width:100%;background:#0e0c0f"></iframe>';
    document.body.appendChild(v); const fr = v.querySelector('iframe'), bt = v.querySelector('[data-pv="p"]');
    fr.srcdoc = html.replace('<button class="noprint" onclick="window.print()">Guardar PDF / Imprimir</button>', '');
    const titulo = ((html.match(/<title>([^<]*)<\/title>/) || [])[1] || 'Pauta nutricional').replace(/&[^;]+;/g, '').replace(/\s*·\s*/g, ' - ').replace(/[\\/:*?"<>|]/g, '').trim();
    // en el celular se ve como la hoja completa (achicada), igual que el PDF
    let armando = false; const zoom = z => { try { fr.contentDocument.body.style.zoom = z; } catch (_) {} };
    const ajustar = () => { if (!armando) zoom(Math.min(1, (fr.clientWidth - 4) / 900)); };
    let blob = null, fallo = false;
    fr.addEventListener('load', async () => { ajustar(); armando = true; zoom(1); fr.style.visibility = 'hidden'; fr.style.cssText += ';position:absolute;left:0;top:0;width:944px;height:100%;flex:none';
      await new Promise(r => setTimeout(r, 120));
      try { blob = await armarPDF(fr.contentDocument); bt.textContent = '📤 Guardar PDF / Compartir'; }
      catch (e) { console.warn('PDF', e); fallo = true; bt.textContent = 'Guardar PDF / Imprimir'; }
      armando = false; fr.style.position = fr.style.left = fr.style.top = fr.style.width = fr.style.height = ''; fr.style.flex = '1'; fr.style.visibility = ''; ajustar(); }, { once: true });
    addEventListener('resize', ajustar);
    v.addEventListener('click', async e => { const b = e.target.closest('[data-pv]'); if (!b) return;
      if (b.dataset.pv === 'x') { removeEventListener('resize', ajustar); v.remove(); document.getElementById('tl-print')?.remove(); document.getElementById('tl-print-css')?.remove(); return; }
      if (fallo) { imprimir(html); return; } if (!blob) return; // todavía se está armando
      const f = new File([blob], titulo + '.pdf', { type: 'application/pdf' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: titulo }); } catch (_) {} return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); });
  }
  // imprime desde la página principal (en iPhone/iPad imprimir un iframe saca la pantalla de la app, no la pauta)
  function imprimir(html) {
    document.getElementById('tl-print')?.remove(); document.getElementById('tl-print-css')?.remove();
    const d = new DOMParser().parseFromString(html, 'text/html'); d.querySelector('.noprint')?.remove();
    const css = (d.querySelector('style')?.textContent || '').replace('html,body{', ':host{display:block;');
    const host = document.createElement('div'); host.id = 'tl-print'; document.body.appendChild(host);
    host.attachShadow({ mode: 'open' }).innerHTML = '<style>' + css + '</style>' + d.body.innerHTML;
    const st = document.createElement('style'); st.id = 'tl-print-css';
    st.textContent = '#tl-print{display:none}@media print{@page{size:A4;margin:0}html,body{background:#0e0c0f!important;margin:0!important;padding:0!important;zoom:1!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}body>*:not(#tl-print){display:none!important}#tl-print{display:block!important}}';
    document.head.appendChild(st); setTimeout(() => window.print(), 60); } // queda oculto en pantalla; se borra al cerrar la vista
  window.TL_NUTRI = { consejos, opAjustada, reajustar, FRUTA, enCrudo, platosExtra, rolEntreno, factoresEntreno, metaCarb, opCarb, alertas, alternativasPara, cuadra, calzaSabor, retitular, verPDF, imprimir, reescalar, EXCL, DIETAS, dietaDe, coincide, exLabel, excluido, limpiar, metasDescanso, opDescanso, evolucion, OBJ, ACT, COMIDAS, CAT_L, datos, basal, calcMetas, generar, suma, medida, nombre, food, pdfHTML, factor, rol, rolDe, alternativas, cambiar, quitar, variar };
})();
