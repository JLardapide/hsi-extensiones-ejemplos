// Backend de ejemplo para una extensión de HSI. Node.js 18 o superior, sin dependencias.
//
// Hace dos cosas, desde el mismo origen:
//   1. Sirve el web component (sesion.js) y su manifiesto (definition.json).
//   2. Atiende GET /api/sesion: lee la cookie de sesión de HSI ("token"), consulta
//      la API pública de HSI y devuelve los datos de la persona que inició sesión.
//
// Configuración (variables de entorno):
//   PUERTO               Puerto de este servidor. Por defecto, 8084.
//   HSI_API_URL          URL base de la API de HSI. Por defecto, http://localhost:8080/api.
//   HSI_ORIGEN           Origen desde el que se usa HSI en el navegador. Es el único origen
//                        al que se le permite llamar a /api/sesion con credenciales.
//                        Por defecto, http://localhost:4200.
//   HSI_API_KEY          API key de la API pública de HSI (requiere el rol API_USERS).
//   HSI_API_KEY_HEADER   Nombre del encabezado de la API key. Por defecto, api-key.

const http = require('http');
const fs = require('fs');
const path = require('path');

const PUERTO = Number(process.env.PUERTO || 8084);
const HSI_API_URL = (process.env.HSI_API_URL || 'http://localhost:8080/api').replace(/\/$/, '');
const HSI_ORIGEN = process.env.HSI_ORIGEN || 'http://localhost:4200';
const HSI_API_KEY = process.env.HSI_API_KEY;
const HSI_API_KEY_HEADER = process.env.HSI_API_KEY_HEADER || 'api-key';

// Solo se sirven estos archivos, nunca otros de la carpeta.
const ARCHIVOS_ESTATICOS = {
  '/sesion.js': 'application/javascript; charset=utf-8',
  '/definition.json': 'application/json; charset=utf-8',
};

// --- Archivos del web component ------------------------------------------------

function servirArchivo(ruta, respuesta) {
  const contenido = fs.readFileSync(path.join(__dirname, ruta.slice(1)));
  respuesta.writeHead(200, {
    'Content-Type': ARCHIVOS_ESTATICOS[ruta],
    // HSI descarga el manifiesto y el .js desde su propio origen.
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'no-cache',
  });
  respuesta.end(contenido);
}

// --- API de la extensión ----------------------------------------------------------

// El navegador envía la cookie "token" de HSI porque este backend está en el dominio
// de la cookie y bajo su ruta (/api). La cookie es HttpOnly: el web component no
// puede leerla, pero el navegador la incluye en el pedido.
function leerCookie(pedido, nombre) {
  const cookies = (pedido.headers.cookie || '').split(';');
  for (const cookie of cookies) {
    const [clave, ...valor] = cookie.trim().split('=');
    if (clave === nombre) {
      return decodeURIComponent(valor.join('='));
    }
  }
  return null;
}

// CORS con credenciales: se permite un único origen (el de HSI), nunca cualquiera.
function encabezadosCors() {
  return {
    'Access-Control-Allow-Origin': HSI_ORIGEN,
    'Access-Control-Allow-Credentials': 'true',
    Vary: 'Origin',
  };
}

function responderJson(respuesta, estado, cuerpo) {
  respuesta.writeHead(estado, { ...encabezadosCors(), 'Content-Type': 'application/json; charset=utf-8' });
  respuesta.end(JSON.stringify(cuerpo));
}

async function obtenerSesion(pedido, respuesta) {
  const token = leerCookie(pedido, 'token');
  if (!token) {
    return responderJson(respuesta, 401, { error: 'No hay una sesión de HSI.' });
  }
  if (!HSI_API_KEY) {
    return responderJson(respuesta, 500, { error: 'Falta configurar HSI_API_KEY.' });
  }

  let respuestaHsi;
  try {
    // Endpoint de la API pública de HSI: datos de la persona a partir del token de sesión.
    respuestaHsi = await fetch(`${HSI_API_URL}/public-api/user/person/from-token`, {
      headers: {
        'user-token': token,
        [HSI_API_KEY_HEADER]: HSI_API_KEY,
        Accept: 'application/json',
      },
    });
  } catch (error) {
    console.error('No se pudo conectar con HSI:', error.message);
    return responderJson(respuesta, 502, { error: 'No se pudo conectar con HSI.' });
  }

  if (respuestaHsi.status === 401) {
    return responderJson(respuesta, 401, { error: 'La sesión de HSI no es válida o venció.' });
  }
  if (!respuestaHsi.ok) {
    // No se registra el token: es la credencial de la persona.
    console.error(`HSI respondió ${respuestaHsi.status} a /public-api/user/person/from-token`);
    return responderJson(respuesta, 502, { error: `HSI respondió ${respuestaHsi.status}.` });
  }

  const persona = await respuestaHsi.json();
  // Se devuelve solo lo que el componente necesita.
  return responderJson(respuesta, 200, {
    nombre: persona.givenName,
    apellido: persona.familyName,
    email: persona.email,
  });
}

// --- Servidor ----------------------------------------------------------------------

const servidor = http.createServer((pedido, respuesta) => {
  const { pathname } = new URL(pedido.url, 'http://localhost');

  if (pedido.method === 'GET' && ARCHIVOS_ESTATICOS[pathname]) {
    return servirArchivo(pathname, respuesta);
  }

  if (pathname === '/api/sesion') {
    if (pedido.method === 'OPTIONS') {
      respuesta.writeHead(204, { ...encabezadosCors(), 'Access-Control-Allow-Methods': 'GET' });
      return respuesta.end();
    }
    if (pedido.method === 'GET') {
      return obtenerSesion(pedido, respuesta).catch((error) => {
        console.error(error);
        responderJson(respuesta, 500, { error: 'Error interno.' });
      });
    }
  }

  respuesta.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  respuesta.end('No encontrado');
});

servidor.listen(PUERTO, () => {
  console.log(`Ejemplo de sesión en http://localhost:${PUERTO}`);
  console.log(`  Manifiesto: http://localhost:${PUERTO}/definition.json`);
  console.log(`  API de HSI: ${HSI_API_URL}`);
  console.log(`  Origen de HSI permitido: ${HSI_ORIGEN}`);
  if (!HSI_API_KEY) {
    console.warn('  Atención: falta HSI_API_KEY; /api/sesion va a responder con error.');
  }
});
