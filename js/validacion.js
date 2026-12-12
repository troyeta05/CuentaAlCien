/*
 * CuentaAlCien: reglas de validación (zero trust).
 * Ningún dato se usa sin revisarlo: lo que escribe el usuario, lo que se lee de datos.json,
 * lo que se importa de un respaldo y lo que recibe el servidor pasan por estas mismas reglas.
 * Este archivo lo usan la página (window.Validacion) y el servidor (require).
 */
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabrica();
  else raiz.Validacion = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---------- Listas de opciones permitidas ---------- */
  const LISTAS = {
    MARCAS: { Creality: ['K1 Max', 'K1', 'K1C', 'K1 SE', 'K2 Plus', 'Hi', 'Ender-3 V3', 'Ender-3 V3 KE', 'Ender-3 V3 SE', 'Ender-3 V2', 'Ender-5 S1', 'CR-10 SE', 'Otra'] },
    USO: ['Secadora de filamento', 'Sistema multimaterial', 'Unidora de filamento', 'Otro equipo de impresión'],
    AM: ['Trituradora de filamento', 'Máquina de reciclaje de filamento', 'Kit de mantenimiento', 'Minitaladro / multiherramienta', 'Lijas y abrasivos', 'Otra herramienta'],
    UNIDADES: ['ml', 'g', 'pzas', 'hojas', 'm'],
    MATERIALES: ['PLA', 'PLA+', 'PLA Silk', 'PETG', 'ABS', 'ASA', 'TPU', 'PA / Nylon', 'PC', 'CF / GF', 'Reciclado', 'Otro'],
    MONEDAS: ['MXN', 'USD', 'EUR', 'COP', 'ARS', 'CLP', 'PEN'],
    USOS_INSUMO: ['print', 'maint'],
    TEMAS: ['', 'light', 'dark'],
    ESTADOS: ['cotizada', 'impresa'],
    EXT_ARCHIVOS: ['.gcode', '.gco', '.bgcode', '.3mf', '.stl']
  };
  const MODELOS = [].concat(...Object.values(LISTAS.MARCAS));

  /* ---------- Límites ---------- */
  const LIMITES = {
    perfiles: 50, impresoras: 100, filamentos: 500, equipo: 200, insumos: 500, historial: 20000,
    lineas: 20, equipoUsado: 20, archivosPorCotizacion: 20, bitacora: 1000,
    avatar: 400000,                       // caracteres de la imagen de perfil (ya reducida a 160 px)
    archivo: 2 * 1024 * 1024 * 1024,      // 2 GiB por .gcode/.3mf
    respaldo: 1024 * 1024 * 1024          // 1 GiB por respaldo importado
  };

  /* ---------- Constructores de reglas ---------- */
  const entero = (min, max, extra) => Object.assign({ t: 'int', min, max }, extra);
  const decimal = (min, max, dec, extra) => Object.assign({ t: 'dec', min, max, dec: dec == null ? 2 : dec }, extra);
  const texto = (max, extra) => Object.assign({ t: 'txt', max }, extra);
  const opcion = (lista, extra) => Object.assign({ t: 'opt', lista }, extra);
  const COLOR = { t: 'color' }, BOOL = { t: 'bool' }, ID = { t: 'id' }, AVATAR = { t: 'avatar' }, NUM = { t: 'num' };
  const req = { req: true };

  const fmtLim = n => Number(n).toLocaleString('es-MX', { maximumFractionDigits: 3 });
  const CONTROL = /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g;

  /**
   * Valida un valor contra una regla.
   * Devuelve { ok: true, valor } con el valor ya limpio, o { ok: false, msg } con un mensaje para el usuario.
   */
  function validar(regla, valor) {
    switch (regla.t) {
      case 'int':
      case 'dec': {
        if (typeof valor === 'number') {
          if (!Number.isFinite(valor)) return { ok: false, msg: 'Número no válido.' };
          valor = String(valor);
        }
        let s = valor == null ? '' : String(valor).trim();
        if (s === '') return regla.req ? { ok: false, msg: 'Este dato es obligatorio.' } : { ok: true, valor: '' };
        if (/[^\d.,\s]/.test(s)) {
          if (/^-/.test(s)) return { ok: false, msg: 'No puede ser negativo.' };
          return { ok: false, msg: regla.t === 'int' ? 'Escribe solo números enteros, sin letras ni signos (por ejemplo 30).' : 'Escribe solo números, sin letras ni signos (por ejemplo 350 o 12.5).' };
        }
        if (/,\d{3}(\D|$)/.test(s) && !/\./.test(s)) return { ok: false, msg: 'No uses separador de miles: escribe 1234, no 1,234.' };
        if ((s.match(/[.,]/g) || []).length > 1 || /\s/.test(s)) return { ok: false, msg: 'Número no válido. Usa un solo punto decimal, por ejemplo 12.5.' };
        s = s.replace(',', '.');
        if (regla.t === 'int' && !/^\d+$/.test(s)) return { ok: false, msg: 'Escribe un número entero, sin decimales.' };
        if (!/^(\d+\.?\d*|\.\d+)$/.test(s)) return { ok: false, msg: 'Número no válido.' };
        const n = Number(s);
        if (!Number.isFinite(n)) return { ok: false, msg: 'Número no válido.' };
        const dec = (s.split('.')[1] || '').length;
        if (regla.t === 'dec' && dec > regla.dec) return { ok: false, msg: `Usa como máximo ${regla.dec} decimales.` };
        if (regla.min != null && n < regla.min) return { ok: false, msg: regla.min > 0 && regla.min <= 1 ? 'Debe ser mayor que 0.' : `Debe ser al menos ${fmtLim(regla.min)}.` };
        if (regla.max != null && n > regla.max) return { ok: false, msg: `Debe ser como máximo ${fmtLim(regla.max)}.` };
        return { ok: true, valor: n };
      }
      case 'txt': {
        if (valor != null && typeof valor !== 'string' && typeof valor !== 'number') return { ok: false, msg: 'Texto no válido.' };
        const s = String(valor == null ? '' : valor).replace(CONTROL, ' ').replace(/\s+/g, ' ').trim();
        if (regla.req && !s) return { ok: false, msg: 'Este dato es obligatorio.' };
        if (s.length > regla.max) return { ok: false, msg: `Máximo ${regla.max} caracteres (llevas ${s.length}).` };
        return { ok: true, valor: s };
      }
      case 'opt': {
        const s = valor == null ? '' : String(valor);
        if (s === '' && !regla.req) return { ok: true, valor: '' };
        if (!regla.lista.includes(s)) return { ok: false, msg: s === '' ? 'Elige una opción.' : 'Elige una opción de la lista.' };
        return { ok: true, valor: s };
      }
      case 'color':
        return typeof valor === 'string' && /^#[0-9a-fA-F]{6}$/.test(valor) ? { ok: true, valor: valor.toLowerCase() } : { ok: false, msg: 'Color no válido.' };
      case 'bool':
        if (typeof valor === 'boolean') return { ok: true, valor };
        if (valor === 'true' || valor === 'false') return { ok: true, valor: valor === 'true' };
        return { ok: false, msg: 'Valor no válido.' };
      case 'id': {
        const s = valor == null ? '' : String(valor);
        if (s === '' && !regla.req) return { ok: true, valor: '' };
        return /^[A-Za-z0-9_-]{1,40}$/.test(s) ? { ok: true, valor: s } : { ok: false, msg: 'Identificador no válido.' };
      }
      case 'avatar': {
        if (valor == null || valor === '') return { ok: true, valor: '' };
        if (typeof valor !== 'string' || valor.length > LIMITES.avatar || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(valor)) return { ok: false, msg: 'Imagen de perfil no válida.' };
        return { ok: true, valor };
      }
      case 'num':
        return typeof valor === 'number' && Number.isFinite(valor) && valor >= 0 && valor < 1e13 ? { ok: true, valor } : { ok: false, msg: 'Número no válido.' };
      default:
        return { ok: false, msg: 'Regla desconocida.' };
    }
  }

  /* ---------- Esquemas de cada tipo de dato ---------- */
  const DINERO = (max = 1e8) => decimal(0, max, 2);
  const PCT = decimal(0, 100, 3);
  const ESQUEMAS = {
    perfil: {
      id: Object.assign({}, ID, req), name: texto(60), avatar: AVATAR, color: COLOR, currency: opcion(LISTAS.MONEDAS, req),
      kwh: decimal(0, 100, 4), laborRate: DINERO(1e6), margin: decimal(0, 1000, 2), fail: decimal(0, 90, 2),
      contact: texto(120), note: texto(200), firma: BOOL
    },
    impresora: {
      id: Object.assign({}, ID, req), name: texto(80, req), brand: opcion(Object.keys(LISTAS.MARCAS), req), model: opcion(MODELOS),
      price: DINERO(), watts: decimal(0, 5000, 1), wearPct: PCT, partsPct: PCT,
      maintEvery: decimal(0, 100000, 1), hoursTotal: decimal(0, 1e7, 2), hoursSince: decimal(0, 1e7, 2)
    },
    filamento: {
      id: Object.assign({}, ID, req), name: texto(80, req), material: opcion(LISTAS.MATERIALES, req), brand: texto(60), color: COLOR,
      price: DINERO(1e7), weight: decimal(1, 1e6, 2, req)
    },
    equipoUso: {
      id: Object.assign({}, ID, req), name: texto(80, req), type: opcion(LISTAS.USO, req), price: DINERO(), watts: decimal(0, 5000, 1),
      wearPct: PCT, tubePrice: DINERO(1e6), tubeQty: entero(0, 1e6), minPerUnion: decimal(0, 600, 2)
    },
    equipoAm: {
      id: Object.assign({}, ID, req), name: texto(80, req), type: opcion(LISTAS.AM, req), price: DINERO(), pct: PCT, include: BOOL
    },
    insumo: {
      id: Object.assign({}, ID, req), name: texto(80, req), use: opcion(LISTAS.USOS_INSUMO, req), price: DINERO(1e7),
      qty: decimal(0.001, 1e7, 3, req), unit: opcion(LISTAS.UNIDADES, req), per: decimal(0, 1e7, 3), stock: decimal(0, 1e9, 3), include: BOOL
    },
    calc: {
      name: texto(120), client: texto(120), qty: entero(1, 10000, req), printer: ID,
      d: entero(0, 365), h: entero(0, 9999), m: entero(0, 59),
      waste: decimal(0, 100, 2), prep: entero(0, 100000), post: entero(0, 100000), extras: DINERO(1e7)
    },
    linea: { f: ID, g: decimal(0, 1e6, 2) },
    usado: { e: ID, h: decimal(0, 10000, 2), share: entero(1, 1000), n: entero(0, 10000) },
    ticket: { fil: NUM, print: NUM, labor: NUM, total: NUM, per: NUM, qty: entero(1, 10000) },
    archivo: { name: texto(200, req), size: NUM, path: texto(300), key: texto(80) },
    historial: {
      id: Object.assign({}, ID, req), ts: NUM, date: texto(40), name: texto(120), client: texto(120), printer: texto(80), printerId: ID,
      hours: NUM, grams: NUM, qty: entero(1, 10000), total: NUM, per: NUM, price: NUM, status: opcion(LISTAS.ESTADOS, req)
    }
  };

  /** Valida un formulario completo con su esquema. Devuelve { datos, errores: {campo: mensaje} }. */
  function validarObjeto(esquema, obj, campos) {
    const datos = {}, errores = {};
    for (const k of campos || Object.keys(esquema)) {
      const r = validar(esquema[k], obj == null ? undefined : obj[k]);
      if (r.ok) datos[k] = r.valor; else errores[k] = r.msg;
    }
    return { datos, errores };
  }

  /* ---------- Saneo de un estado completo (datos.json, respaldos, servidor) ---------- */
  const esObj = o => o !== null && typeof o === 'object' && !Array.isArray(o);

  function sanearEstado(entrada) {
    const errores = [];
    const anotar = (ruta, msg) => { if (errores.length < 500) errores.push({ ruta, msg }); };
    if (!esObj(entrada) || entrada.v !== 2 || !Array.isArray(entrada.profiles) || !entrada.profiles.length) {
      return { estado: null, errores: [{ ruta: '', msg: 'El archivo no tiene el formato de CuentaAlCien.' }] };
    }
    if (entrada.profiles.length > LIMITES.perfiles) return { estado: null, errores: [{ ruta: 'profiles', msg: 'Demasiados perfiles.' }] };

    // Aplica un esquema: solo conserva los campos conocidos; un valor no válido se vacía y se anota.
    function aplicar(esquema, obj, ruta, base) {
      const out = Object.assign({}, base);
      const src = esObj(obj) ? obj : {};
      if (obj != null && !esObj(obj)) anotar(ruta, 'Registro no válido.');
      for (const k of Object.keys(esquema)) {
        if (!(k in src)) continue;
        const r = validar(esquema[k], src[k]);
        if (r.ok) out[k] = r.valor;
        else { anotar(`${ruta}.${k}`, r.msg); if (esquema[k].req && esquema[k].t === 'id') return null; out[k] = esquema[k].t === 'bool' ? true : ''; }
      }
      return out;
    }
    function lista(arr, max, ruta, fn) {
      if (arr == null) return [];
      if (!Array.isArray(arr)) { anotar(ruta, 'Lista no válida.'); return []; }
      if (arr.length > max) anotar(ruta, `Se ignoraron ${arr.length - max} registros por exceder el límite.`);
      const ids = new Set(), out = [];
      arr.slice(0, max).forEach((x, i) => {
        const r = fn(x, `${ruta}[${i}]`);
        if (!r) return;
        if (r.id) { if (ids.has(r.id)) { anotar(`${ruta}[${i}]`, 'Registro repetido.'); return; } ids.add(r.id); }
        out.push(r);
      });
      return out;
    }
    function sanearCalc(c, ruta) {
      const out = aplicar(ESQUEMAS.calc, c, ruta, { name: '', client: '', qty: 1, printer: '', d: '', h: '', m: '', waste: '', prep: '', post: '', extras: '' });
      if (!out) return null;
      if (out.qty === '') out.qty = 1;
      out.lines = lista(esObj(c) ? c.lines : null, LIMITES.lineas, ruta + '.lines', (x, r) => aplicar(ESQUEMAS.linea, x, r, { f: '', g: '' }));
      out.used = lista(esObj(c) ? c.used : null, LIMITES.equipoUsado, ruta + '.used', (x, r) => aplicar(ESQUEMAS.usado, x, r, { e: '', h: '', share: 1, n: 1 }));
      return out;
    }

    const perfiles = lista(entrada.profiles, LIMITES.perfiles, 'profiles', (p, ruta) => {
      const out = aplicar(ESQUEMAS.perfil, p, ruta, { name: '', avatar: '', color: '#ff5a36', currency: 'MXN', kwh: '', laborRate: '', margin: '', fail: '', contact: '', note: '', firma: true });
      if (!out) return null;
      if (!out.color) out.color = '#ff5a36';
      if (!out.currency) out.currency = 'MXN';
      const src = esObj(p) ? p : {};
      out.printers = lista(src.printers, LIMITES.impresoras, ruta + '.printers', (x, r) => {
        const o = aplicar(ESQUEMAS.impresora, x, r, { brand: 'Creality', model: '', price: '', watts: '', wearPct: '', partsPct: '', maintEvery: '', hoursTotal: '', hoursSince: '' });
        if (!o) return null;
        o.log = lista(esObj(x) ? x.log : null, LIMITES.bitacora, r + '.log', (l, rr) => aplicar({ date: texto(40), hours: NUM }, l, rr, {}));
        return o;
      });
      out.filaments = lista(src.filaments, LIMITES.filamentos, ruta + '.filaments', (x, r) => aplicar(ESQUEMAS.filamento, x, r, { material: 'Otro', brand: '', color: '#888888', price: '', weight: 1000 }));
      out.equipment = lista(src.equipment, LIMITES.equipo, ruta + '.equipment', (x, r) => {
        const am = esObj(x) && LISTAS.AM.includes(x.type);
        const o = aplicar(am ? ESQUEMAS.equipoAm : ESQUEMAS.equipoUso, x, r, am ? { price: '', pct: '', include: true } : { price: '', watts: '', wearPct: '', tubePrice: '', tubeQty: '', minPerUnion: '' });
        if (!o) return null;
        o.kind = am ? 'amort' : 'uso';
        return o;
      });
      out.consumables = lista(src.consumables, LIMITES.insumos, ruta + '.consumables', (x, r) => aplicar(ESQUEMAS.insumo, x, r, { use: 'maint', price: '', qty: 1, unit: 'ml', per: '', stock: '', include: true }));
      out.history = lista(src.history, LIMITES.historial, ruta + '.history', (x, r) => {
        const o = aplicar(ESQUEMAS.historial, x, r, { ts: 0, date: '', name: '', client: '', printer: '', printerId: '', hours: 0, grams: 0, qty: 1, total: 0, per: 0, price: 0, status: 'cotizada' });
        if (!o) return null;
        const hx = esObj(x) ? x : {};
        o.files = lista(hx.files, LIMITES.archivosPorCotizacion, r + '.files', (f, rr) => {
          const a = aplicar(ESQUEMAS.archivo, f, rr, {});
          if (!a || !a.name) return null;
          if (a.path && !/^archivos\/[A-Za-z0-9_-]{1,40}\/[^/\\]{1,200}$/.test(a.path)) { anotar(rr + '.path', 'Ruta de archivo no válida.'); return null; }
          if (!a.path && !a.key) return null;
          return a;
        });
        if (hx.ticket != null) { const t = aplicar(ESQUEMAS.ticket, hx.ticket, r + '.ticket', {}); if (t && Object.keys(t).length === 6) o.ticket = t; }
        const c = sanearCalc(hx.calc, r + '.calc');
        o.calc = c || sanearCalc({}, r + '.calc');
        return o;
      });
      out.calc = sanearCalc(src.calc, ruta + '.calc') || sanearCalc({}, ruta + '.calc');
      return out;
    });
    if (!perfiles.length) return { estado: null, errores: errores.length ? errores : [{ ruta: 'profiles', msg: 'No hay perfiles válidos.' }] };

    const estado = { v: 2, profiles: perfiles };
    const act = validar(ID, entrada.active);
    estado.active = act.ok && perfiles.some(p => p.id === act.valor) ? act.valor : perfiles[0].id;
    const tema = validar(opcion(LISTAS.TEMAS), entrada.theme);
    estado.theme = tema.ok ? tema.valor : '';
    for (const k of ['edited', 'fromStore', 'fromFolder', 'dismissGate']) if (typeof entrada[k] === 'boolean') estado[k] = entrada[k];
    return { estado, errores };
  }

  /** Revisa un archivo que se quiere adjuntar a una cotización. */
  function validarArchivo(nombre, tamano) {
    const n = String(nombre || '');
    const ext = n.includes('.') ? n.slice(n.lastIndexOf('.')).toLowerCase() : '';
    if (!LISTAS.EXT_ARCHIVOS.includes(ext)) return { ok: false, msg: `“${n}” no es un archivo de impresión (${LISTAS.EXT_ARCHIVOS.join(', ')}).` };
    if (!(tamano > 0)) return { ok: false, msg: `“${n}” está vacío.` };
    if (tamano > LIMITES.archivo) return { ok: false, msg: `“${n}” pesa más de 2 GB.` };
    return { ok: true };
  }

  return { LISTAS, LIMITES, ESQUEMAS, validar, validarObjeto, sanearEstado, validarArchivo, reglas: { entero, decimal, texto, opcion, COLOR, BOOL, ID } };
});
