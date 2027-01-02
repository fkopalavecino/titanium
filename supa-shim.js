/* Titanium · capa de datos sobre Supabase.
   Imita la API que usaba la app dentro de Claude (claude.use('db'), 'downloads')
   para que el panel del entrenador funcione igual, ahora con login propio. */
(function () {
  const SUPA_URL = 'https://lnovgbpxdnqgsojkfzwy.supabase.co';
  const SUPA_KEY = 'sb_publishable_bznoEpakz7dvipb4bOvsvA_DGm_1MU2';
  const sb = window.supabase.createClient(SUPA_URL, SUPA_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
  window.__sb = sb;

  /* ---------- login ---------- */
  const css = `
  #tl-gate{position:fixed;inset:0;z-index:9999;color:#f2eef0;font-family:Barlow,system-ui,sans-serif;display:flex;justify-content:center;overflow:auto;background:radial-gradient(120% 55% at 50% 0%,rgba(215,31,48,.30),transparent 62%),#0e0c0f;padding:max(48px,calc(env(safe-area-inset-top) + 32px)) 24px max(24px,env(safe-area-inset-bottom))}
  #tl-gate *{box-sizing:border-box}
  #tl-gate .box{width:100%;max-width:380px;min-height:100%;display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px}
  #tl-gate .mk{width:118px;height:auto;filter:drop-shadow(0 8px 24px rgba(215,31,48,.25))}
  #tl-gate .wm{width:230px;height:auto;margin-top:4px}
  #tl-gate .sp{flex:1;min-height:24px}
  #tl-gate form{width:100%;display:flex;flex-direction:column;gap:12px}
  #tl-gate p{color:#a69ea3;margin:0;font-size:15px;line-height:1.45}
  #tl-gate label{display:flex;flex-direction:column;gap:6px;font-size:14px;color:#a69ea3;text-align:left}
  #tl-gate input{height:52px;border-radius:12px;border:1px solid #2f2a2e;background:#1b181c;color:#f2eef0;padding:0 14px;font:500 17px Barlow,sans-serif;width:100%}
  #tl-gate input:focus{outline:2px solid #d71f30;outline-offset:1px}
  #tl-gate button{height:52px;border-radius:12px;border:0;background:#d71f30;color:#fff;font:700 17px Barlow,sans-serif;cursor:pointer;width:100%}
  #tl-gate button.sec{background:transparent;border:1px solid #2f2a2e;color:#f2eef0}
  #tl-gate .lema{font:600 14px 'Barlow Condensed',Barlow,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#6d656a;margin-top:6px}
  #tl-gate .err{color:#ff8a94;font-size:14px;min-height:18px}`;
  const TL_MARK = '<svg class="mk" viewBox="123 138 394 461" aria-hidden="true"><path fill="#ea203a" fill-rule="evenodd" d="M480,198 393,198 393,534 512,431 512,323 478,352 478,415 431,456 427,457 427,233 453,232 478,288 478,308 512,279ZM160,198 123,285 213,363 213,456 210,457 162,415 162,352 128,323 128,431 247,534 247,342 165,271 183,232 212,232 213,279 247,308 247,198Z"/><path fill="#cbcbcb" fill-rule="evenodd" d="M516,138 333,138 333,539 320,554 307,539 307,138 124,138 160,172 273,173 273,557 320,598 367,557 367,173 479,172Z"/></svg>';
  const TL_WORD = '<svg class="wm" viewBox="580 138 1874 423" role="img" aria-label="Titanium Sport Center"><path fill="#ea203a" fill-rule="evenodd" d="M2390,481 2390,559 2406,559 2407,531 2411,531 2432,559 2452,559 2433,532 2443,524 2448,514 2448,501 2445,494 2437,486 2428,482ZM2406,497 2408,495 2418,495 2427,498 2432,506 2430,513 2422,519 2407,519ZM2241,481 2240,558 2292,559 2291,545 2257,544 2258,527 2283,527 2283,513 2257,512 2257,496 2292,495 2292,482ZM2084,481 2083,495 2103,495 2105,497 2105,559 2121,559 2121,497 2123,495 2143,495 2142,481ZM1767,481 1767,559 1818,559 1818,545 1783,544 1783,529 1785,527 1809,527 1809,513 1783,512 1783,497 1785,495 1818,495 1818,481ZM1319,481 1319,495 1340,496 1340,559 1357,559 1357,496 1378,495 1378,481ZM1162,481 1161,558 1178,558 1177,535 1179,531 1183,531 1203,559 1223,559 1205,533 1219,516 1220,503 1216,493 1205,484 1199,482ZM1178,496 1189,495 1197,497 1203,504 1201,514 1193,519 1179,519 1177,514ZM861,482 821,482 821,559 837,559 838,536 862,534 871,529 879,520 881,514 879,497 873,489ZM837,497 839,495 858,497 865,506 863,515 854,521 839,521 837,519ZM1916,480 1916,559 1933,558 1934,516 1985,560 1985,481 1969,481 1969,523 1967,524ZM1621,483 1609,490 1602,497 1596,508 1594,523 1599,539 1614,554 1626,559 1643,560 1662,554 1668,548 1658,539 1644,545 1632,545 1621,540 1613,531 1611,515 1614,508 1627,497 1642,495 1657,502 1668,491 1657,484 1635,480ZM1016,480 1000,484 988,492 982,499 976,514 976,527 984,544 994,553 1008,559 1025,560 1042,555 1056,543 1063,529 1063,512 1055,496 1046,488 1034,482ZM1008,497 1015,495 1031,497 1045,510 1047,516 1046,528 1035,541 1025,545 1014,545 1006,542 996,533 992,522 993,513 997,506ZM693,480 685,482 675,489 670,499 670,509 678,520 703,530 707,537 698,545 690,544 685,537 669,540 674,551 680,556 687,559 700,560 713,555 719,549 723,541 723,532 714,520 692,512 688,509 686,503 694,495 702,497 706,503 719,501 721,497 712,485 703,481Z"/><path fill="#cbcbcb" fill-rule="evenodd" d="M1261,139 1115,407 1172,407 1192,369 1331,369 1352,407 1408,407ZM1262,239 1307,325 1217,326 1216,323ZM2173,138 2173,407 2225,407 2226,271 2312,368 2400,271 2401,407 2453,407 2453,138 2313,293ZM1873,138 1873,308 1881,343 1896,368 1914,385 1931,395 1953,403 1976,407 2009,407 2027,404 2049,397 2073,383 2090,366 2100,350 2110,317 2111,139 2059,139 2059,308 2056,322 2046,340 2031,354 2012,362 1982,364 1965,360 1949,351 1935,336 1928,322 1925,308 1925,138ZM1751,138 1751,407 1803,407 1803,138ZM1440,138 1440,407 1492,407 1493,248 1681,407 1681,138 1629,184 1628,300ZM939,138 940,181 1020,182 1020,407 1072,407 1072,182 1151,181 1151,138ZM846,138 846,407 898,407 898,138ZM625,138 580,181 669,182 669,407 721,407 721,182 800,181 800,138Z"/></svg>';
  function gateHTML(step, email) {
    return `<div class="box">${TL_MARK}${TL_WORD}<div class="sp"></div>
      ${step === 'elige' ? `<p>¿Es tu primera vez en la app? Si te llegó un código del profe por WhatsApp, elige «Primera vez».</p>
        <div style="width:100%;display:flex;flex-direction:column;gap:12px"><button type="button" id="tl-nuevo">🆕 Primera vez · tengo código</button><button type="button" class="sec" id="tl-ya">👋 Ya tengo cuenta</button></div>`
      : step === 'inv' ? `<p>Escribe el código de 6 letras que te mandó el profe por WhatsApp. Vale 24 horas y se usa una sola vez.</p>
        <form id="tl-fi" style="display:flex;flex-direction:column;gap:12px"><label>Código de invitación<input id="tl-inv" autocapitalize="characters" autocomplete="off" maxlength="12" required placeholder="Ej: K7M2QX" style="text-align:center;letter-spacing:.25em;font-weight:700;text-transform:uppercase"></label><button>Entrar</button></form><button type="button" class="sec" id="tl-tel0">👋 Ya tenía la app: entrar con mi teléfono</button><button type="button" id="tl-back0" style="height:auto;background:none;border:0;color:#a69ea3;font:500 14px Barlow,sans-serif;text-decoration:underline;padding:6px">Ya tenía cuenta con correo</button>`
      : step === 'tel' ? `<p>Escribe el teléfono de tu ficha y tu clave de 4 números. <b style="color:#f2eef0">No necesitas código nuevo del profe.</b></p>
        <form id="tl-ft" style="display:flex;flex-direction:column;gap:12px"><label>Tu teléfono<input id="tl-ftel" type="tel" inputmode="tel" autocomplete="tel" required placeholder="Ej: 9 1234 5678"></label><label>Tu clave (4 números)<input id="tl-fpin" type="password" inputmode="numeric" autocomplete="off" maxlength="4" required style="text-align:center;letter-spacing:.5em;font-weight:700"></label><button>Entrar</button><button type="button" class="sec" id="tl-back1">Tengo un código del profe</button></form><button type="button" id="tl-mail1" style="height:auto;background:none;border:0;color:#a69ea3;font:500 14px Barlow,sans-serif;text-decoration:underline;padding:6px">Entro con correo</button>`
      : step === 'email' ? `<p>${(() => { try { return localStorage.getItem('tl-inv') && /alumno\.html/.test(location.pathname) ? 'Invitación lista ✓ Ahora escribe tu correo (el que quieras): te enviamos un código para entrar.' : 'Entra con tu correo. Te enviamos un código para entrar.'; } catch (e) { return 'Entra con tu correo. Te enviamos un código para entrar.'; } })()}</p>
        <form id="tl-f1" style="display:flex;flex-direction:column;gap:12px"><label>Tu correo<input id="tl-email" type="email" autocomplete="email" required value="${email || ''}"></label><button>Enviarme el código</button></form>`
      : `<p>Revisa tu correo <b style="color:#f2eef0">${email}</b> y escribe aquí el código que te llegó (si no lo ves, mira en Spam).</p>
        <form id="tl-f2" style="display:flex;flex-direction:column;gap:12px"><label>Código<input id="tl-code" inputmode="numeric" autocomplete="one-time-code" maxlength="8" required></label><button>Entrar</button><button type="button" class="sec" id="tl-back">Usar otro correo</button></form>`}
      <div class="err" id="tl-err"></div><div class="lema">«El que abandona pierde»</div></div>`;
  }
  window.tlRecuperar = async (tel, pin) => {
    const sinRed = 'No se pudo conectar. Revisa tu internet e intenta de nuevo.';
    try {
      const { data: ss } = await sb.auth.getSession();
      if (!ss.session) { const { error } = await sb.auth.signInAnonymously(); if (error) return { msg: sinRed }; }
      const { data, error } = await sb.rpc('recuperar_cuenta', { p_tel: tel, p_pin: pin });
      if (error) return { msg: sinRed };
      if (data && data.codigo) { try { localStorage.setItem('tl-tel', tel); localStorage.removeItem('tl-inv'); } catch (e) {} return { ok: true }; }
      const e = data && data.error;
      return { msg: e === 'tel' ? 'Ese teléfono no está en ninguna ficha. Revisa el número o pídele un código al profe.'
        : e === 'sinpin' ? 'Todavía no tienes clave creada. Pídele un código nuevo al profe.'
        : e === 'bloqueo' ? `Muchos intentos. Espera ${data.min} minutos o pídele un código al profe.`
        : e === 'pin' ? `Clave incorrecta. Te quedan ${data.quedan} intentos.` : 'No se pudo entrar. Pídele un código al profe.' };
    } catch (e) { return { msg: sinRed }; }
  };
  function showGate(onDone) {
    let st = document.getElementById('tl-style');
    if (!st) { st = document.createElement('style'); st.id = 'tl-style'; st.textContent = css; document.head.appendChild(st); }
    const g = document.createElement('div'); g.id = 'tl-gate'; document.body.appendChild(g);
    let email = localStorage.getItem('tl-email') || '';
    const err = m => { const e = document.getElementById('tl-err'); if (e) e.textContent = m || ''; };
    const step1 = () => {
      g.innerHTML = gateHTML('email', email);
      document.getElementById('tl-f1').onsubmit = async ev => {
        ev.preventDefault(); const bt = ev.target.querySelector('button'); if (bt && bt.disabled) return; if (bt) { bt.disabled = true; bt.textContent = 'Enviando…'; }
        email = document.getElementById('tl-email').value.trim().toLowerCase();
        try { localStorage.setItem('tl-email', email); } catch (e) {}
        const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: true, emailRedirectTo: location.origin + location.pathname } });
        if (bt) { bt.disabled = false; bt.textContent = 'Enviarme el código'; }
        if (error) { err(error.status === 429 ? 'Se pidieron muchos códigos. Espera unos minutos.' : 'No se pudo enviar el código: ' + error.message); return; }
        step2();
      };
    };
    const step2 = () => {
      g.innerHTML = gateHTML('code', email);
      document.getElementById('tl-back').onclick = step1;
      const f2 = document.getElementById('tl-f2');
      const aviso = document.createElement('div'); aviso.style.cssText = 'color:#a69ea3;font-size:13px;line-height:1.4';
      aviso.textContent = 'Usa el código del ÚLTIMO correo que te llegó: cada vez que pides uno nuevo, el anterior deja de servir. Puede tardar 1 minuto en llegar.';
      f2.insertBefore(aviso, f2.firstChild);
      f2.onsubmit = async ev => {
        ev.preventDefault(); const bt = f2.querySelector('button:not(.sec)'); if (bt && bt.disabled) return;
        const token = document.getElementById('tl-code').value.replace(/\D/g, '');
        if (token.length < 6) { err('Escribe el código completo que te llegó al correo.'); return; }
        if (bt) { bt.disabled = true; bt.textContent = 'Revisando…'; }
        const { error } = await sb.auth.verifyOtp({ email, token, type: 'email' });
        if (bt) { bt.disabled = false; bt.textContent = 'Entrar'; }
        if (error) { err('Código incorrecto o vencido. Revisa que sea el del último correo; si no, vuelve atrás y pide uno nuevo (espera 1 minuto entre pedidos).'); return; }
        g.remove(); onDone();
      };
    };
    const esAlumno = /alumno\.html/.test(location.pathname);
    const tieneInv = () => { try { return !!localStorage.getItem('tl-inv'); } catch (e) { return false; } };
    let recuperando = false;
    const stepTel = () => {
      g.innerHTML = gateHTML('tel', email);
      try { document.getElementById('tl-ftel').value = localStorage.getItem('tl-tel') || ''; } catch (e) {}
      document.getElementById('tl-mail1').onclick = () => { const c = (() => { try { return localStorage.getItem('tl-cuenta') || ''; } catch (e) { return ''; } })(); if (c.includes('@') && !email) email = c; step1(); };
      document.getElementById('tl-back1').onclick = () => { try { localStorage.removeItem('tl-cuenta'); } catch (e) {} stepInv(); };
      document.getElementById('tl-ft').onsubmit = async ev => { ev.preventDefault();
        const bt = ev.target.querySelector('button'); if (bt.disabled) return;
        const tel = document.getElementById('tl-ftel').value.trim(), pin = document.getElementById('tl-fpin').value.trim();
        if (!/^\d{4}$/.test(pin)) { err('La clave son 4 números.'); return; }
        bt.disabled = true; bt.textContent = 'Entrando…'; err(''); recuperando = true;
        const r = await window.tlRecuperar(tel, pin);
        bt.disabled = false; bt.textContent = 'Entrar';
        if (r.ok) { g.remove(); onDone(); } else { recuperando = false; err(r.msg); } };
    };
    const step0 = () => {
      g.innerHTML = gateHTML('elige', email);
      document.getElementById('tl-nuevo').onclick = stepInv;
      document.getElementById('tl-ya').onclick = () => { try { localStorage.removeItem('tl-inv'); } catch (e) {} step1(); };
    };
    const stepInv = () => {
      g.innerHTML = gateHTML('inv', email);
      let pre = ''; try { pre = localStorage.getItem('tl-inv') || ''; } catch (e) {}
      if (pre) { const i = document.getElementById('tl-inv'); i.value = pre; setTimeout(() => document.getElementById('tl-fi').requestSubmit(), 50); }
      document.getElementById('tl-tel0').onclick = stepTel;
      document.getElementById('tl-back0').onclick = () => { try { localStorage.removeItem('tl-inv'); } catch (e) {} step1(); };
      document.getElementById('tl-fi').onsubmit = async ev => { ev.preventDefault();
        const v = document.getElementById('tl-inv').value.trim().toUpperCase(); if (!v) return;
        try { localStorage.setItem('tl-inv', v); } catch (e) {}
        // entra solo con el código: sesión sin correo (si Supabase no lo permite, sigue con el correo)
        const bt = ev.target.querySelector('button'); if (bt) { bt.disabled = true; bt.textContent = 'Entrando…'; }
        const { error } = await sb.auth.signInAnonymously();
        if (error) { console.warn('ingreso sin correo no disponible:', error.message); step1(); return; }
        g.remove(); onDone(); };
    };
    // alumno que ya usaba la app en este teléfono (se le cerró la sesión): entra con el correo de su ficha, sin código nuevo
    let cuenta = '', modo = ''; try { cuenta = localStorage.getItem('tl-cuenta') || ''; modo = localStorage.getItem('tl-modo') || ''; localStorage.removeItem('tl-modo'); } catch (e) {}
    if (esAlumno && modo !== 'email' && cuenta && !tieneInv()) { stepTel();
      const p = g.querySelector('p'); if (p) p.innerHTML = 'Tu sesión se cerró 🔒 Entra con el teléfono de tu ficha y tu clave de 4 números. <b style="color:#f2eef0">No necesitas código nuevo del profe.</b>'; }
    else if (esAlumno && (modo === 'email' || (cuenta && !tieneInv()))) { if (cuenta.includes('@') && !email) email = cuenta; step1();
      const p = g.querySelector('p'); if (p && cuenta && modo !== 'email') p.innerHTML = 'Tu sesión se cerró 🔒 Entra con tu correo y te mandamos un código. <b style="color:#f2eef0">No necesitas código nuevo del profe.</b>';
      const f = document.getElementById('tl-f1'); if (f) { const b = document.createElement('button'); b.type = 'button'; b.className = 'sec'; b.textContent = 'Tengo un código del profe';
        b.onclick = () => { try { localStorage.removeItem('tl-cuenta'); } catch (e) {} stepInv(); }; f.appendChild(b); } }
    else if (esAlumno) stepInv(); else step1();
    const { data: sub } = sb.auth.onAuthStateChange((ev, ses) => { if (ses && !recuperando && document.getElementById('tl-gate')) { sub.subscription.unsubscribe(); g.remove(); onDone(); } });
  }
  async function ensureSession() {
    const { data } = await sb.auth.getSession();
    if (data.session) return data.session;
    await new Promise(res => showGate(res));
    return (await sb.auth.getSession()).data.session;
  }
  window.tlLogout = async () => { await sb.auth.signOut(); location.reload(); };

  /* ---------- conversión de filas ---------- */
  const A2R = a => ({ codigo: a.codigo, nombre: a.nombre || a.codigo, ...(a.email ? { email: String(a.email).trim().toLowerCase() } : {}), telefono: a.telefono || null,
    estado: a.estado || 'activo', bloques: a.bloques || [], clases: a.clases == null || a.clases === '' ? null : Number(a.clases),
    nacimiento: a.nacimiento || null, notas: a.notas || null, ingreso: a.ingreso || null, programa: a.programa || null,
    programas_hechos: a.programasHechos || [], fotos: a.fotos || [], medidas: a.medidas || [], inbody: a.inbody || [], updated_at: new Date().toISOString() });
  // fotos que el panel ya conoce por alumno: si al guardar hay en la base una que el panel nunca vio (la subió el alumno recién), se conserva
  const ANG = ['frente', 'perfil', 'espalda'];
  const fotoIds = arr => (Array.isArray(arr) ? arr : []).flatMap(x => ANG.map(k => x && x[k]).filter(Boolean));
  const VISTAS = {};
  const R2A = (r, planes) => { VISTAS[r.codigo] = new Set(fotoIds(r.fotos)); const a = { codigo: r.codigo, nombre: r.nombre, telefono: r.telefono || '', estado: r.estado, bloques: r.bloques || [], clases: r.clases,
    notas: r.notas || '', planes: planes || [] };
    if (r.email) a.email = r.email; if (r.nacimiento) a.nacimiento = r.nacimiento; if (r.ingreso) a.ingreso = r.ingreso;
    if (r.programa !== undefined) a.programa = r.programa; if (r.programas_hechos && r.programas_hechos.length) a.programasHechos = r.programas_hechos;
    if (r.fotos && r.fotos.length) a.fotos = r.fotos; if (r.medidas && r.medidas.length) a.medidas = r.medidas; if (r.inbody && r.inbody.length) a.inbody = r.inbody; if (r.perfil && Object.keys(r.perfil).length) a.perfil = r.perfil; if (r.user_id) a.vinculado = true; if (r.flex) a.flex = true; if (r.suelta) a.suelta = r.suelta; if (r.online) { a.online = true; a.diasOnline = r.dias_online || []; if (r.eval_online && Object.keys(r.eval_online).length) a.evalOnline = r.eval_online; } return a; };
  const P2R = (code, p) => ({ id: p.id, alumno: code, mes: p.mes || null, inicio: p.inicio || null, fin: p.fin || null,
    clases: p.clases == null || p.clases === '' ? null : Number(p.clases), monto: Number(p.monto) || 0, pagos: p.pagos || [], updated_at: new Date().toISOString() });
  const R2P = r => ({ id: r.id, mes: r.mes, inicio: r.inicio, fin: r.fin, clases: r.clases, monto: r.monto, pagos: r.pagos || [] });
  const CMAP = { reagA: 'reag_a', reagDe: 'reag_de', notas: 'nota' };
  const CBACK = { reag_a: 'reagA', reag_de: 'reagDe', nota: 'notas' };
  const CFIELDS = ['asis', 'rutina', 'aprobada', 'extra', 'quitado', 'reag_a', 'reag_de', 'sesion', 'ej', 'carga', 'rpe', 'nota'];
  const rec2row = (fecha, hora, code, r) => { const row = { fecha, hora, alumno: code, updated_at: new Date().toISOString() };
    CFIELDS.forEach(f => row[f] = null);
    for (const k in r) { const f = CMAP[k] || k; if (CFIELDS.includes(f)) row[f] = r[k] === '' ? null : r[k]; }
    if (row.rpe != null && isNaN(Number(row.rpe))) row.rpe = null; return row; };
  const row2rec = row => { const r = {}; CFIELDS.forEach(f => { if (row[f] != null) r[CBACK[f] || f] = f === 'rpe' ? String(row[f]) : row[f]; }); if (row.strava) r.strava = row.strava; if (row.duracion_seg) r.dur = row.duracion_seg; return r; }; // strava: solo lectura (lo escribe el alumno)

  async function all(table, q) { let out = [], from = 0; for (;;) { let qq = sb.from(table).select(q || '*').range(from, from + 999); const { data, error } = await qq; if (error) throw error; out = out.concat(data); if (data.length < 1000) return out; from += 1000; } }

  /* ---------- fotos (Supabase Storage, bucket privado) ---------- */
  const URLS = {};
  async function firmarFotos(ids) { const need = [...new Set(ids.filter(id => id && !URLS[id]))];
    for (let i = 0; i < need.length; i += 100) { const { data } = await sb.storage.from('fotos').createSignedUrls(need.slice(i, i + 100), 3600 * 24 * 6);
      (data || []).forEach(x => { if (x.signedUrl) URLS[x.path] = x.signedUrl; }); } }
  window.tlFotoURL = id => URLS[id] || '';
  const assets = {
    upload: async blob => { const id = (crypto.randomUUID ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(36).slice(2)) + '.jpg';
      const { error } = await sb.storage.from('fotos').upload(id, blob, { contentType: 'image/jpeg', upsert: false }); if (error) throw error;
      await firmarFotos([id]); return { id }; },
    delete: async id => { await sb.storage.from('fotos').remove([id]); delete URLS[id]; },
  };

  /* ---------- colecciones ---------- */
  // caché de clases: los cambios en vivo (series que anotan los alumnos) se aplican uno a uno, sin volver a descargar todo el historial
  let DIAS = null;
  // cambios del profe que aún no vuelven de la base: se respetan aunque llegue antes el cambio en vivo de un alumno
  const PEND = {};
  const conPendiente = (k, rec) => { const pd = PEND[k]; if (!pd) return rec; Object.keys(pd.patch).forEach(f => { const v = pd.patch[f]; if (v === null || v === undefined || v === '') delete rec[f]; else rec[f] = v; }); return rec; };
  function localClase(fecha, hora, code, rec, patch) {
    const k = fecha + '|' + hora + '|' + code; PEND[k] = { patch: Object.assign({}, PEND[k] ? PEND[k].patch : {}, patch), n: (PEND[k] ? PEND[k].n : 0) + 1 };
    if (!DIAS) return; const d = DIAS[fecha] = DIAS[fecha] || { fecha, bloques: {} };
    if (rec) (d.bloques[hora] = d.bloques[hora] || {})[code] = JSON.parse(JSON.stringify(rec));
    else if (d.bloques[hora]) { delete d.bloques[hora][code]; if (!Object.keys(d.bloques[hora]).length) delete d.bloques[hora]; }
  }
  function aplicarClase(p) {
    if (!DIAS) return soon('dias');
    const o = p.old || {}, n = p.new || {};
    if (p.eventType === 'DELETE') { if (!o.fecha || !o.hora || !o.alumno) return soon('dias');
      const d = DIAS[o.fecha]; if (d && d.bloques[o.hora]) { delete d.bloques[o.hora][o.alumno]; if (!Object.keys(d.bloques[o.hora]).length) delete d.bloques[o.hora]; } }
    else { if (!n.fecha || !n.hora || !n.alumno) return soon('dias');
      const d = DIAS[n.fecha] = DIAS[n.fecha] || { fecha: n.fecha, bloques: {} }; (d.bloques[n.hora] = d.bloques[n.hora] || {})[n.alumno] = conPendiente(n.fecha + '|' + n.hora + '|' + n.alumno, row2rec(n)); }
    clearTimeout(timers.diasVivo); timers.diasVivo = setTimeout(() => { const l = Object.entries(DIAS), sn = snap(l); subs.dias.forEach(f => f.ok(sn)); if (FRESCO.dias) guardarCopia('dias', l); }, 300);
  }
  const loaders = {
    alumnos: async () => { const [al, pl, ps] = await Promise.all([all('alumnos'), all('planes'), sb.from('push_subs').select('alumno').then(r => r.data || [], () => [])]);
      RAW_AL = Object.fromEntries(al.map(r => [r.codigo, r]));
      const conPush = new Set(ps.map(x => x.alumno));
      const byA = {}; pl.forEach(p => (byA[p.alumno] = byA[p.alumno] || []).push(R2P(p)));
      Object.values(byA).forEach(l => l.sort((x, y) => String(x.inicio || x.mes || '').localeCompare(String(y.inicio || y.mes || ''))));
      await firmarFotos(al.flatMap(r => (Array.isArray(r.fotos) ? r.fotos : []).flatMap(x => [x.frente, x.perfil, x.espalda]).concat((Array.isArray(r.inbody) ? r.inbody : []).map(x => x && x.img)).concat(r.perfil && r.perfil.avatar ? [r.perfil.avatar] : [])));
      return al.map(r => { const a = R2A(r, byA[r.codigo]); if (r.ultima_vez) a.ultimaVez = r.ultima_vez; if (conPush.has(r.codigo)) a.push = true; return [r.codigo, a]; }); },
    rutinas: async () => (await all('rutinas')).map(r => [r.id, r.data]),
    dias: async () => { const rows = await all('clases'); const m = {};
      rows.forEach(r => { const d = m[r.fecha] = m[r.fecha] || { fecha: r.fecha, bloques: {} }; (d.bloques[r.hora] = d.bloques[r.hora] || {})[r.alumno] = row2rec(r); });
      DIAS = m; return Object.entries(m); },
  };
  // copia de cada alumno tal como vino de la base: si un cambio en vivo solo toca «última vez» (el alumno abrió su app), no se recarga todo el panel
  let RAW_AL = {};
  const soloUso = p => { const n = p && p.new, o = n && RAW_AL[n.codigo]; if (!o || p.eventType !== 'UPDATE') return false;
    const IGN = ['ultima_vez', 'updated_at']; if (!Object.keys(o).every(k => k in n)) return false;
    if (!Object.keys(o).every(k => IGN.includes(k) || JSON.stringify(o[k]) === JSON.stringify(n[k]))) return false;
    o.ultima_vez = n.ultima_vez; o.updated_at = n.updated_at; return true; };
  const TABLES = { alumnos: ['alumnos', 'planes'], rutinas: ['rutinas'], dias: ['clases'] };
  const subs = { alumnos: [], rutinas: [], dias: [], cfg: [] };
  const timers = {};
  const snap = list => ({ docs: list.map(([id, v]) => ({ id, exists: true, data: () => v })), size: list.length });
  /* ---------- arranque rápido: el panel abre al instante con la última copia guardada en el iPad y se actualiza por detrás ----------
     mientras no llega lo nuevo de la base, los guardados completos (ficha, rutina, día) esperan, para no pisar datos más nuevos */
  const COPIA = (() => { let pr; const abrir = () => pr = pr || new Promise((res, rej) => { const r = indexedDB.open('titanium-panel', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    return { get: k => abrir().then(d => new Promise(res => { try { const t = d.transaction('kv').objectStore('kv').get(k); t.onsuccess = () => res(t.result); t.onerror = () => res(undefined); } catch (_) { res(undefined); } })).catch(() => undefined),
      set: (k, v) => abrir().then(d => new Promise(res => { try { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = res; t.onerror = res; } catch (_) { res(); } })).catch(() => {}) }; })();
  const copiaKey = async name => { try { const { data } = await sb.auth.getSession(); const u = data && data.session && data.session.user; return u ? 'v1|' + u.id + '|' + name : null; } catch (_) { return null; } };
  const FRESCO = {}, ESPERA = {};
  const fresco = name => FRESCO[name] ? Promise.resolve() : Promise.race([
    ESPERA[name] = ESPERA[name] || (() => { let r; const p = new Promise(x => r = x); p.r = r; return p; })(),
    new Promise((_, no) => setTimeout(() => no(new Error('Sin conexión: el panel aún no se actualiza, intenta en un momento')), 20000))]);
  const marcarFresco = name => { FRESCO[name] = true; if (ESPERA[name]) { ESPERA[name].r(); delete ESPERA[name]; } };
  const servidoCopia = {};
  async function desdeCopia(name) { if (servidoCopia[name] || FRESCO[name]) return; servidoCopia[name] = true;
    try { const k = await copiaKey(name); if (!k) return; const v = await COPIA.get(k); if (v == null || FRESCO[name]) return;
      if (name === 'cfg') { subs.cfg.forEach(f => f.ok({ exists: v.ok, data: () => v.ok ? v.d : undefined })); return; }
      if (name === 'dias') DIAS = Object.fromEntries(v);
      const sn = snap(v); subs[name].forEach(f => f.ok(sn)); } catch (_) {} }
  let guardarT = {};
  const guardarCopia = (name, v) => { clearTimeout(guardarT[name]); guardarT[name] = setTimeout(async () => { const k = await copiaKey(name); if (k) COPIA.set(k, v); }, 1500); };
  async function refresh(name) {
    try { if (name === 'cfg') { const { data } = await sb.from('config').select('data').eq('id', 1).maybeSingle(); const d = { exists: !!data, data: () => data ? data.data : undefined }; marcarFresco('cfg'); subs.cfg.forEach(f => f.ok(d)); guardarCopia('cfg', { ok: !!data, d: data ? data.data : null }); return; }
      const list = await loaders[name](); marcarFresco(name); const s = snap(list); subs[name].forEach(f => f.ok(s)); guardarCopia(name, list); }
    catch (e) { console.error(e); subs[name].forEach(f => f.err && f.err(e)); }
  }
  const soon = name => { clearTimeout(timers[name]); timers[name] = setTimeout(() => refresh(name), 400); };
  let channel = null;
  function listen() {
    if (channel) return;
    const soltarCanal = (cli, ch) => { if (!ch || !ch.topic) return; try { cli.realtime._remove(ch); } catch (_) {} try { ch.teardown(); } catch (_) {} };
    const abrirCanal = () => { soltarCanal(sb, channel); const ch = sb.channel('titanium');
      [['alumnos', 'alumnos'], ['planes', 'alumnos'], ['rutinas', 'rutinas'], ['config', 'cfg']].forEach(([t, n]) =>
        ch.on('postgres_changes', { event: '*', schema: 'public', table: t }, p => { if (t === 'alumnos' && soloUso(p)) return; soon(n); }));
      ch.on('postgres_changes', { event: '*', schema: 'public', table: 'clases' }, aplicarClase);
      channel = ch.subscribe(); };
    abrirCanal();
    // si el iPad se durmió o se cortó internet, el canal muere en silencio: se revisa cada 20 s y se reabre (y se recarga lo perdido)
    setInterval(() => { if (channel && !['joined', 'joining'].includes(channel.state)) { abrirCanal(); ['dias', 'alumnos'].forEach(soon); } }, 20000);
    let oculta = 0;
    document.addEventListener('visibilitychange', () => { if (document.hidden) { oculta = Date.now(); return; }
      abrirCanal(); if (Date.now() - oculta > 60000) ['alumnos', 'rutinas', 'dias', 'cfg'].forEach(soon); else soon('dias'); });
    window.addEventListener('online', () => { abrirCanal(); ['alumnos', 'dias'].forEach(soon); });
  }

  /* ---------- escrituras ---------- */
  const must = ({ error }) => { if (error) throw error; };
  async function setDoc(path, v) {
    const [col, id] = path.split('/');
    await fresco(col === 'config' ? 'cfg' : col); // si el panel abrió con la copia guardada, espera lo nuevo de la base antes de guardar
    if (col === 'alumnos') {
      const row = A2R(v); row.fotos = JSON.parse(JSON.stringify(row.fotos || []));
      try { const { data: sv } = await sb.from('alumnos').select('fotos').eq('codigo', v.codigo).maybeSingle();
        const loc = new Set(fotoIds(row.fotos)), vis = VISTAS[v.codigo] || new Set();
        (Array.isArray(sv && sv.fotos) ? sv.fotos : []).forEach(el => ANG.forEach(k => { const id = el && el[k];
          if (!id || loc.has(id) || vis.has(id)) return;
          let d = row.fotos.find(x => x && x.f === el.f); if (!d) { d = { f: el.f }; row.fotos.push(d); }
          if (!d[k]) d[k] = id; })); } catch (_) {}
      VISTAS[v.codigo] = new Set(fotoIds(row.fotos));
      must(await sb.from('alumnos').upsert(row));
      const planes = (v.planes || []).map(p => P2R(v.codigo, p));
      if (planes.length) must(await sb.from('planes').upsert(planes));
      const keep = planes.map(p => p.id);
      let del = sb.from('planes').delete().eq('alumno', v.codigo);
      if (keep.length) del = del.not('id', 'in', '(' + keep.map(x => '"' + x.replace(/"/g, '') + '"').join(',') + ')');
      must(await del);
    } else if (col === 'rutinas') {
      must(await sb.from('rutinas').upsert({ id, data: v, updated_at: new Date().toISOString() }));
    } else if (col === 'dias') {
      const rows = []; for (const h in v.bloques || {}) for (const c in v.bloques[h]) rows.push(rec2row(id, h, c, v.bloques[h][c]));
      if (rows.length) must(await sb.from('clases').upsert(rows));
      const { data: cur, error } = await sb.from('clases').select('hora,alumno').eq('fecha', id); if (error) throw error;
      const want = new Set(rows.map(r => r.hora + '|' + r.alumno));
      for (const r of cur) if (!want.has(r.hora + '|' + r.alumno)) must(await sb.from('clases').delete().eq('fecha', id).eq('hora', r.hora).eq('alumno', r.alumno));
    } else if (col === 'config') {
      must(await sb.from('config').upsert({ id: 1, data: v }));
    }
  }
  async function patchClase(fecha, hora, code, patch, borrar) {
    const k = fecha + '|' + hora + '|' + code, n0 = PEND[k] ? PEND[k].n : 0;
    try { await patchClase0(fecha, hora, code, patch, borrar); }
    finally { if (PEND[k] && PEND[k].n === n0) delete PEND[k]; }
  }
  async function patchClase0(fecha, hora, code, patch, borrar) {
    if (borrar) { must(await sb.from('clases').delete().eq('fecha', fecha).eq('hora', hora).eq('alumno', code)); return; }
    const row = { fecha, hora, alumno: code, updated_at: new Date().toISOString() };
    for (const k in patch) { const f = CMAP[k] || k; if (!CFIELDS.includes(f)) continue; let v = patch[k]; if (v === '' || v === undefined) v = null; if (f === 'rpe' && v != null && isNaN(Number(v))) v = null; row[f] = v; }
    must(await sb.from('clases').upsert(row, { onConflict: 'fecha,hora,alumno' }));
  }
  async function delDoc(path) {
    const [col, id] = path.split('/');
    await fresco(col === 'config' ? 'cfg' : col);
    if (col === 'alumnos') must(await sb.from('alumnos').delete().eq('codigo', id));
    else if (col === 'rutinas') must(await sb.from('rutinas').delete().eq('id', id));
    else if (col === 'dias') must(await sb.from('clases').delete().eq('fecha', id));
  }

  const db = {
    collection: name => ({
      onSnapshot(ok, err) { subs[name].push({ ok, err }); listen(); desdeCopia(name); refresh(name); return () => { subs[name] = subs[name].filter(x => x.ok !== ok); }; },
    }),
    patchClase,
    localClase,
    doc: path => ({
      set: v => setDoc(path, v),
      delete: () => delDoc(path),
      onSnapshot(ok, err) { if (path === 'config/general') { subs.cfg.push({ ok, err }); listen(); desdeCopia('cfg'); refresh('cfg'); } return () => {}; },
    }),
  };
  const downloads = {
    save: async ({ filename, data }) => { const blob = data instanceof Blob ? data : new Blob([data], { type: 'application/octet-stream' });
      const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); },
  };

  window.tlSession = ensureSession;
  if (window.TL_MODE === 'alumno') return;

  /* ---------- solicitudes de alumnos (panel flotante del entrenador) ---------- */
  const TIPO = { no_voy: 'No puede ir', recuperar: 'Quiere recuperar', pago: 'Avisa un pago', mensaje: 'Mensaje', vincular: '📲 Quiere entrar a la app' };
  async function solicitudes() {
    const { data } = await sb.from('solicitudes').select('*').eq('estado', 'pendiente').order('created_at');
    const list = data || [];
    let b = document.getElementById('tl-sol');
    if (!b) { b = document.createElement('button'); b.id = 'tl-sol';
      b.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:900;height:48px;padding:0 16px;border-radius:24px;border:0;background:#d71f30;color:#fff;font:700 15px Barlow,system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.25);cursor:pointer';
      b.onclick = () => abrirSol(); document.body.appendChild(b); }
    b.hidden = !list.length; b.textContent = 'Solicitudes de alumnos (' + list.length + ')'; window.__tlSol = list;
  }
  const SOLCSS = `
#tl-solp{position:fixed;right:16px;bottom:72px;z-index:901;width:min(440px,calc(100vw - 32px));max-height:70vh;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;background:#1b181c;color:#f2eef0;border:1px solid #2f2a2e;border-radius:18px;padding:14px;font:15px Barlow,system-ui,sans-serif;display:grid;gap:10px;box-shadow:0 20px 60px rgba(0,0,0,.5)}
#tl-solp *{box-sizing:border-box}
#tl-solp .hd{display:flex;justify-content:space-between;align-items:center}
#tl-solp .hd b{font:800 19px Barlow,system-ui,sans-serif}
#tl-solp .hd button{width:40px;height:40px;border-radius:12px;border:1px solid #2f2a2e;background:#161317;color:#f2eef0;font-size:16px;cursor:pointer}
#tl-solp .it{background:#161317;border:1px solid #2f2a2e;border-left:4px solid var(--c);border-radius:14px;padding:12px;display:grid;gap:8px}
#tl-solp .top{display:flex;gap:10px;align-items:center}
#tl-solp .ic{width:40px;height:40px;border-radius:12px;background:var(--bg);display:grid;place-items:center;font-size:20px;flex:none}
#tl-solp .nm{flex:1;min-width:0}
#tl-solp .nm b{display:block;font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#tl-solp .tp{font-size:12px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:var(--c)}
#tl-solp .ago{color:#a69ea3;font-size:12px;flex:none;align-self:flex-start}
#tl-solp .dt{font:700 17px Barlow,sans-serif;color:#fff}
#tl-solp .tx{margin:0;color:#d9d3d6;white-space:pre-wrap;word-break:break-word;background:#1f1b20;border-radius:10px;padding:8px 10px}
#tl-solp .nt{color:#a69ea3;font-size:13px}
#tl-solp .ok{color:#6fdc9c}#tl-solp .wr{color:#ffc861}
#tl-solp .bt{display:flex;gap:8px}
#tl-solp .bt button{flex:1;height:46px;border-radius:12px;font:700 15px Barlow,sans-serif;cursor:pointer;border:1px solid #2f2a2e;background:transparent;color:#f2eef0}
#tl-solp .bt .si{border:0;background:#17804a;color:#fff}
#tl-solp .bt button:disabled{opacity:.5}
#tl-solp .cp{justify-self:start;height:40px;border:1px solid #2f2a2e;border-radius:10px;background:transparent;color:#f2eef0;padding:0 14px;font:600 14px Barlow,sans-serif;cursor:pointer}
#tl-solp label{display:grid;gap:4px;color:#a69ea3;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.04em}
#tl-solp input{height:44px;border-radius:10px;border:1px solid #2f2a2e;background:#121013;color:#f2eef0;padding:0 12px;font:700 17px Barlow,sans-serif}
#tl-solp .ft{margin:0;color:#a69ea3;font-size:12px}
#tl-soltoast{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:960;background:#17804a;color:#fff;font:700 15px Barlow,system-ui,sans-serif;padding:12px 18px;border-radius:14px;box-shadow:0 8px 24px rgba(0,0,0,.35);max-width:calc(100vw - 32px);text-align:center}
#tl-soltoast.err{background:#d71f30}`;
  const SOLT = {
    no_voy: { i: '❌', t: 'No puede ir', c: '#ff8a94', bg: '#3a1519' },
    recuperar: { i: '🔁', t: 'Quiere recuperar', c: '#8cc4ff', bg: '#13263a' },
    pago: { i: '💵', t: 'Avisa un pago', c: '#6fdc9c', bg: '#12301f' },
    mensaje: { i: '💬', t: 'Mensaje', c: '#ffc861', bg: '#33280f' },
    vincular: { i: '📲', t: 'Quiere entrar a la app', c: '#c9a7ff', bg: '#281a3a' },
  };
  function solToast(msg, err) { let t = document.getElementById('tl-soltoast'); if (!t) { t = document.createElement('div'); t.id = 'tl-soltoast'; document.body.appendChild(t); }
    t.textContent = msg; t.className = err ? 'err' : ''; t.hidden = false; clearTimeout(solToast.t); solToast.t = setTimeout(() => { t.hidden = true; }, 3200); }
  const SOLDIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const SMES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  function solFecha(f, h) { if (!f) return h || '';
    const [y, m, d] = String(f).split('-').map(Number); if (!y || !m || !d) return [f, h].filter(Boolean).join(' · ');
    const dt = new Date(y, m - 1, d), hoy = new Date(); hoy.setHours(0, 0, 0, 0); const dif = Math.round((dt - hoy) / 864e5);
    let s = dif === 0 ? 'Hoy' : dif === 1 ? 'Mañana' : dif === -1 ? 'Ayer' : SOLDIAS[dt.getDay()][0].toUpperCase() + SOLDIAS[dt.getDay()].slice(1) + ' ' + d + ' ' + SMES[m - 1];
    return s + (h ? ' · ' + h : ''); }
  function solHace(ts) { const m = Math.max(0, Math.round((Date.now() - new Date(ts)) / 6e4)); if (!ts || isNaN(m)) return '';
    if (m < 1) return 'recién'; if (m < 60) return 'hace ' + m + ' min'; const h = Math.round(m / 60); if (h < 24) return 'hace ' + h + ' h'; const d = Math.round(h / 24); return 'hace ' + d + (d === 1 ? ' día' : ' días'); }
  function solAviso(r) { const d = r.data || {}; if (r.tipo !== 'no_voy' || !d.fecha || !d.hora) return '';
    const cl = new Date(d.fecha + 'T' + d.hora + ':00'), h = (cl - new Date(r.created_at)) / 36e5; if (isNaN(h)) return '';
    return h >= 2 ? '<div class="nt ok">✓ Avisó con ' + (h >= 24 ? Math.round(h / 24) + (Math.round(h / 24) === 1 ? ' día' : ' días') : Math.floor(h) + ' h') + ' de anticipación: gana recuperación</div>'
      : '<div class="nt wr">⏰ Avisó con menos de 2 h: no recupera</div>'; }
  function abrirSol() {
    const list = window.__tlSol || []; let p = document.getElementById('tl-solp'); if (p) p.remove();
    if (!document.getElementById('tl-solcss')) { const s = document.createElement('style'); s.id = 'tl-solcss'; s.textContent = SOLCSS; document.head.appendChild(s); }
    p = document.createElement('div'); p.id = 'tl-solp';
    const esc = x => String(x == null ? '' : x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const btns = (id, si, no, extra) => '<div class="bt"><button class="si" data-id="' + id + '" ' + extra + '>' + si + '</button><button data-id="' + id + '" data-e="rechazada">' + no + '</button></div>';
    p.innerHTML = '<div class="hd"><b>Solicitudes (' + list.length + ')</b><button data-x="1" aria-label="Cerrar">✕</button></div>' + list.map(r => { const d = r.data || {}, T = SOLT[r.tipo] || { i: '📌', t: r.tipo, c: '#a69ea3', bg: '#262126' };
      let body = '';
      if (d.fecha || d.hora) body += '<div class="dt">' + esc(solFecha(d.fecha, d.hora)) + '</div>';
      body += solAviso(r);
      if (d.prefiere) body += '<div class="nt">Le acomoda:</div><p class="tx">' + esc(d.prefiere) + '</p>';
      if (d.texto) body += '<p class="tx">' + esc(d.texto) + '</p>';
      if (r.tipo === 'pago') {
        if (d.monto) body += '<div class="dt">' + esc(d.monto) + '</div>';
        body += d.comprobante ? '<button class="cp" data-comp="' + esc(d.comprobante) + '">📎 Ver comprobante</button>' : '<div class="nt wr">Sin comprobante: revisa tu cuenta antes de confirmar.</div>';
        body += '<label>Monto recibido<input data-pmon="' + r.id + '" inputmode="numeric" value="' + esc(d.montoNum || String(d.monto || '').replace(/\D/g, '')) + '"></label>'
          + btns(r.id, '✓ Confirmar pago', 'Rechazar', 'data-pago="1"')
          + '<div class="nt">Si el plan tiene saldo, se abona. Si ya estaba pagado, se crea la renovación.</div>';
      } else if (r.tipo === 'vincular') {
        body += '<div class="nt">Verifica que sea esta persona: tendrá acceso a la ficha de ' + esc(d.nombre || r.alumno) + '.</div>' + btns(r.id, '✓ Sí, es él/ella', 'No es', 'data-vin="1"');
      } else body += btns(r.id, '✓ Listo', 'Rechazar', 'data-e="aprobada"');
      return '<div class="it" style="--c:' + T.c + ';--bg:' + T.bg + '"><div class="top"><div class="ic">' + T.i + '</div><div class="nm"><b>' + esc(d.nombre || r.alumno) + '</b><span class="tp">' + esc(T.t) + '</span></div><span class="ago">' + esc(solHace(r.created_at)) + '</span></div>' + body + '</div>'; }).join('')
      + '<p class="ft">Para mover la clase usa ↻ Reagendar en Clase de hoy y luego marca «Listo».</p>';
    p.onclick = async ev => { if (ev.target.closest('[data-x]')) { p.remove(); return; }
      const cb = ev.target.closest('[data-comp]');
      if (cb) { const { data } = await sb.storage.from('fotos').createSignedUrl(cb.dataset.comp, 600); if (data?.signedUrl) window.open(data.signedUrl, '_blank'); else solToast('No se pudo abrir el comprobante.', 1); return; }
      const t = ev.target.closest('button[data-id]'); if (!t) return;
      if (t.dataset.pago) { const m = Number(String(p.querySelector('[data-pmon="' + t.dataset.id + '"]')?.value || '').replace(/\D/g, ''));
        if (!m) { solToast('Escribe el monto recibido.', 1); return; } t.disabled = true;
        const { data, error } = await sb.rpc('confirmar_pago', { p_sol: t.dataset.id, p_monto: m });
        if (error) { solToast('No se pudo confirmar: ' + error.message, 1); t.disabled = false; return; }
        solToast(data?.accion === 'renovacion' ? 'Pago confirmado ✓ Se creó la renovación' : 'Pago confirmado ✓ Se abonó al plan'); p.remove(); solicitudes(); return; }
      t.disabled = true;
      if (t.dataset.vin) { const { error } = await sb.rpc('aprobar_vinculo', { p_sol: t.dataset.id }); if (error) { solToast('No se pudo aprobar: ' + error.message, 1); t.disabled = false; return; } solToast('Acceso aprobado ✓'); }
      else { const { error } = await sb.from('solicitudes').update({ estado: t.dataset.e }).eq('id', t.dataset.id); if (error) { solToast('No se pudo guardar: ' + error.message, 1); t.disabled = false; return; } }
      const card = t.closest('.it'); window.__tlSol = (window.__tlSol || []).filter(x => String(x.id) !== t.dataset.id);
      if (card) card.remove(); if (!window.__tlSol.length) p.remove(); else p.querySelector('.hd b').textContent = 'Solicitudes (' + window.__tlSol.length + ')';
      solicitudes(); };
    document.body.appendChild(p);
  }

  /* ---------- agenda de alumnos: reuniones, evaluaciones, nutrición, documentos ---------- */
  const TIPOS = ['Reunión', 'Evaluación', 'Nutrición', 'Documento', 'Actividad', 'Competencia', 'Evento', 'Otro'];
  const TICO = { 'Reunión': '👥', 'Evaluación': '📋', 'Nutrición': '🥗', 'Documento': '📄', 'Actividad': '🏃', 'Competencia': '🏁', 'Evento': '⭐', 'Otro': '📌' };
  const TEJ = { 'Reunión': 'Ej: Reunión de objetivos', 'Evaluación': 'Ej: Evaluación InBody', 'Nutrición': 'Ej: Tu pauta de alimentación', 'Documento': 'Ej: Programa de 8 semanas', 'Actividad': 'Ej: Hiking grupal', 'Competencia': 'Ej: XCO de Machalí', 'Evento': 'Ej: Competencia Titanium', 'Otro': 'Ej: Recordatorio' };
  const escA = x => String(x == null ? '' : x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const AGCSS = `
#tl-agb{transition:transform .25s,opacity .25s,width .2s,padding .2s}#tl-agb.mini{width:48px;padding:0;justify-content:center}#tl-agb.mini .tx{display:none}#tl-agb.fuera{transform:translateY(90px);opacity:0;pointer-events:none}
#tl-agb{position:fixed;left:max(16px,env(safe-area-inset-left));bottom:calc(16px + env(safe-area-inset-bottom));z-index:900;height:48px;padding:0 18px;border-radius:24px;border:1px solid #2f2a2e;background:#0e0c0f;color:#fff;font:700 15px Barlow,system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.3);cursor:pointer;display:flex;align-items:center;gap:8px;-webkit-tap-highlight-color:transparent}
#tl-agp{position:fixed;inset:0;z-index:950;background:rgba(10,6,8,.6);display:flex;align-items:center;justify-content:center;padding:max(16px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));font:15px Barlow,system-ui,sans-serif;color:#f2eef0}
#tl-agp *{box-sizing:border-box}
#tl-agp .sh{background:#1b181c;border:1px solid #2f2a2e;border-radius:18px;width:min(580px,100%);max-height:min(860px,100%);display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.5)}
#tl-agp header{display:grid;gap:12px;padding:16px 18px 12px;border-bottom:1px solid #2f2a2e}
#tl-agp .hd{display:flex;justify-content:space-between;align-items:center;gap:8px}
#tl-agp h3{margin:0;font:800 22px Barlow,system-ui,sans-serif;letter-spacing:.01em}
#tl-agp .x{width:44px;height:44px;border-radius:12px;border:1px solid #2f2a2e;background:#161317;color:#f2eef0;font-size:18px;cursor:pointer}
#tl-agp .seg{display:flex;overflow-x:auto;scrollbar-width:none;gap:2px;background:#161317;border:1px solid #2f2a2e;border-radius:12px;padding:3px}
#tl-agp .seg button{height:40px;border:0;border-radius:9px;background:transparent;color:#a69ea3;font:700 14px Barlow,sans-serif;cursor:pointer;padding:0 10px;white-space:nowrap;flex:1 0 auto}
#tl-agp .seg::-webkit-scrollbar{display:none}
#tl-agp [hidden]{display:none!important}
#tl-agp #tl-ag-msj{gap:12px}
#tl-agp .msj-it{background:#161317;border:1px solid #2f2a2e;border-left:4px solid #d71f30;border-radius:12px;padding:10px 6px 10px 12px;display:flex;gap:10px;align-items:flex-start}
#tl-agp .msj-it.env{border-left-color:#4a4247}
#tl-agp .msj-it .tx{flex:1;min-width:0}
#tl-agp .msj-it p{margin:4px 0 0;font-size:14px;white-space:pre-wrap;word-break:break-word;color:#d9d3d6}
#tl-agp .msj-it .mt{color:#a69ea3;font-size:13px}
#tl-agp .msj-it .del{width:40px;height:40px;border:0;background:none;color:#ff8a94;font-size:17px;cursor:pointer;flex:none}
#tl-agp .fo{display:flex;align-items:center;gap:10px;background:#161317;border:1px solid #2f2a2e;border-radius:12px;padding:10px 10px 10px 12px}
#tl-agp .fo .tx{flex:1;min-width:0}
#tl-agp .fo b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#tl-agp .fo .mt{color:#a69ea3;font-size:13px}
#tl-agp .pl{display:inline-block;font-size:12px;font-weight:800;border-radius:999px;padding:2px 8px;margin-top:3px}
#tl-agp .pl.r{background:#3a1519;color:#ff8a94}#tl-agp .pl.a{background:#33280f;color:#ffc861}#tl-agp .pl.g{background:#12301f;color:#6fdc9c}#tl-agp .pl.b{background:#13263a;color:#8cc4ff}
#tl-agp .fo .ag{height:40px;border-radius:10px;border:1px solid #d71f30;background:transparent;color:#fff;font:700 14px Barlow,sans-serif;padding:0 12px;cursor:pointer;flex:none}
#tl-agp .fres{display:grid;gap:10px;background:#161317;border:1px solid #2f2a2e;border-radius:12px;padding:12px}
#tl-agp .seg button[aria-selected=true]{background:#d71f30;color:#fff}
#tl-agp .bd{overflow:auto;-webkit-overflow-scrolling:touch;padding:16px 18px;display:grid;grid-template-columns:minmax(0,1fr);align-content:start;gap:16px;flex:1;overscroll-behavior:contain}
#tl-agp .lb{display:grid;gap:6px;color:#a69ea3;font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase}
#tl-agp .lb small{font-weight:500;text-transform:none;letter-spacing:0}
#tl-agp input:not([type=file]),#tl-agp select,#tl-agp textarea{-webkit-appearance:none;appearance:none;display:block;width:100%;min-height:48px;border-radius:12px;border:1px solid #2f2a2e;background:#161317;color:#f2eef0;padding:0 12px;font:16px Barlow,system-ui,sans-serif;text-transform:none;letter-spacing:0}
#tl-agp textarea{padding:12px;min-height:84px;resize:vertical}
#tl-agp select{background-image:linear-gradient(45deg,transparent 50%,#a69ea3 50%),linear-gradient(135deg,#a69ea3 50%,transparent 50%);background-position:calc(100% - 18px) 21px,calc(100% - 13px) 21px;background-size:5px 5px;background-repeat:no-repeat;padding-right:34px}
#tl-agp input[type=date],#tl-agp input[type=time]{height:48px;line-height:48px;padding-top:0;padding-bottom:0;display:flex;align-items:center}
#tl-agp input::-webkit-date-and-time-value{text-align:left;margin:0;line-height:48px;min-height:48px}
#tl-agp input::-webkit-datetime-edit{padding:0;line-height:48px}
#tl-agp .sub{display:grid;gap:4px;font-size:12px;font-weight:600;color:#a69ea3;text-transform:none;letter-spacing:0;min-width:0}
#tl-agp input:focus,#tl-agp select:focus,#tl-agp textarea:focus{outline:2px solid #d71f30;outline-offset:1px}
#tl-agp .tipos{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
#tl-agp .tipos button{min-height:64px;border-radius:12px;border:1px solid #2f2a2e;background:#161317;color:#f2eef0;font:600 13px Barlow,sans-serif;display:grid;place-items:center;gap:2px;padding:6px 4px;cursor:pointer}
#tl-agp .tipos button span{font-size:22px;line-height:1}
#tl-agp .tipos button[aria-pressed=true]{border-color:#4da3ff;background:rgba(77,163,255,.15);color:#fff}
#tl-agp .two{display:grid;grid-template-columns:1.4fr 1fr;gap:10px}
#tl-agp .quick{display:flex;gap:6px;flex-wrap:wrap}
#tl-agp .quick button{height:34px;padding:0 12px;border-radius:17px;border:1px solid #2f2a2e;background:transparent;color:#a69ea3;font:600 13px Barlow,sans-serif;cursor:pointer}
#tl-agp .quick button[aria-pressed=true]{color:#fff;border-color:#f2eef0}
#tl-agp details{border:1px solid #2f2a2e;border-radius:12px;background:#161317}
#tl-agp summary{list-style:none;cursor:pointer;min-height:48px;display:flex;align-items:center;justify-content:space-between;padding:0 14px;font-weight:700}
#tl-agp summary::-webkit-details-marker{display:none}
#tl-agp summary::after{content:'＋';color:#a69ea3}
#tl-agp details[open] summary::after{content:'－'}
#tl-agp details .in{padding:0 14px 14px;display:grid;gap:12px}
#tl-agp details input:not([type=file]){background:#1b181c}
#tl-agp .file{display:flex;align-items:center;gap:10px;min-height:48px;border:1px dashed #4a4247;border-radius:12px;padding:0 12px;cursor:pointer;color:#f2eef0;font-weight:600}
#tl-agp .file input{position:absolute;opacity:0;width:1px;height:1px}
#tl-agp .file .nm{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#tl-agp .file .rm{border:0;background:none;color:#ff8a94;font-size:18px;width:36px;height:36px;cursor:pointer}
#tl-agp footer{padding:12px 18px calc(12px + env(safe-area-inset-bottom));border-top:1px solid #2f2a2e;display:grid;gap:8px;background:#1b181c}
#tl-agp .ok{height:52px;border-radius:12px;border:0;background:#d71f30;color:#fff;font:800 16px Barlow,sans-serif;cursor:pointer}
#tl-agp .ok:disabled{opacity:.6}
#tl-agp .msg{min-height:18px;font-size:14px;text-align:center}
#tl-agp #tl-ag-prox{gap:8px}
#tl-agp .day{color:#a69ea3;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;margin-top:4px}
#tl-agp .it{display:flex;align-items:center;gap:12px;background:#161317;border:1px solid #2f2a2e;border-left:4px solid #4da3ff;border-radius:12px;padding:10px 6px 10px 12px}
#tl-agp .it .ic{font-size:22px}
#tl-agp .it .tx{flex:1;min-width:0}
#tl-agp .it b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#tl-agp .it .mt{color:#a69ea3;font-size:13px}
#tl-agp .it .del{width:44px;height:44px;border:0;border-radius:10px;background:none;color:#ff8a94;font-size:18px;cursor:pointer;flex:none}
#tl-agp .empty{color:#a69ea3;text-align:center;padding:30px 0}
#tl-agp #tl-ag-hist{gap:8px}
#tl-agp #tl-ag-hist .it{border-left-color:#4a4247}
#tl-agp .it .ed{width:44px;height:44px;border:0;border-radius:10px;background:none;color:#f2eef0;font-size:17px;cursor:pointer;flex:none}
#tl-agp .cx{height:44px;border-radius:12px;border:1px solid #2f2a2e;background:transparent;color:#a69ea3;font:700 15px Barlow,sans-serif;cursor:pointer}
@media (max-width:640px){
  #tl-agb{height:44px;padding:0 14px;font-size:14px}
  #tl-agp{align-items:flex-end;padding:env(safe-area-inset-top) 0 0}
  #tl-agp .sh{width:100%;max-height:94%;height:94%;border-radius:20px 20px 0 0;border-bottom:0}
  #tl-agp header{padding-top:8px}
  #tl-agp header::before{content:'';width:40px;height:5px;border-radius:3px;background:#4a4247;justify-self:center}
  #tl-agp .tipos{grid-template-columns:repeat(4,1fr);gap:6px}
  #tl-agp .tipos button{min-height:58px;font-size:12px}
  #tl-agp .two{grid-template-columns:1fr 1fr}
}`;
  function agendaBtn() {
    if (document.getElementById('tl-agb')) return;
    if (!document.getElementById('tl-agcss')) { const st = document.createElement('style'); st.id = 'tl-agcss'; st.textContent = AGCSS; document.head.appendChild(st); }
    const b = document.createElement('button'); b.id = 'tl-agb'; b.innerHTML = '<span aria-hidden="true">📅</span><span class="tx">Agenda alumnos</span>'; b.setAttribute('aria-label', 'Agenda alumnos'); b.title = 'Agenda alumnos';
    b.onclick = abrirAgenda; document.body.appendChild(b);
    // al bajar leyendo se esconde para no tapar ejercicios; al subir vuelve como ícono chico
    let ya = window.scrollY, tk = false;
    window.addEventListener('scroll', () => { if (tk) return; tk = true; requestAnimationFrame(() => { const y = window.scrollY;
      b.classList.toggle('mini', y > 120); if (Math.abs(y - ya) > 6) { b.classList.toggle('fuera', y > ya && y > 120); ya = y; } tk = false; }); }, { passive: true });
  }
  const isoD = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const masDias = n => { const d = new Date(); d.setDate(d.getDate() + n); return isoD(d); };
  const diaLargo = f => { const t = new Date(f + 'T12:00:00'); const s = t.toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' });
    return f === masDias(0) ? 'Hoy · ' + s : f === masDias(1) ? 'Mañana · ' + s : s; };
  async function abrirAgenda(v0) {
    if (document.getElementById('tl-agp')) return;
    const iso = masDias(0);
    const p = document.createElement('div'); p.id = 'tl-agp';
    p.innerHTML = '<div class="sh"><div class="bd"><div class="empty">Cargando…</div></div></div>';
    document.body.appendChild(p); const prevOv = document.body.style.overflow; document.body.style.overflow = 'hidden';
    const cerrar = () => { p.remove(); document.body.style.overflow = prevOv; document.removeEventListener('keydown', onKey); };
    const onKey = e => { if (e.key === 'Escape') cerrar(); }; document.addEventListener('keydown', onKey);
    const { data: al } = await sb.from('alumnos').select('codigo,nombre,estado,fotos,inbody,medidas').order('nombre');
    const act = (al || []).filter(a => a.estado !== 'inactivo');
    const nom = Object.fromEntries((al || []).map(a => [a.codigo, a.nombre]));
    let tipo = 'Reunión', vista = 'nuevo', eventos = [], pasados = [], evPasadas = [], editId = null, editAdj = null, quitarAdj = false;
    p.innerHTML = `<div class="sh" role="dialog" aria-modal="true" aria-labelledby="tl-ag-h">
      <header><div class="hd"><h3 id="tl-ag-h">Agenda de alumnos</h3><button class="x" data-x="1" aria-label="Cerrar">✕</button></div>
        <div class="seg" role="tablist"><button role="tab" data-v="nuevo" aria-selected="true" id="tl-ag-tabn">＋ Nuevo</button><button role="tab" data-v="prox" aria-selected="false">Próximos <span id="tl-ag-n"></span></button><button role="tab" data-v="hist" aria-selected="false">Historial</button><button role="tab" data-v="fot" aria-selected="false">📋 Evaluaciones</button><button role="tab" data-v="msj" aria-selected="false">📣 Mensaje</button></div></header>
      <div class="bd" id="tl-ag-nuevo">
        <label class="lb">¿Para quién?<select id="tl-ag-al"><option value="">👥 Todos los alumnos</option>${act.map(a => `<option value="${escA(a.codigo)}">${escA(a.nombre)}</option>`).join('')}</select></label>
        <div class="lb">Tipo<div class="tipos">${TIPOS.map(t => `<button type="button" data-t="${t}" aria-pressed="${t === tipo}"><span>${TICO[t]}</span>${t}</button>`).join('')}</div></div>
        <div class="lb">Cuándo<div class="two"><label class="sub">Fecha<input id="tl-ag-fecha" type="date" value="${iso}"></label><label class="sub">Hora (opcional)<input id="tl-ag-hora" type="time"></label></div>
          <div class="quick"><button type="button" data-q="0" aria-pressed="true">Hoy</button><button type="button" data-q="1" aria-pressed="false">Mañana</button><button type="button" data-q="7" aria-pressed="false">En 1 semana</button><button type="button" data-q="h" aria-pressed="false">Sin hora</button></div></div>
        <label class="lb">Título<input id="tl-ag-tit" placeholder="${TEJ[tipo]}" autocomplete="off"></label>
        <label class="lb"><span>Detalle <small>(opcional)</small></span><textarea id="tl-ag-det" rows="3" placeholder="Qué traer, dónde, indicaciones…"></textarea></label>
        <details id="tl-ag-adj"><summary>📎 Adjuntar archivo o enlace</summary><div class="in">
          <div style="position:relative"><label class="file" for="tl-ag-file" style="padding-right:48px"><input id="tl-ag-file" type="file" accept="application/pdf,image/*"><span aria-hidden="true">📄</span><span class="nm" id="tl-ag-fn">Elegir PDF o imagen (máx. 15 MB)</span></label><button type="button" class="rm" id="tl-ag-rm" hidden aria-label="Quitar archivo" style="position:absolute;right:6px;top:50%;transform:translateY(-50%)">✕</button></div>
          <label class="lb"><span>Enlace <small>(Drive, Zoom, Meet, video)</small></span><input id="tl-ag-link" type="url" inputmode="url" placeholder="https://…" autocomplete="off"></label></div></details>
      </div>
      <div class="bd" id="tl-ag-prox" hidden></div>
      <div class="bd" id="tl-ag-hist" hidden></div>
      <div class="bd" id="tl-ag-fot" hidden></div>
      <div class="bd" id="tl-ag-msj" hidden>
        <div class="small" style="color:#a69ea3;font-size:14px">Un aviso para <b style="color:#f2eef0">todos tus alumnos</b>: les llega como notificación al teléfono y queda en su Inicio por 7 días.</div>
        <label class="lb"><span>Título <small>(opcional)</small></span><input id="tl-ms-tit" placeholder="Ej: Cambio de horario" maxlength="60" autocomplete="off"></label>
        <label class="lb">Mensaje<textarea id="tl-ms-txt" rows="4" maxlength="500" placeholder="Ej: Este lunes 18 el gimnasio abre a las 9:00 por el feriado 💪"></textarea></label>
        <div class="lb">¿Cuándo se envía?<div class="quick"><button type="button" data-mq="ya" aria-pressed="true">Ahora</button><button type="button" data-mq="prog" aria-pressed="false">Programar</button></div>
          <div class="two" id="tl-ms-cu" hidden><label class="sub">Fecha<input id="tl-ms-f" type="date"></label><label class="sub">Hora<input id="tl-ms-h" type="time" value="09:00"></label></div></div>
        <div class="msg" id="tl-ms-msg" role="status"></div>
        <button class="ok" id="tl-ms-ok" type="button">📣 Enviar a todos</button>
        <div id="tl-ms-lst"></div>
      </div>
      <footer id="tl-ag-foot"><div class="msg" id="tl-ag-msg" role="status"></div><button class="ok" id="tl-ag-ok">Guardar en la agenda</button><button class="cx" id="tl-ag-cx" type="button" hidden>Cancelar edición</button></footer></div>`;
    const $ = id => document.getElementById(id);
    const msg = (t, c) => { $('tl-ag-msg').style.color = c || '#6fd39a'; $('tl-ag-msg').textContent = t; };
    const marcaQuick = () => { const f = $('tl-ag-fecha').value; p.querySelectorAll('[data-q]').forEach(b => b.setAttribute('aria-pressed', b.dataset.q === 'h' ? String(!$('tl-ag-hora').value) : String(f === masDias(+b.dataset.q)))); };
    const item = e => `<div class="it"><span class="ic" aria-hidden="true">${TICO[e.tipo] || '📌'}</span><div class="tx"><b>${escA(e.titulo)}</b><div class="mt">${e.hora ? escA(e.hora.slice(0, 5)) : 'Todo el día'} · ${escA(e.alumno ? (nom[e.alumno] || e.alumno) : 'Todos')}${e.adjunto ? ' · 📎' : ''}${e.link ? ' · 🔗' : ''}</div></div><button class="ed" data-ed="${e.id}" aria-label="Editar ${escA(e.titulo)}">✏️</button><button class="del" data-del="${e.id}" data-adj="${escA(e.adjunto || '')}" aria-label="Borrar ${escA(e.titulo)}">🗑</button></div>`;
    const grupos = (lst, vacio) => { if (!lst.length) return '<div class="empty">' + vacio + '</div>';
      const g = {}, orden = []; lst.forEach(e => { if (!g[e.fecha]) { g[e.fecha] = []; orden.push(e.fecha); } g[e.fecha].push(e); });
      return orden.map(f => `<div class="day">${escA(diaLargo(f))}</div>` + g[f].map(item).join('')).join(''); };
    const pintar = () => {
      $('tl-ag-n').textContent = eventos.length ? '(' + eventos.length + ')' : '';
      $('tl-ag-prox').innerHTML = grupos(eventos, 'Nada agendado todavía.<br>Usa «＋ Nuevo» para agregar.');
      $('tl-ag-hist').innerHTML = grupos(pasados, 'Todavía no hay eventos pasados.');
    };
    /* ---------- evaluaciones de progreso: a quién le toca (InBody, medidas, fotos o evaluación agendada) ---------- */
    const FOTO_TIT = '📋 Evaluación de progreso', FOTO_DET = 'InBody, medidas y fotos (frente, perfil y espalda). Ven con ropa ajustada (top o peto y short) y sin comer 2 horas antes si puedes.';
    const esFoto = e => e.tipo === 'Evaluación';
    let semFoto = 4; try { semFoto = Number(localStorage.getItem('tl-fot-sem')) || 4; } catch (_) {}
    const ddmm = f => new Date(f + 'T12:00:00').toLocaleDateString('es-CL', { day: 'numeric', month: 'short' });
    const difD = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
    const sumD = (f, n) => { const d = new Date(f + 'T12:00:00'); d.setDate(d.getDate() + n); return isoD(d); };
    const estadoFotos = () => act.map(a => {
      const arr = x => Array.isArray(x) ? x : [];
      const fs = [...new Set([...arr(a.fotos).filter(x => x && x.f && (x.frente || x.perfil || x.espalda)).map(x => x.f), ...arr(a.inbody).filter(x => x && x.f).map(x => x.f),
        ...arr(a.medidas).filter(x => x && x.f).map(x => x.f), ...evPasadas.filter(e => e.alumno === a.codigo).map(e => e.fecha)])].sort();
      const ult = fs[fs.length - 1] || null, toca = ult ? sumD(ult, semFoto * 7) : null;
      const ag = eventos.filter(e => e.alumno === a.codigo && esFoto(e)).map(e => e.fecha).sort()[0] || null;
      const k = ag ? 3 : !ult ? 0 : toca <= sumD(iso, 3) ? 1 : 2; // 0 nunca evaluado · 1 le toca · 2 al día · 3 agendada
      return { a, ult, toca, ag, k, n: fs.length };
    }).sort((x, y) => x.k - y.k || String(x.toca || '').localeCompare(String(y.toca || '')) || x.a.nombre.localeCompare(y.a.nombre));
    const pintarFotos = () => { const L = estadoFotos(); const pend = L.filter(x => x.k <= 1);
      const fila = x => { const pl = x.k === 3 ? `<span class="pl b">📅 Agendada ${escA(ddmm(x.ag))}</span>` : x.k === 0 ? '<span class="pl r">Sin evaluación</span>'
          : x.k === 1 ? `<span class="pl a">Le toca${x.toca < iso ? ' · atrasada ' + difD(x.toca, iso) + ' días' : x.toca === iso ? ' hoy' : ' el ' + escA(ddmm(x.toca))}</span>` : `<span class="pl g">Al día · próxima ${escA(ddmm(x.toca))}</span>`;
        return `<div class="fo"><div class="tx"><b>${escA(x.a.nombre)}</b><div class="mt">${x.ult ? 'Última: ' + escA(ddmm(x.ult)) + ' · hace ' + difD(x.ult, iso) + ' días · ' + x.n + ' evaluación' + (x.n === 1 ? '' : 'es') : 'Nunca se ha evaluado'}</div>${pl}</div>${x.k === 3 ? '' : `<button class="ag" data-fag="${escA(x.a.codigo)}">Agendar</button>`}</div>`; };
      $('tl-ag-fot').innerHTML = `<div class="fres">
          <div class="lb">Cada cuánto toca evaluación<div class="quick">${[4, 6, 8, 12].map(n => `<button type="button" data-fsem="${n}" aria-pressed="${n === semFoto}">${n} semanas</button>`).join('')}</div></div>
          <div class="mt" style="color:#a69ea3;font-size:14px"><b style="color:#ffc861">${L.filter(x => x.k === 1).length}</b> les toca · <b style="color:#ff8a94">${L.filter(x => x.k === 0).length}</b> sin evaluar · <b style="color:#8cc4ff">${L.filter(x => x.k === 3).length}</b> agendadas</div>
          ${pend.length ? `<div class="two"><label class="sub">Agendar a todos para el<input id="tl-fot-f" type="date" value="${masDias(1)}" min="${iso}"></label><button type="button" class="ok" id="tl-fot-all" style="align-self:end">Agendar a ${pend.length}</button></div>` : ''}
        </div>${L.map(fila).join('') || '<div class="empty">No hay alumnos activos.</div>'}`; };
    const agendarFoto = code => { const x = estadoFotos().find(y => y.a.codigo === code); if (!x) return;
      salirEdicion(); $('tl-ag-al').value = code; setTipo('Evaluación');
      $('tl-ag-fecha').value = x.toca && x.toca > iso ? x.toca : masDias(1); $('tl-ag-hora').value = '';
      $('tl-ag-tit').value = FOTO_TIT; $('tl-ag-det').value = FOTO_DET; marcaQuick(); msg('Revisa la fecha y guarda. Le llega el aviso al alumno.');
      ver('nuevo'); $('tl-ag-fecha').focus(); };
    const agendarFotosTodos = async btn => { const pend = estadoFotos().filter(x => x.k <= 1); const f = $('tl-fot-f').value;
      if (!pend.length || !f) return; if (!confirm(`¿Agendar evaluación de progreso el ${diaLargo(f)} a ${pend.length} alumno${pend.length === 1 ? '' : 's'}? A cada uno le llega el aviso.`)) return;
      btn.disabled = true; btn.textContent = 'Agendando…';
      const { error } = await sb.from('eventos').insert(pend.map(x => ({ alumno: x.a.codigo, tipo: 'Evaluación', fecha: f, hora: null, titulo: FOTO_TIT, detalle: FOTO_DET })));
      if (error) { btn.disabled = false; btn.textContent = 'Agendar a ' + pend.length; alert('No se pudo agendar: ' + error.message); return; }
      await lista(); pintarFotos(); };
    /* ---------- mensajes grupales: ahora o programados ---------- */
    let msjProg = false;
    const fHora = t => { const d = new Date(t); return d.toLocaleDateString('es-CL', { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' + d.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' }); };
    const setMq = prog => { msjProg = prog; p.querySelectorAll('[data-mq]').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.mq === 'prog') === prog)));
      $('tl-ms-cu').hidden = !prog; if (prog && !$('tl-ms-f').value) $('tl-ms-f').value = masDias(1); $('tl-ms-ok').textContent = prog ? '🗓️ Programar envío' : '📣 Enviar a todos'; };
    const listaMsj = async () => {
      const { data } = await sb.from('mensajes').select('*').is('alumno', null).order('enviar_at', { ascending: false }).limit(30);
      const ms = data || [], prog = ms.filter(m => !m.enviado_at).reverse(), env = ms.filter(m => m.enviado_at).slice(0, 10);
      const it = (m, e) => `<div class="msj-it${e ? ' env' : ''}"><div class="tx"><b>${escA(m.titulo || 'Mensaje de tu profe')}</b><div class="mt">${e ? '✓ Enviado ' + escA(fHora(m.enviado_at)) : '🕒 Se envía ' + escA(fHora(m.enviar_at))}</div><p>${escA(m.cuerpo)}</p></div><button class="del" data-mdel="${m.id}" aria-label="${e ? 'Borrar mensaje' : 'Cancelar envío'}">✕</button></div>`;
      $('tl-ms-lst').innerHTML = (prog.length ? '<div class="day">Programados</div>' + prog.map(m => it(m, false)).join('') : '')
        + (env.length ? '<div class="day" style="margin-top:10px">Enviados</div>' + env.map(m => it(m, true)).join('') : '')
        || '<div class="empty" style="padding:14px 0">Aún no has enviado mensajes.</div>';
      $('tl-ms-lst').style.cssText = 'display:flex;flex-direction:column;gap:8px'; };
    const enviarMsj = async () => {
      const m = (t, c) => { $('tl-ms-msg').style.color = c || '#6fd39a'; $('tl-ms-msg').textContent = t; };
      const txt = $('tl-ms-txt').value.trim(), tit = $('tl-ms-tit').value.trim();
      if (!txt) { m('Escribe el mensaje.', '#ff8a94'); $('tl-ms-txt').focus(); return; }
      let cuando = new Date();
      if (msjProg) { const f = $('tl-ms-f').value, h = $('tl-ms-h').value || '09:00';
        if (!f) { m('Elige la fecha.', '#ff8a94'); return; }
        cuando = new Date(f + 'T' + h); if (cuando <= new Date()) { m('Esa hora ya pasó. Elige una más adelante.', '#ff8a94'); return; } }
      if (!msjProg && !confirm('¿Enviar este mensaje ahora a todos tus alumnos?')) return;
      const b = $('tl-ms-ok'); b.disabled = true;
      const { error } = await sb.from('mensajes').insert({ titulo: tit || null, cuerpo: txt, enviar_at: cuando.toISOString() });
      b.disabled = false;
      if (error) { m('No se pudo guardar: ' + error.message, '#ff8a94'); return; }
      $('tl-ms-txt').value = ''; $('tl-ms-tit').value = '';
      m(msjProg ? 'Programado ✓ Se enviará ' + fHora(cuando) + '.' : 'Enviado ✓ Les llega en unos segundos.'); setMq(false);
      setTimeout(listaMsj, msjProg ? 0 : 2500); listaMsj(); };
    const lista = async () => {
      const [a, b, c] = await Promise.all([
        sb.from('eventos').select('*').gte('fecha', iso).order('fecha').order('hora', { nullsFirst: true }).limit(60),
        sb.from('eventos').select('*').lt('fecha', iso).order('fecha', { ascending: false }).order('hora', { nullsFirst: true }).limit(100),
        sb.from('eventos').select('alumno,fecha,tipo').eq('tipo', 'Evaluación').lt('fecha', iso).limit(2000)]);
      eventos = a.data || []; pasados = b.data || []; evPasadas = c.data || []; pintar(); if (vista === 'fot') pintarFotos(); };
    const ver = v => { vista = v; p.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.v === v)));
      $('tl-ag-nuevo').hidden = v !== 'nuevo'; $('tl-ag-prox').hidden = v !== 'prox'; $('tl-ag-hist').hidden = v !== 'hist'; $('tl-ag-fot').hidden = v !== 'fot'; if (v === 'fot') pintarFotos(); $('tl-ag-msj').hidden = v !== 'msj'; if (v === 'msj') listaMsj(); $('tl-ag-foot').hidden = v !== 'nuevo'; };
    const conAdj = () => editAdj && !quitarAdj;
    const limpiarArchivo = () => { $('tl-ag-file').value = ''; $('tl-ag-fn').textContent = conAdj() ? '📎 Archivo actual (elige otro para reemplazarlo)' : 'Elegir PDF o imagen (máx. 15 MB)'; $('tl-ag-rm').hidden = !conAdj(); };
    const setTipo = t => { tipo = TIPOS.includes(t) ? t : 'Otro'; p.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === tipo))); $('tl-ag-tit').placeholder = TEJ[tipo]; };
    const salirEdicion = () => { editId = null; editAdj = null; quitarAdj = false;
      $('tl-ag-tit').value = ''; $('tl-ag-det').value = ''; $('tl-ag-link').value = ''; $('tl-ag-al').value = ''; $('tl-ag-adj').open = false; limpiarArchivo();
      $('tl-ag-ok').textContent = 'Guardar en la agenda'; $('tl-ag-tabn').textContent = '＋ Nuevo'; $('tl-ag-cx').hidden = true; };
    const editar = e => { editId = e.id; editAdj = e.adjunto || null; quitarAdj = false;
      const sel = $('tl-ag-al'); if (e.alumno && !sel.querySelector('option[value="' + CSS.escape(e.alumno) + '"]')) { const o = document.createElement('option'); o.value = e.alumno; o.textContent = nom[e.alumno] || e.alumno; sel.appendChild(o); }
      sel.value = e.alumno || ''; setTipo(e.tipo);
      $('tl-ag-fecha').value = e.fecha; $('tl-ag-hora').value = e.hora ? e.hora.slice(0, 5) : '';
      $('tl-ag-tit').value = e.titulo || ''; $('tl-ag-det').value = e.detalle || ''; $('tl-ag-link').value = e.link || '';
      $('tl-ag-adj').open = !!(e.adjunto || e.link); limpiarArchivo(); marcaQuick();
      $('tl-ag-ok').textContent = 'Guardar cambios'; $('tl-ag-tabn').textContent = '✏️ Editando'; $('tl-ag-cx').hidden = false; msg('');
      ver('nuevo'); $('tl-ag-tit').focus(); };
    $('tl-ag-file').onchange = () => { const f = $('tl-ag-file').files[0]; if (!f) return limpiarArchivo(); $('tl-ag-fn').textContent = f.name; $('tl-ag-rm').hidden = false; };
    $('tl-ag-cx').onclick = () => { salirEdicion(); msg(''); ver('prox'); };
    $('tl-ag-fecha').oninput = marcaQuick; $('tl-ag-hora').oninput = marcaQuick; marcaQuick();
    p.onclick = async ev => {
      if (ev.target === p || ev.target.closest('[data-x]')) return cerrar();
      const tv = ev.target.closest('[data-v]'); if (tv) return ver(tv.dataset.v);
      const tt = ev.target.closest('[data-t]'); if (tt) { setTipo(tt.dataset.t);
        if (tipo === 'Documento' || tipo === 'Nutrición') $('tl-ag-adj').open = true; return; }
      const q = ev.target.closest('[data-q]'); if (q) { if (q.dataset.q === 'h') $('tl-ag-hora').value = ''; else $('tl-ag-fecha').value = masDias(+q.dataset.q); marcaQuick(); return; }
      if (ev.target.closest('#tl-ag-rm')) { ev.preventDefault(); if (!$('tl-ag-file').files[0] && editAdj) quitarAdj = true; return limpiarArchivo(); }
      const mq = ev.target.closest('[data-mq]'); if (mq) { setMq(mq.dataset.mq === 'prog'); return; }
      if (ev.target.id === 'tl-ms-ok') { enviarMsj(); return; }
      const md = ev.target.closest('[data-mdel]'); if (md) { if (!confirm('¿Borrar este mensaje? Los alumnos dejarán de verlo en su Inicio.')) return;
        await sb.from('mensajes').delete().eq('id', md.dataset.mdel); listaMsj(); return; }
      const fsm = ev.target.closest('[data-fsem]'); if (fsm) { semFoto = Number(fsm.dataset.fsem); try { localStorage.setItem('tl-fot-sem', String(semFoto)); } catch (_) {} pintarFotos(); return; }
      const fag = ev.target.closest('[data-fag]'); if (fag) { agendarFoto(fag.dataset.fag); return; }
      if (ev.target.id === 'tl-fot-all') { agendarFotosTodos(ev.target); return; }
      const ed = ev.target.closest('[data-ed]'); if (ed) { const e = eventos.concat(pasados).find(x => String(x.id) === ed.dataset.ed); if (e) editar(e); return; }
      const d = ev.target.closest('[data-del]'); if (d) { if (!confirm('¿Borrar este evento de la agenda?')) return;
        await sb.from('eventos').delete().eq('id', d.dataset.del); if (d.dataset.adj) await sb.storage.from('fotos').remove([d.dataset.adj]); if (String(editId) === d.dataset.del) salirEdicion(); lista(); return; }
      if (ev.target.closest('#tl-ag-ok')) {
        const v = id => $(id).value.trim(); const ok = $('tl-ag-ok');
        if (!v('tl-ag-tit')) { msg('Ponle un título al evento.', '#ff8a94'); $('tl-ag-tit').focus(); return; }
        if (!v('tl-ag-fecha')) { msg('Elige la fecha.', '#ff8a94'); return; }
        let link = v('tl-ag-link'); if (link && !/^https?:\/\//i.test(link)) link = 'https://' + link;
        const f = $('tl-ag-file').files[0]; let adjunto = null; ok.disabled = true;
        try {
          if (f) { if (f.size > 15 * 1024 * 1024) { msg('El archivo pesa más de 15 MB.', '#ff8a94'); return; }
            const ext = f.type === 'application/pdf' ? 'pdf' : (f.type.split('/')[1] || 'jpg').replace('jpeg', 'jpg');
            adjunto = 'docs/' + crypto.randomUUID() + '.' + ext; msg('Subiendo archivo…', '#a69ea3');
            const up = await sb.storage.from('fotos').upload(adjunto, f, { contentType: f.type });
            if (up.error) { msg('No se pudo subir el archivo: ' + up.error.message, '#ff8a94'); return; } }
          msg('Guardando…', '#a69ea3');
          const fila = { alumno: v('tl-ag-al') || null, tipo, fecha: v('tl-ag-fecha'), hora: v('tl-ag-hora') || null, titulo: v('tl-ag-tit'), detalle: v('tl-ag-det') || null, link: link || null };
          if (editId) {
            const viejo = editAdj; fila.adjunto = adjunto || (quitarAdj ? null : viejo);
            const { data: upd, error: e1 } = await sb.from('eventos').update(fila).eq('id', editId).select('id');
            const error = e1 || (!(upd || []).length ? { message: 'no hay permiso para editar o el evento ya no existe' } : null);
            if (error) { if (adjunto) await sb.storage.from('fotos').remove([adjunto]); msg('No se pudo guardar: ' + error.message, '#ff8a94'); return; }
            if (viejo && fila.adjunto !== viejo) await sb.storage.from('fotos').remove([viejo]);
            salirEdicion(); msg('Cambios guardados ✓'); lista(); return;
          }
          fila.adjunto = adjunto;
          const { error } = await sb.from('eventos').insert(fila);
          if (error) { msg('No se pudo guardar: ' + error.message, '#ff8a94'); return; }
          const para = v('tl-ag-al') ? (nom[v('tl-ag-al')] || '').split(' ')[0] : 'todos';
          msg('Guardado ✓ Ya aparece en la agenda de ' + para + '.');
          $('tl-ag-tit').value = ''; $('tl-ag-det').value = ''; $('tl-ag-link').value = ''; limpiarArchivo(); $('tl-ag-adj').open = false; lista();
        } finally { ok.disabled = false; }
      }
    };
    if (typeof v0 === 'string' && ['prox', 'hist', 'fot', 'msj'].includes(v0)) ver(v0);
    lista();
  }
  window.tlAbrirAgenda = v => abrirAgenda(v);

  /* ---------- acceso de cada alumno a su app (ficha) ---------- */
  async function pintarAcceso(el) {
    const code = el.dataset.tlAcceso; el.dataset.done = '1';
    const { data: a } = await sb.from('alumnos').select('acceso,user_id,email').eq('codigo', code).maybeSingle(); if (!a) return;
    const on = a.acceso !== false;
    const est = !on ? '🔒 Sin acceso a la app' : a.user_id ? '📱 Usa la app' : a.email ? '📱 Con acceso · aún no entra' : '📱 Con acceso · falta su correo en Datos';
    el.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 12px;border:1px solid var(--line,#2f2a2e);border-radius:10px;font-size:14px"><span>${est}</span><button type="button" data-tl-acc="${on ? 'off' : 'on'}" style="min-height:36px;padding:0 12px;border-radius:8px;border:1px solid ${on ? '#ff8a94' : '#17804a'};background:transparent;color:${on ? '#ff8a94' : '#6fd39a'};font:600 14px Barlow,sans-serif;cursor:pointer">${on ? 'Quitar acceso' : 'Dar acceso'}</button></div>`;
    el.querySelector('[data-tl-acc]').onclick = async ev => { const btn = ev.currentTarget, v = btn.dataset.tlAcc === 'on';
      if (!v && !confirm('¿Quitar el acceso a la app? Se cerrará su sesión y no podrá entrar hasta que le des acceso de nuevo. Sus datos se mantienen.')) return;
      btn.disabled = true; const { error } = await sb.rpc('set_acceso', { p_codigo: code, p_on: v });
      if (error) { alert('No se pudo cambiar: ' + error.message); btn.disabled = false; return; } pintarAcceso(el); };
  }
  new MutationObserver(() => document.querySelectorAll('[data-tl-acceso]:not([data-done])').forEach(pintarAcceso)).observe(document.documentElement, { childList: true, subtree: true });

  /* ---------- agenda libre (alumnos por turnos): sin horario fijo, agendan ellos mismos sus clases del plan ---------- */
  async function pintarFlex(el) {
    const code = el.dataset.tlFlex; el.dataset.done = '1';
    const { data: a } = await sb.from('alumnos').select('flex,bloques').eq('codigo', code).maybeSingle(); if (!a) return;
    const on = !!a.flex;
    el.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 12px;border:1px solid ${on ? '#f2b44f' : 'var(--line,#2f2a2e)'};border-radius:10px;font-size:14px"><span>${on ? '📅 <b>Agenda libre</b> · agenda sus clases desde su app' : '🗓 Horario fijo'}</span><button type="button" data-tl-fx="${on ? 'off' : 'on'}" style="min-height:36px;padding:0 12px;border-radius:8px;border:1px solid ${on ? 'var(--line,#2f2a2e)' : '#f2b44f'};background:transparent;color:${on ? 'inherit' : '#f2b44f'};font:600 14px Barlow,sans-serif;cursor:pointer">${on ? 'Volver a horario fijo' : 'Activar agenda libre (por turnos)'}</button></div>`;
    el.querySelector('[data-tl-fx]').onclick = async ev => { const btn = ev.currentTarget, v = btn.dataset.tlFx === 'on';
      if (v && !confirm('¿Activar agenda libre?\n\nSe quita su horario fijo y ella agenda sus clases desde la app hasta completar las clases de su plan. Las clases ya agendadas o registradas se mantienen.')) return;
      if (!v && !confirm('¿Volver a horario fijo? Después asígnale sus bloques en la ficha. Las clases que ya agendó se mantienen.')) return;
      btn.disabled = true; const { error } = await sb.from('alumnos').update(v ? { flex: true, bloques: [] } : { flex: false }).eq('codigo', code);
      if (error) { alert('No se pudo cambiar: ' + error.message); btn.disabled = false; return; } pintarFlex(el); };
  }
  new MutationObserver(() => document.querySelectorAll('[data-tl-flex]:not([data-done])').forEach(pintarFlex)).observe(document.documentElement, { childList: true, subtree: true });

  /* ---------- alumno online: asesoría a distancia; entrena por su cuenta con la rutina de la app, sin bloques ni cupos ---------- */
  const DOL = [['lun', 'L'], ['mar', 'M'], ['mie', 'X'], ['jue', 'J'], ['vie', 'V'], ['sab', 'S'], ['dom', 'D']];
  async function pintarOnline(el) {
    const code = el.dataset.tlOnline; el.dataset.done = '1';
    const { data: a } = await sb.from('alumnos').select('online,dias_online,bloques,flex,modo_prev').eq('codigo', code).maybeSingle(); if (!a) return;
    const on = !!a.online, dias = a.dias_online || [];
    const chip = (k, l) => `<button type="button" data-tl-od="${k}" aria-pressed="${dias.includes(k)}" aria-label="${k}" style="min-width:38px;min-height:36px;border-radius:999px;border:1px solid ${dias.includes(k) ? '#4da3ff' : 'var(--line,#2f2a2e)'};background:${dias.includes(k) ? '#4da3ff' : 'transparent'};color:${dias.includes(k) ? '#0e0c0f' : 'inherit'};font:700 14px Barlow,sans-serif;cursor:pointer">${l}</button>`;
    el.innerHTML = `<div style="display:grid;gap:8px;padding:8px 12px;border:1px solid ${on ? '#4da3ff' : 'var(--line,#2f2a2e)'};border-radius:10px;font-size:14px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><span>${on ? '🌐 <b>Alumno online</b> · entrena por su cuenta con la rutina de la app' : '🏋️ Presencial'}</span><button type="button" data-tl-on="${on ? 'off' : 'on'}" style="min-height:36px;padding:0 12px;border-radius:8px;border:1px solid ${on ? 'var(--line,#2f2a2e)' : '#4da3ff'};background:transparent;color:${on ? 'inherit' : '#4da3ff'};font:600 14px Barlow,sans-serif;cursor:pointer">${on ? 'Volver a presencial' : 'Activar modo online'}</button></div>
      ${on ? `<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"><span style="color:var(--muted,#a69ea3);font-size:13px;margin-right:4px">Días sugeridos</span>${DOL.map(([k, l]) => chip(k, l)).join('')}</div><div style="color:var(--muted,#a69ea3);font-size:12px">Los días online no tienen hora ni cupo. Si además viene a Titanium, márcale esos bloques en «Horario fijo» (ocupan cupo, sin recuperaciones).</div>` : ''}</div>`;
    el.querySelector('[data-tl-on]').onclick = async ev => { const btn = ev.currentTarget, v = btn.dataset.tlOn === 'on';
      const prev = a.modo_prev || {}, tenia = (a.bloques || []).length || a.flex;
      if (v && !confirm('¿Activar modo online?\n\nEntrena por su cuenta con la rutina de la app y paga su plan mensual sin número de clases. Si viene a Titanium (ej. 06:00), después márcale esos bloques en «Horario fijo»: ahí sí ocupa cupo y aparece en «Clase de hoy», sin recuperaciones.' + (tenia ? '\n\nSu horario presencial queda guardado y vuelve tal cual si lo pasas de nuevo a presencial.' : ''))) return;
      if (!v && !confirm('¿Volver a presencial?' + ((prev.bloques || []).length || prev.flex ? '\n\nRecupera su horario de antes.' : '\n\nAsígnale sus bloques en la ficha.') + ' Sus días online y sus sesiones quedan guardados por si vuelve a online.')) return;
      // al pasar a online se respalda el horario presencial; al volver se restaura tal cual (los días online también se guardan)
      btn.disabled = true; const { error } = await sb.from('alumnos').update(v
        ? { online: true, flex: false, bloques: [], modo_prev: { bloques: a.bloques || [], flex: !!a.flex }, dias_online: dias.length ? dias : ['lun', 'mar', 'mie', 'jue'] }
        : { online: false, bloques: (prev.bloques || []).length ? prev.bloques : (a.bloques || []), flex: !!prev.flex, modo_prev: null }).eq('codigo', code);
      if (error) { alert('No se pudo cambiar: ' + error.message); btn.disabled = false; return; } pintarOnline(el); };
    el.querySelectorAll('[data-tl-od]').forEach(b => b.onclick = async () => { const k = b.dataset.tlOd;
      const nuevo = dias.includes(k) ? dias.filter(x => x !== k) : DOL.map(([x]) => x).filter(x => x === k || dias.includes(x));
      b.disabled = true; const { error } = await sb.from('alumnos').update({ dias_online: nuevo }).eq('codigo', code);
      if (error) { alert('No se pudo guardar: ' + error.message); b.disabled = false; return; } pintarOnline(el); });
  }
  new MutationObserver(() => document.querySelectorAll('[data-tl-online]:not([data-done])').forEach(pintarOnline)).observe(document.documentElement, { childList: true, subtree: true });

  /* ---------- asesoría online · inicio (Fase 2): ve lo que completó el alumno y registra su evaluación ---------- */
  const ONB_TESTS = [['sq', 'Sentadilla brazos arriba'], ['bisagra', 'Bisagra de cadera'], ['flex', 'Flexión de brazos'], ['zancada', 'Zancada'], ['hombro', 'Movilidad de hombro']];
  const ONB_PER = [['brazo', 'Brazo'], ['pecho', 'Pecho'], ['cintura', 'Cintura'], ['cadera', 'Cadera'], ['muslo', 'Muslo'], ['pant', 'Pantorrilla']];
  const ONB_FIS = [['flex', 'Flexiones máx', 'reps'], ['plancha', 'Plancha', 'seg'], ['sent', 'Sentadillas 60 s', 'reps'], ['airbike', 'AirBike 2 min', 'cal']];
  const ONB_LUG = { titanium: 'Titanium 06:00', gym: 'Otro gimnasio', casa: 'Casa' };
  const ONB_DL = { lun: 'L', mar: 'M', mie: 'X', jue: 'J', vie: 'V', sab: 'S', dom: 'D' };
  const onbEsc = x => String(x == null ? '' : x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const onbHoy = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago' }).format(new Date());
  const onbF = s => { if (!s) return '—'; const [y, m, d] = String(s).slice(0, 10).split('-'); return `${Number(d)}-${m}-${y}`; };
  const onbBtn = 'min-height:34px;padding:0 10px;border-radius:8px;border:1px solid var(--line,#2f2a2e);background:transparent;color:inherit;font:600 13px Barlow,sans-serif;cursor:pointer';
  const onbIn = 'height:36px;border-radius:8px;border:1px solid var(--line,#2f2a2e);background:var(--sunk,#1b181c);color:inherit;padding:0 8px;font:500 14px Barlow,sans-serif;width:100%';
  window.tlOnbPasos = (a, ev) => { const p = a?.perfil?.onl || {}, e = ev || a?.evalOnline || {}; const t = p.tests || {};
    const nT = ONB_TESTS.filter(([k]) => t[k]).length;
    return [['Ficha', !!a?.perfil?.ficha?.fecha], ['Términos', (p.terminos?.v || 0) >= 1], ['Fotos', (a?.fotos || []).some(x => x.frente && x.perfil && x.espalda)],
      [`Tests ${nT}/5`, nT === 5], ['InBody', (a?.inbody || []).length > 0], ['Perímetros', (e.perim || []).length > 0], ['Test físico', (e.fisico || []).length > 0]]; };
  async function pintarOnb(el) {
    const code = el.dataset.tlOnb; el.dataset.done = '1';
    const [{ data: a }, { data: oc }] = await Promise.all([sb.from('alumnos').select('online,perfil,eval_online,fotos,inbody,bloques').eq('codigo', code).maybeSingle(), sb.from('online_cfg').select('data').eq('id', 1).maybeSingle()]);
    if (!a || !a.online) { el.innerHTML = ''; return; }
    const p = a.perfil?.onl || {}, e = a.eval_online || {}, demos = oc?.data?.demos || {}, tests = p.tests || {}, evt = e.tests || {};
    const pasos = window.tlOnbPasos(a, e); const n = pasos.filter(x => x[1]).length;
    const ult = arr => (arr || []).slice().sort((x, y) => String(x.f).localeCompare(String(y.f))).pop();
    const sem = (k, s) => [['v', '🟢'], ['a', '🟡'], ['r', '🔴']].map(([v, ic]) => `<button type="button" data-onb-sem="${k}" data-v="${v}" aria-pressed="${s === v}" style="${onbBtn};min-width:40px;${s === v ? 'border-color:#d71f30;background:rgba(215,31,48,.15)' : ''}">${ic}</button>`).join('');
    const hist = (arr, cols) => (arr || []).slice().sort((x, y) => String(y.f).localeCompare(String(x.f))).slice(0, 4).map(r => `<div style="display:flex;gap:8px;align-items:center;font-size:13px;color:var(--muted,#a69ea3)"><b style="color:inherit;min-width:78px">${onbF(r.f)}</b><span style="flex:1">${cols.filter(([k]) => r[k] != null).map(([k, l, u]) => l + ' ' + String(r[k]).replace('.', ',') + ' ' + (u || 'cm')).join(' · ')}</span></div>`).join('');
    const per0 = ult(e.perim) || {};
    el.innerHTML = `<div style="display:grid;gap:12px;font-size:14px">
      <div style="display:flex;gap:6px;flex-wrap:wrap">${pasos.map(([l, ok]) => `<span style="padding:3px 9px;border-radius:999px;font-size:12px;font-weight:700;border:1px solid ${ok ? '#1f7a4d' : 'var(--line,#2f2a2e)'};color:${ok ? '#5fd39a' : 'var(--muted,#a69ea3)'}">${ok ? '✓' : '○'} ${onbEsc(l)}</span>`).join('')}<span style="font-size:12px;color:var(--muted,#a69ea3);align-self:center">${n}/${pasos.length}</span></div>
      <div style="display:grid;gap:4px"><b>📍 Dónde entrena</b>
        <div>${onbEsc((p.lugares || []).map(k => ONB_LUG[k] || k).join(' · ') || 'Aún no lo completa')}${p.min ? ' · ' + p.min + ' min por sesión' : ''}</div>
        ${(p.lugares || []).includes('gym') ? `<div style="color:var(--muted,#a69ea3);font-size:13px">${onbEsc(p.gymNombre || 'Otro gimnasio')}: ${onbEsc((p.diasGym || []).map(d => ONB_DL[d] || d).join(' '))} · ${onbEsc((p.equipo || []).join(', ') || 'sin equipo marcado')}${p.mancMax ? ' · mancuernas hasta ' + p.mancMax + ' kg' : ''}</div>` : ''}
        <div style="color:var(--muted,#a69ea3);font-size:13px">📄 Términos: ${p.terminos ? 'aceptados el ' + onbEsc(p.terminos.f) + ' (v' + p.terminos.v + ')' : 'pendientes'} · 📸 Fotos en redes: ${p.redes === true ? '<b style="color:#5fd39a">sí autoriza</b>' : p.redes === false ? 'no autoriza' : '—'}</div></div>
      <div style="display:grid;gap:8px"><b>🎥 Tests de movimiento</b><div style="color:var(--muted,#a69ea3);font-size:12px">Te llegan por WhatsApp. Califica con el semáforo y deja una nota corta: el alumno la ve en su app.</div>
        ${ONB_TESTS.map(([k, l]) => { const t = tests[k], c = evt[k] || {};
          return `<div style="display:grid;gap:6px;padding:8px 10px;border:1px solid var(--line,#2f2a2e);border-radius:10px">
            <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap"><span><b>${onbEsc(l)}</b> <span style="color:${t ? '#5fd39a' : 'var(--muted,#a69ea3)'};font-size:12px">${t ? 'enviado ' + onbF(t.f) : 'no enviado'}</span>${t?.link ? ` · <a href="${onbEsc(t.link)}" target="_blank" rel="noopener" style="color:#7cc0ff">ver video</a>` : ''}</span><span style="display:flex;gap:4px">${sem(k, c.s)}</span></div>
            <input data-onb-nota="${k}" maxlength="200" placeholder="Nota para el alumno (opcional)" value="${onbEsc(c.n || '')}" style="${onbIn}"></div>`; }).join('')}</div>
      ${(() => { const hoy = onbHoy(); const dt = new Date(hoy + 'T12:00:00'); dt.setDate(dt.getDate() - ((dt.getDay() + 6) % 7)); const lun = dt.toISOString().slice(0, 10);
        const cs = (p.corr || []).slice().reverse(); const sem = cs.filter(x => x.f >= lun);
        return `<div style="display:grid;gap:4px"><b>📲 Correcciones de técnica · ${sem.length}/2 esta semana</b>${cs.length ? cs.slice(0, 6).map(x => `<div style="font-size:13px;color:${x.f >= lun ? 'inherit' : 'var(--muted,#a69ea3)'}">${onbF(x.f)} · ${onbEsc(x.ej)}</div>`).join('') : '<div style="font-size:13px;color:var(--muted,#a69ea3)">Aún no pide correcciones. Los videos te llegan por WhatsApp.</div>'}</div>`; })()}
      <div style="display:grid;gap:8px"><b>📏 Perímetros (cm)</b>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">${ONB_PER.map(([k, l]) => `<label style="display:grid;gap:3px;font-size:12px;color:var(--muted,#a69ea3)">${l}<input type="number" inputmode="decimal" step="0.1" min="10" max="200" data-onb-per="${k}" placeholder="${per0[k] != null ? String(per0[k]).replace('.', ',') : ''}" style="${onbIn}"></label>`).join('')}</div>
        <div style="display:flex;gap:6px;align-items:center"><input type="date" data-onb-perf value="${onbHoy()}" style="${onbIn};max-width:170px"><button type="button" data-onb-save="perim" style="${onbBtn};border-color:#d71f30;color:#fff;background:#d71f30">Guardar perímetros</button></div>
        ${hist(e.perim, ONB_PER)}</div>
      <div style="display:grid;gap:8px"><b>💪 Test de condición física</b>
        <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px">${ONB_FIS.map(([k, l, u]) => `<label style="display:grid;gap:3px;font-size:12px;color:var(--muted,#a69ea3)">${l} (${u})<input type="number" inputmode="numeric" min="0" max="999" data-onb-fis="${k}" style="${onbIn}"></label>`).join('')}</div>
        <div style="display:flex;gap:6px;align-items:center"><input type="date" data-onb-fisf value="${onbHoy()}" style="${onbIn};max-width:170px"><button type="button" data-onb-save="fisico" style="${onbBtn};border-color:#d71f30;color:#fff;background:#d71f30">Guardar test</button></div>
        ${hist(e.fisico, ONB_FIS)}</div>
      <details><summary style="cursor:pointer;font-weight:700">▶ Videos demo de los tests (YouTube) · ${ONB_TESTS.filter(([k]) => demos[k]).length}/5</summary>
        <div style="display:grid;gap:6px;margin-top:8px"><div style="color:var(--muted,#a69ea3);font-size:12px">Pega el link de YouTube (puede ser «no listado»). Es el mismo para todos tus alumnos online y no ocupa espacio en la app.</div>
        ${ONB_TESTS.map(([k, l]) => `<label style="display:grid;gap:3px;font-size:12px;color:var(--muted,#a69ea3)">${l}<input type="url" data-onb-demo="${k}" placeholder="https://youtu.be/…" value="${onbEsc(demos[k] || '')}" style="${onbIn}"></label>`).join('')}
        <button type="button" data-onb-save="demos" style="${onbBtn}">Guardar links</button></div></details>
    </div>`;
    const guardarEval = async cambios => { const { data: cur } = await sb.from('alumnos').select('eval_online').eq('codigo', code).maybeSingle();
      const nuevo = Object.assign({}, cur?.eval_online || {}, cambios(cur?.eval_online || {}));
      const { error } = await sb.from('alumnos').update({ eval_online: nuevo }).eq('codigo', code); if (error) { alert('No se pudo guardar: ' + error.message); return false; } return true; };
    el.querySelectorAll('[data-onb-sem]').forEach(b => b.onclick = async () => { const k = b.dataset.onbSem, v = b.dataset.v; b.disabled = true;
      if (await guardarEval(cur => { const t = Object.assign({}, cur.tests || {}); const x = Object.assign({}, t[k] || {}); x.s = x.s === v ? null : v; x.f = onbHoy(); t[k] = x; return { tests: t }; })) pintarOnb(el); else b.disabled = false; });
    el.querySelectorAll('[data-onb-nota]').forEach(i => i.onchange = async () => { const k = i.dataset.onbNota, v = i.value.trim();
      if (await guardarEval(cur => { const t = Object.assign({}, cur.tests || {}); t[k] = Object.assign({}, t[k] || {}, { n: v || null }); return { tests: t }; })) { i.style.borderColor = '#1f7a4d'; } });
    el.querySelectorAll('[data-onb-save]').forEach(b => b.onclick = async () => { const tipo = b.dataset.onbSave;
      if (tipo === 'demos') { const d = {}; let malo = '';
        el.querySelectorAll('[data-onb-demo]').forEach(i => { const v = i.value.trim(); if (!v) return; if (!/^https:\/\//.test(v)) malo = v; d[i.dataset.onbDemo] = v; });
        if (malo) { alert('El link debe empezar con https:// (cópialo desde YouTube › Compartir).'); return; }
        b.disabled = true; const { data: cur } = await sb.from('online_cfg').select('data').eq('id', 1).maybeSingle();
        const { error } = await sb.from('online_cfg').upsert({ id: 1, data: Object.assign({}, cur?.data || {}, { demos: d }), updated_at: new Date().toISOString() });
        if (error) { alert('No se pudo guardar: ' + error.message); b.disabled = false; return; } pintarOnb(el); return; }
      const sel = tipo === 'perim' ? '[data-onb-per]' : '[data-onb-fis]'; const f = el.querySelector(tipo === 'perim' ? '[data-onb-perf]' : '[data-onb-fisf]').value || onbHoy();
      const fila = { f }; let alguno = false;
      el.querySelectorAll(sel).forEach(i => { const v = Number(String(i.value).replace(',', '.')); if (i.value !== '' && !isNaN(v)) { fila[i.dataset.onbPer || i.dataset.onbFis] = v; alguno = true; } });
      if (!alguno) { alert('Ingresa al menos un valor.'); return; }
      b.disabled = true;
      if (await guardarEval(cur => ({ [tipo]: (cur[tipo] || []).filter(r => r.f !== f).concat(fila) }))) pintarOnb(el); else b.disabled = false; });
  }
  new MutationObserver(() => document.querySelectorAll('[data-tl-onb]:not([data-done])').forEach(pintarOnb)).observe(document.documentElement, { childList: true, subtree: true });

  /* ---------- respaldo: descarga todos los datos en un archivo ---------- */
  const BK = 'tl-respaldo';
  const bkDias = () => { try { const t = Number(localStorage.getItem(BK)); return t ? (Date.now() - t) / 864e5 : Infinity; } catch (e) { return Infinity; } };
  function respaldoBtn() {
    if (document.getElementById('tl-bk')) return;
    const b = document.createElement('button'); b.id = 'tl-bk'; b.title = 'Descargar respaldo'; b.setAttribute('aria-label', 'Descargar respaldo de datos');
    // solo se muestra en «Más» (no ensucia Hoy ni las demás pantallas), como un botón más del panel
    b.style.cssText = 'display:none;margin:4px auto calc(96px + env(safe-area-inset-bottom));min-height:48px;padding:0 20px;border-radius:12px;border:1px solid #2f2729;background:#1a1617;color:#f4f1f2;font:600 15px Barlow,system-ui,sans-serif;cursor:pointer';
    const mostrar = () => { const v = document.getElementById('view'); const f = v && v.firstElementChild; const ok = f && !(v.children.length === 1 && f.matches('div.empty, div.notice'));
      b.style.display = ok && (location.hash === '#mas' || location.hash === '#registro') ? 'block' : 'none'; if (!ok) setTimeout(mostrar, 400); };
    setTimeout(mostrar, 400); window.addEventListener('hashchange', () => setTimeout(mostrar, 50));
    const pintar = () => { const d = bkDias(); b.textContent = '💾 Descargar respaldo de datos · ' + (d === Infinity ? 'nunca descargado' : 'último hace ' + Math.floor(d) + ' día(s)'); b.style.borderColor = d > 30 ? '#d71f30' : '#2f2729'; };
    b.onclick = async () => {
      if (b.disabled) return; const d = bkDias();
      if (!confirm('¿Descargar un respaldo con todos los datos de Titanium?\n\n' + (d === Infinity ? 'Nunca has descargado uno.' : 'Último respaldo: hace ' + Math.floor(d) + ' día(s).') + '\n\nGuarda el archivo en un lugar seguro (iCloud, Drive o tu computador).')) return;
      b.disabled = true; b.textContent = '⏳ Preparando respaldo…';
      try {
        const out = { app: 'Titanium Sport', fecha: new Date().toISOString(), tablas: {} };
        for (const t of ['alumnos', 'planes', 'clases', 'rutinas', 'eventos', 'solicitudes', 'config', 'coaches', 'confirmaciones', 'mensajes']) {
          const rows = []; for (let i = 0; ; i += 1000) { const { data, error } = await sb.from(t).select('*').range(i, i + 999); if (error) throw new Error(t + ': ' + error.message); rows.push(...data); if (data.length < 1000) break; }
          out.tablas[t] = rows;
        }
        const f = new Date(); const nom = 'titanium-respaldo-' + f.getFullYear() + '-' + String(f.getMonth() + 1).padStart(2, '0') + '-' + String(f.getDate()).padStart(2, '0') + '.json';
        const blob = new Blob([JSON.stringify(out, null, 1)], { type: 'application/json' });
        const file = new File([blob], nom, { type: 'application/json' });
        const bajar = () => { const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = nom; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); };
        let ok = false; if (navigator.canShare && navigator.canShare({ files: [file] }) && /iP(hone|ad)|Android/.test(navigator.userAgent)) { ok = await navigator.share({ files: [file], title: nom }).then(() => true, e => e && e.name === 'AbortError'); }
        if (!ok) bajar();
        try { localStorage.setItem(BK, String(Date.now())); } catch (e) {}
        alert('Respaldo listo ✓\n' + Object.entries(out.tablas).map(([k, v]) => k + ': ' + v.length).join(' · ') + '\n\nLas fotos y documentos siguen guardados en Supabase.');
      } catch (e) { alert('No se pudo crear el respaldo: ' + e.message); }
      b.disabled = false; pintar();
    };
    pintar(); document.body.appendChild(b);
  }

  let ready = null;
  async function boot() {
    const s = await ensureSession();
    const { data: esCoach, error: eC } = await sb.rpc('is_coach');
    if (!esCoach && !eC) { location.replace('alumno.html' + location.search); return new Promise(() => {}); }
    const hide = document.getElementById('tl-hide'); if (hide) hide.remove();
    solicitudes(); agendaBtn(); respaldoBtn(); sb.channel('tl-sol').on('postgres_changes', { event: '*', schema: 'public', table: 'solicitudes' }, () => solicitudes()).subscribe();
    return s;
  }
  window.claude = {
    use: async name => { ready = ready || boot(); await ready;
      if (name === 'db') return db; if (name === 'downloads') return downloads; if (name === 'assets') return assets; return null; },
  };
})();
