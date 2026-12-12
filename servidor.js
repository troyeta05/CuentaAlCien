#!/usr/bin/env node
'use strict';
/*
 * Servidor local de CuentaAlCien.
 * Gramos, horas e insumos cuadrados al centavo.
 * Sirve la página y guarda tus datos en la carpeta ./datos
 * Solo escucha en tu computadora (127.0.0.1); no se expone a la red.
 * Sin dependencias: solo necesita Node.js 18 o más reciente.
 *
 * Se cierra solo cuando cierras la calculadora en el navegador
 * (cada pestaña abierta avisa que sigue viva cada pocos segundos).
 *
 * Uso:  node servidor.js              abre el navegador solo
 *       node servidor.js --sin-abrir
 *       node servidor.js --no-cerrar  sigue corriendo aunque cierres el navegador
 *       PUERTO=4000 node servidor.js
 */
const http = require('http');
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');
const { spawn } = require('child_process');
// Las mismas reglas que usa la página: el servidor vuelve a revisar todo (zero trust).
const Validacion = require('./js/validacion.js');

const VERSION = '0.0.0';
const APP = 'cuentaalcien';
const RAIZ = __dirname;
const DATOS = path.join(RAIZ, 'datos');
const ARCHIVOS = path.join(DATOS, 'archivos');
const DATOS_JSON = path.join(DATOS, 'datos.json');
const PUERTO_INICIAL = Number(process.env.PUERTO) || 3000;
const HOST = '127.0.0.1';
const PUBLICO = ['index.html', 'css', 'js', 'img'];
const REGISTRO = path.join(DATOS, 'servidor.log');
const CERRAR_SOLO = !process.argv.includes('--no-cerrar');
const ESPERA_CIERRE = 5000;      // tras cerrar la última pestaña (permite recargar la página)
const SIN_SENAL = 150000;        // pestaña que dejó de avisar (navegador cerrado de golpe o suspendido)
const SIN_VISITA = 120000;       // si nunca se abrió la página
const clientes = new Map();
let huboVisita = false, temporizadorCierre = null;
const inicio = Date.now();
const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2'
};
let puerto = PUERTO_INICIAL;

const nombreSeguro = n => String(n || 'archivo').replace(/[\\/:*?"<>|\x00-\x1f]/g, '_').replace(/^\.+/, '_').slice(0, 180) || 'archivo';
function dentro(base, relativa) {
  const r = path.resolve(base, relativa);
  return r === base || r.startsWith(base + path.sep) ? r : null;
}
function enviar(res, codigo, cuerpo, cabeceras = {}) {
  res.writeHead(codigo, { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...cabeceras });
  res.end(cuerpo);
}
const json = (res, codigo, obj) => enviar(res, codigo, JSON.stringify(obj), { 'Content-Type': 'application/json; charset=utf-8' });
const modificado = async f => { try { return Math.round((await fsp.stat(f)).mtimeMs); } catch { return 0; } };
const existe = async f => { try { await fsp.access(f); return true; } catch { return false; } };
function registrar(...msg) {
  const linea = `[${new Date().toLocaleString('es-MX')}] ${msg.join(' ')}\n`;
  process.stdout.write(linea);
  fs.appendFile(REGISTRO, linea, () => {});
}
function leerCuerpo(req, limite = 64 * 1048576) {
  return new Promise((ok, mal) => {
    const partes = []; let total = 0;
    req.on('data', c => { total += c.length; if (total > limite) { mal(new Error('demasiado grande')); req.destroy(); } else partes.push(c); });
    req.on('end', () => ok(Buffer.concat(partes)));
    req.on('error', mal);
  });
}

// Evita que otras páginas web abiertas en tu navegador usen este servidor.
function permitido(req) {
  const host = (req.headers.host || '').toLowerCase();
  if (host !== `127.0.0.1:${puerto}` && host !== `localhost:${puerto}`) return false;
  const origen = req.headers.origin;
  if (origen && origen !== `http://127.0.0.1:${puerto}` && origen !== `http://localhost:${puerto}`) return false;
  return true;
}

async function api(req, res, ruta) {
  if (ruta === 'estado') return json(res, 200, { ok: true, app: APP, version: VERSION, raiz: RAIZ });
  if (ruta === 'latido' || ruta === 'adios') {
    const c = new URL(req.url, 'http://local').searchParams.get('c') || '';
    const id = /^[A-Za-z0-9_-]{1,40}$/.test(c) ? c : 'anonimo';
    if (clientes.size > 200 && !clientes.has(id)) return enviar(res, 429, '');
    if (ruta === 'latido') { clientes.set(id, Date.now()); huboVisita = true; clearTimeout(temporizadorCierre); temporizadorCierre = null; }
    else { clientes.delete(id); revisarCierre(ESPERA_CIERRE); }
    return enviar(res, 204, '');
  }

  if (ruta === 'datos') {
    if (req.method === 'GET' || req.method === 'HEAD') {
      const m = await modificado(DATOS_JSON);
      if (!m) return enviar(res, 204, '', { 'X-Modificado': '0' });
      if (req.method === 'HEAD') return enviar(res, 200, '', { 'X-Modificado': String(m) });
      return enviar(res, 200, await fsp.readFile(DATOS_JSON), { 'Content-Type': 'application/json; charset=utf-8', 'X-Modificado': String(m) });
    }
    if (req.method === 'PUT') {
      const cuerpo = await leerCuerpo(req);
      let entrada;
      try { entrada = JSON.parse(cuerpo.toString('utf8')); } catch { return json(res, 400, { error: 'JSON no válido' }); }
      const { estado, errores } = Validacion.sanearEstado(entrada);
      if (!estado) return json(res, 400, { error: 'Los datos no tienen el formato de CuentaAlCien.', detalles: errores.slice(0, 10) });
      if (errores.length) {
        registrar('Datos rechazados:', errores.length, 'error(es). Primero:', errores[0].ruta, errores[0].msg);
        return json(res, 400, { error: 'Hay datos no válidos; no se guardó nada.', detalles: errores.slice(0, 10) });
      }
      await fsp.mkdir(DATOS, { recursive: true });
      if (await existe(DATOS_JSON)) await fsp.copyFile(DATOS_JSON, path.join(DATOS, 'datos.anterior.json'));
      const tmp = DATOS_JSON + '.tmp';
      await fsp.writeFile(tmp, cuerpo);
      await fsp.rename(tmp, DATOS_JSON);
      return json(res, 200, { mod: await modificado(DATOS_JSON) });
    }
  }

  if (ruta.startsWith('archivos/')) {
    const partes = ruta.split('/').slice(1).map(p => { try { return decodeURIComponent(p); } catch { return ''; } });
    if (!partes.length || partes.some(p => !p || p === '.' || p === '..' || /[\\/]/.test(p))) return json(res, 400, { error: 'ruta no válida' });
    const destino = dentro(ARCHIVOS, partes.join(path.sep));
    if (!destino) return json(res, 400, { error: 'ruta no válida' });

    if (req.method === 'GET') {
      let st; try { st = await fsp.stat(destino); } catch { return json(res, 404, { error: 'no existe' }); }
      if (!st.isFile()) return json(res, 404, { error: 'no existe' });
      res.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Content-Length': st.size, 'Cache-Control': 'no-store' });
      return fs.createReadStream(destino).pipe(res);
    }
    if (req.method === 'DELETE') {
      await fsp.rm(destino, { recursive: true, force: true });
      return json(res, 200, { ok: true });
    }
    if (req.method === 'PUT' && partes.length === 2) {
      if (!/^[A-Za-z0-9_-]{1,40}$/.test(partes[0])) return json(res, 400, { error: 'Cotización no válida.' });
      const largo = Number(req.headers['content-length'] || 0);
      if (partes[0] === '_respaldos') {
        if (!/\.json$/i.test(partes[1]) || largo > 200 * 1048576) return json(res, 400, { error: 'Respaldo no válido.' });
      } else {
        const r = Validacion.validarArchivo(partes[1], largo || 1);
        if (!r.ok) return json(res, 400, { error: r.msg });
      }
      const carpeta = path.join(ARCHIVOS, nombreSeguro(partes[0]));
      await fsp.mkdir(carpeta, { recursive: true });
      let nombre = nombreSeguro(partes[1]);
      const ext = path.extname(nombre), base = nombre.slice(0, nombre.length - ext.length);
      for (let i = 2; await existe(path.join(carpeta, nombre)); i++) nombre = `${base} (${i})${ext}`;
      const final = path.join(carpeta, nombre), tmp = final + '.subiendo';
      const maximo = partes[0] === '_respaldos' ? 200 * 1048576 : Validacion.LIMITES.archivo;
      try {
        await new Promise((ok, mal) => {
          const w = fs.createWriteStream(tmp);
          let total = 0;
          req.on('data', c => { total += c.length; if (total > maximo) { req.unpipe(w); w.destroy(); mal(new Error('demasiado grande')); } });
          req.pipe(w); w.on('finish', ok); w.on('error', mal); req.on('error', mal);
        });
      } catch (e) {
        await fsp.rm(tmp, { force: true });
        return json(res, 413, { error: 'El archivo es demasiado grande.' });
      }
      await fsp.rename(tmp, final);
      return json(res, 200, { path: `archivos/${nombreSeguro(partes[0])}/${nombre}` });
    }
  }
  return json(res, 404, { error: 'no encontrado' });
}

async function estatico(req, res, ruta) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return enviar(res, 405, 'Método no permitido');
  if (!ruta) ruta = 'index.html';
  let rel; try { rel = decodeURIComponent(ruta); } catch { return enviar(res, 400, 'Ruta no válida'); }
  if (!PUBLICO.includes(rel.split('/')[0])) return enviar(res, 404, 'No encontrado');
  const archivo = dentro(RAIZ, rel);
  if (!archivo) return enviar(res, 404, 'No encontrado');
  let st; try { st = await fsp.stat(archivo); } catch { return enviar(res, 404, 'No encontrado'); }
  if (!st.isFile()) return enviar(res, 404, 'No encontrado');
  res.writeHead(200, { 'Content-Type': TIPOS[path.extname(archivo).toLowerCase()] || 'application/octet-stream', 'Content-Length': st.size, 'Cache-Control': 'no-cache' });
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(archivo).pipe(res);
}

const servidor = http.createServer(async (req, res) => {
  try {
    if (!permitido(req)) return enviar(res, 403, 'Acceso no permitido');
    const ruta = new URL(req.url, 'http://local').pathname.replace(/^\/+/, '');
    if (ruta.startsWith('api/')) return await api(req, res, ruta.slice(4));
    return await estatico(req, res, ruta);
  } catch (e) {
    registrar('Error:', e.message);
    if (!res.headersSent) json(res, 500, { error: e.message }); else res.end();
  }
});

function cerrar(motivo) {
  registrar('Cerrando:', motivo);
  servidor.close();
  setTimeout(() => process.exit(0), 300);
}
function revisarCierre(espera) {
  if (!CERRAR_SOLO || temporizadorCierre) return;
  temporizadorCierre = setTimeout(() => {
    temporizadorCierre = null;
    if (clientes.size === 0) cerrar('se cerró la calculadora en el navegador');
  }, espera);
}
setInterval(() => {
  if (!CERRAR_SOLO) return;
  const ahora = Date.now();
  for (const [id, t] of clientes) if (ahora - t > SIN_SENAL) clientes.delete(id);
  if (huboVisita && clientes.size === 0) revisarCierre(0);
  if (!huboVisita && ahora - inicio > SIN_VISITA) cerrar('nunca se abrió la página');
}, 5000).unref();

function abrirNavegador(url) {
  const [cmd, args] = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]]
    : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]];
  try { spawn(cmd, args, { stdio: 'ignore', detached: true }).on('error', () => {}).unref(); } catch { /* sin navegador */ }
}

servidor.on('error', async e => {
  if (e.code === 'EADDRINUSE') {
    // ¿Ya está abierta esta misma calculadora? Entonces solo abre el navegador.
    try {
      const r = await fetch(`http://127.0.0.1:${puerto}/api/estado`);
      const d = await r.json();
      if (d.app === APP && d.raiz === RAIZ) {
        registrar('Ya estaba abierta en el puerto', puerto);
        if (!process.argv.includes('--sin-abrir')) abrirNavegador(`http://localhost:${puerto}`);
        return setTimeout(() => process.exit(0), 300);
      }
    } catch { /* otro programa usa el puerto */ }
    if (puerto < PUERTO_INICIAL + 10) { puerto++; return servidor.listen(puerto, HOST); }
  }
  registrar('No se pudo iniciar el servidor:', e.message);
  process.exit(1);
});
servidor.on('listening', async () => {
  await fsp.mkdir(ARCHIVOS, { recursive: true });
  try { if ((await fsp.stat(REGISTRO)).size > 512 * 1024) await fsp.writeFile(REGISTRO, ''); } catch { /* sin registro aún */ }
  registrar(`Iniciada v${VERSION} en http://localhost:${puerto}`);
  const url = `http://localhost:${puerto}`;
  console.log(`\n  CuentaAlCien v${VERSION}`);
  console.log(`  Abierta en:  ${url}`);
  console.log(`  Tus datos:   ${DATOS}`);
  console.log(CERRAR_SOLO ? '\n  Se cierra sola al cerrar la calculadora en el navegador.\n' : '\n  Para cerrar: Ctrl + C\n');
  if (!process.argv.includes('--sin-abrir')) abrirNavegador(url);
});
servidor.listen(puerto, HOST);
