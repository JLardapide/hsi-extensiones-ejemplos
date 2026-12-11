# Ejemplos de extensiones para HSI

Ejemplos de extensiones para HSI: componentes listos para servir en local, registrar en HSI y tomar como punto de partida para desarrollar extensiones propias.

## Qué es una extensión de HSI

Una extensión tiene dos partes:

- **Un web component**: un archivo `.js` que define un elemento HTML propio (por ejemplo, `<lamansys-prueba>`).
- **Un manifiesto**: un archivo JSON que indica en qué lugares de HSI (slots) se muestra el componente y dónde está su `.js`.

En HSI se registra la URL del manifiesto. HSI descarga el manifiesto y, al llegar a un slot, carga el `.js` y crea el elemento.

## Ejemplos incluidos

| Carpeta | Tag | Slots | Qué muestra |
|---|---|---|---|
| `ejemplos/prueba` | `lamansys-prueba` | Los 10 | Una línea con el texto "Extensión de prueba" y el título del slot. Sirve para ver dónde aparece cada slot. |
| `ejemplos/debug` | `lamansys-debug` | `CLINIC_HISTORY_TAB` | Los parámetros que recibe del slot y el contenido del `localStorage`. |
| `ejemplos/hsi-events` | `lamansys-hsi-events` | `HOME_MENU` | Un campo de texto y un botón que emite `availableToLogout` con el mensaje escrito. Si el campo está vacío, emite el evento sin mensaje. |
| `ejemplos/evento-estatico` | `lamansys-evento-estatico` | `HOME_MENU`, `RETINOGRAFY_STUDY` | Botones que emiten `availableToLogout` con un mensaje fijo, `availableToLogout` sin mensaje y `finishStudy`. |
| `ejemplos/sesion` | `lamansys-sesion` | `SYSTEM_HOME_PAGE` | Un saludo con el nombre y el email de la persona que inició sesión, obtenidos por un backend propio con la API pública de HSI. Ver [Extensión con backend](#extensión-con-backend). |
| `ejemplos/angular-material` | `lamansys-ejemplo-material` | `CLINIC_HISTORY_TAB` | Un formulario con Angular Material (campo de texto, select, datepicker y diálogo) que avisa a HSI si quedan cambios sin confirmar. |

Los cinco primeros están escritos en JavaScript, sin dependencias; `sesion` incluye además un backend en Node.js, también sin dependencias. El último está escrito en Angular y se compila a un único `.js` (ver [Extensión con Angular y Angular Material](#extensión-con-angular-y-angular-material)).

## Servir los ejemplos en local

Requiere Node.js. Desde la raíz del repositorio:

```bash
npx http-server -p 8083 ejemplos --cors='*' -c-1
```

- `--cors='*'` permite que HSI, servido desde otro origen, descargue los archivos.
- `-c-1` desactiva la caché. HSI agrega además `?ts=` a cada pedido del manifiesto y del `.js` para evitar la caché del navegador.

URLs de los manifiestos:

| Ejemplo | Manifiesto |
|---|---|
| prueba | `http://localhost:8083/prueba/definition.json` |
| debug | `http://localhost:8083/debug/definition.json` |
| hsi-events | `http://localhost:8083/hsi-events/definition.json` |
| evento-estatico | `http://localhost:8083/evento-estatico/definition.json` |
| angular-material | `http://localhost:8083/angular-material/dist/definition.json` |

El ejemplo `sesion` se sirve con su propio backend: ver [Extensión con backend](#extensión-con-backend).

El manifiesto y el `.js` los descarga el navegador de quien usa HSI, no el servidor de HSI. Por eso `localhost` funciona cuando el navegador corre en la misma máquina que sirve los ejemplos.

> **Advertencia:** si HSI no corre en la misma máquina (por ejemplo, un ambiente de pruebas publicado), el navegador puede bloquear los pedidos a `localhost` o pedir un permiso para permitirlos.

## Registrar una extensión en HSI

1. Ingresar al backoffice de HSI con rol **ROOT** o **ADMINISTRADOR**.
2. Ir a **Más** → **Extensiones** y crear una nueva.
3. Completar:
   - **Nombre**: un nombre único.
   - **Ruta**: la URL del manifiesto. Tiene que empezar con `http://` o `https://` y no puede repetirse en otra extensión.
4. En HSI, volver a la pantalla inicial o entrar a una institución: HSI descarga los manifiestos al entrar a esas pantallas.

Si el manifiesto no se puede descargar, HSI no muestra la extensión y deja un aviso en la consola del navegador (`No se pudo cargar <nombre>`).

## Manifiesto

El manifiesto es un **arreglo** de entradas. Cada entrada ubica el componente en un slot:

```json
[
    {
        "slot": "CLINIC_HISTORY_TAB",
        "title": "Debug",
        "componentName": "lamansys-debug",
        "url": "./debug.js"
    }
]
```

| Campo | Obligatorio | Descripción |
|---|---|---|
| `slot` | Sí | Lugar de HSI donde se muestra el componente. Ver [Slots](#slots). |
| `componentName` | Sí | Tag del web component. Tiene que coincidir con el nombre usado en `customElements.define`. |
| `url` | Sí | URL del `.js`. Puede ser relativa: se resuelve a partir de la URL del manifiesto. |
| `title` | En menús | Título del componente. En `HOME_MENU` e `INSTITUTION_MENU` es el texto del ítem de menú y es obligatorio. |
| `params` | No | Valores fijos que el componente recibe como `definitionParams`. |

HSI descarta las entradas sin `slot`, `url` o `componentName`, y lo informa en la consola del navegador. **Si el slot está mal escrito, HSI no avisa:** la entrada se acepta pero no se muestra en ningún lugar.

## Slots

| Slot | Dónde aparece | `params` que recibe |
|---|---|---|
| `SYSTEM_HOME_PAGE` | Pantalla inicial del sistema | `{}` |
| `HOME_MENU` | Ítem de menú a nivel sistema | `{}` |
| `INSTITUTION_HOME_PAGE` | Pantalla inicial de la institución | `{ institutionId }` |
| `INSTITUTION_MENU` | Ítem de menú a nivel institución | `{ institutionId }` |
| `CLINIC_HISTORY_TAB` | Solapa en la historia clínica | `{ patientId, institutionId }` |
| `PATIENT_PROFILE` | Tarjeta en el perfil del paciente | `{ patientId, institutionId }` |
| `APPOINTMENTS_TAB` | Solapa en turnos | `{ institutionId }` |
| `RETINOGRAFY_STUDY` | Estudio de retinografía desde la lista de trabajo (solo en estudios de modalidad `RTE`) | `{ institutionId, appointment: { imagingStudyRequestId, patient: { id, firstName, lastName } } }` |
| `APPOINTMENT_PAYMENT` | Componente de pago en el diálogo de detalle de turno | `{ appointmentId, institutionId }` |
| `BOOKING_PATIENT_INFO` | Información del paciente en el paso 2 del diálogo de reserva de turno | `{ patientId, appointmentId, institutionId }` |

En los slots de menú, al elegir el ítem, HSI abre una página propia que muestra el componente (ruta `web-components/<componentName>`).

## Parámetros que recibe el componente

HSI pasa todos los datos en **un único atributo `params`**, con un JSON:

```json
{
  "title": "Debug",
  "componentName": "lamansys-debug",
  "url": "http://localhost:8083/debug/debug.js",
  "params": { "patientId": 1, "institutionId": 1 },
  "definitionParams": { }
}
```

- `params`: los valores del slot (ver la tabla anterior).
- `definitionParams`: el campo `params` de la entrada del manifiesto.
- `title`, `componentName`, `url`: los datos de la entrada del manifiesto, con la `url` ya resuelta.

El atributo se asigna una sola vez, al crear el elemento y antes de agregarlo a la página. Lectura en JavaScript:

```js
connectedCallback() {
  const datos = JSON.parse(this.getAttribute('params') || '{}');
  const { patientId } = datos.params || {};
}
```

## Eventos

HSI escucha dos eventos. Se emiten desde el propio elemento con `bubbles: true` y `composed: true`, para que lleguen al `document`, donde escucha HSI:

```js
this.dispatchEvent(new CustomEvent('availableToLogout', {
  detail: { message: 'Hay cambios sin guardar.' },
  bubbles: true,
  composed: true,
}));
```

| Evento | Efecto |
|---|---|
| `availableToLogout` | Con `detail.message`, HSI registra un pendiente para el cierre de sesión. Sin `detail`, lo quita. HSI identifica el pendiente por el tag del componente. |
| `finishStudy` | Solo en `RETINOGRAFY_STUDY`: indica a HSI que el estudio terminó. |

## Reglas para el componente

- **Tag con guion y prefijo propio** (por ejemplo, `lamansys-…`). Si dos extensiones usan el mismo tag, HSI muestra en los dos lugares el componente que se cargó primero.
- **Definir el tag solo si no existe.** Si varios slots de una misma pantalla piden el mismo `.js` a la vez, el archivo puede ejecutarse más de una vez:

  ```js
  if (!customElements.get('lamansys-prueba')) {
    customElements.define('lamansys-prueba', Prueba);
  }
  ```

- **Liberar recursos al desmontar.** Al cambiar de pantalla, HSI quita el componente. Los timers, suscripciones y listeners se cierran en `disconnectedCallback` (JavaScript) o en `ngOnDestroy` (Angular).

## Extensión con Angular y Angular Material

El ejemplo de `ejemplos/angular-material` usa **Angular 14** y **Angular Material 14**, las mismas versiones que HSI. Con Angular Elements, el componente se registra como web component, y un script junta los archivos compilados (`runtime.js`, `polyfills.js` y `main.js`) en un único `.js`.

```
ejemplos/angular-material/
├── proyecto/   código fuente
└── dist/       .js compilado y manifiesto, listos para servir
```

### Compilar

```bash
cd ejemplos/angular-material/proyecto
npm install
npm run build
```

`npm run build` genera `ejemplos/angular-material/dist/ejemplo-material.js`.

### Desarrollo local sin HSI

```bash
npm start
```

Abre el componente en `http://localhost:4200`. La página `src/index.html` simula lo que hace HSI: crea el elemento con el atributo `params`.

### Theme de Material

El `.js` publicado **no incluye estilos globales**: dentro de HSI, el componente toma el theme de Angular Material de HSI por cascada. Para eso:

- **`ViewEncapsulation.Emulated`, sin Shadow DOM.** Con Shadow DOM, el theme de HSI no llega al componente.
- **Material 14.** HSI usa un theme de Material 14; las versiones posteriores usan otras clases CSS y no tomarían ese theme.
- `src/styles.scss` carga un theme solo para `npm start`; no forma parte del `.js` publicado.

### Configuración necesaria para Material dentro de HSI

- **Contenedor de overlays propio** (`extension-overlay-container.ts`). La extensión trae su propia copia de Angular, con su propio contenedor de diálogos, selects y datepickers. Este contenedor usa un `z-index` mayor que el de HSI, para que esos elementos queden por encima.
- **`MAT_DATE_LOCALE` en `es` con date-fns**, igual que HSI, para que las fechas y el calendario estén en español.
- **`trackBy` en los `*ngFor` con `mat-option`.** Sin `trackBy`, `mat-select` entra en un bucle infinito dentro de HSI.
- **Eventos con `dispatchEvent`.** Los `@Output` de Angular Elements no se propagan hasta el `document`; los eventos para HSI se emiten con `CustomEvent`, `bubbles: true` y `composed: true`.

## Extensión con backend

El ejemplo de `ejemplos/sesion` muestra cómo un web component llama a su propio backend y cómo ese backend usa la sesión de HSI. Muestra el nombre y el email de la persona que inició sesión en HSI.

```
Navegador (HSI)                    Backend de la extensión              HSI
lamansys-sesion ── GET /api/sesion ──► servidor.js ── GET /api/public-api/ ──► API pública
                   (cookie "token")    lee la cookie     user/person/from-token
                                       "token"           (user-token + API key)
```

### Cómo llega la sesión al backend

- HSI guarda el token de sesión en la cookie `token`, con `HttpOnly`, ruta `/api` y el dominio configurado en HSI (variable `AUTH_DOMAIN`).
- `HttpOnly` impide que el web component lea la cookie, pero el navegador la envía en los pedidos al dominio de la cookie bajo la ruta `/api`. Por eso el backend de la extensión tiene que estar **en ese dominio o en un subdominio, bajo la ruta `/api`**.
- El componente hace los pedidos con `credentials: 'include'` (`fetch`) o `withCredentials: true` (Angular `HttpClient`). Sin eso, el navegador no envía la cookie a otro origen.

### Cómo valida la sesión el backend

El backend llama a la API pública de HSI:

- `GET /api/public-api/user/person/from-token`: devuelve, entre otros datos, `email`, `givenName` y `familyName`.
- `GET /api/public-api/user/info/from-token`: devuelve `id` y `username`.

Los dos reciben el token en el encabezado `user-token` y requieren una **API key** en el encabezado `api-key`, asociada a un usuario con el rol `API_USERS`. La API key es una credencial: vive solo en el backend, nunca en el `.js` del componente.

Si el token venció o no es válido, el backend responde `401` y el componente muestra un mensaje.

### CORS

El componente se ejecuta en la página de HSI y llama al backend de la extensión, que está en otro origen. Para que el navegador acepte la respuesta de un pedido con credenciales, el backend responde con:

- `Access-Control-Allow-Origin`: el origen exacto de HSI (nunca `*`, ni el origen que llegue en el pedido sin validarlo: eso permitiría a cualquier sitio usar la sesión de HSI).
- `Access-Control-Allow-Credentials: true`.

### URL del backend

El componente arma la URL del backend a partir de la URL del `.js`, que HSI pasa en `url`: `new URL('/api/sesion', url)`. Así el mismo servidor sirve el componente y su API. Para usar otro servidor, el manifiesto puede indicar la URL de la API:

```json
"params": { "apiURL": "http://localhost:8084/api" }
```

### Probar en local

Requiere Node.js 18 o superior y un HSI de desarrollo en la misma máquina (con `AUTH_DOMAIN=localhost`, el valor por defecto, la cookie llega a cualquier puerto de `localhost`).

```bash
cd ejemplos/sesion
HSI_API_URL=http://localhost:8080/api HSI_ORIGEN=http://localhost:4200 HSI_API_KEY=<api-key> node servidor.js
```

| Variable | Descripción | Valor por defecto |
|---|---|---|
| `PUERTO` | Puerto del backend de la extensión | `8084` |
| `HSI_API_URL` | URL base de la API de HSI | `http://localhost:8080/api` |
| `HSI_ORIGEN` | Origen desde el que se abre HSI en el navegador | `http://localhost:4200` |
| `HSI_API_KEY` | API key de la API pública de HSI | (obligatoria) |
| `HSI_API_KEY_HEADER` | Nombre del encabezado de la API key | `api-key` |

Después, registrar en HSI el manifiesto `http://localhost:8084/definition.json`. El componente aparece en la pantalla inicial del sistema.

## Presentación

La presentación de la charla está en [`presentacion/Extensiones de HSI.pptx`](presentacion/Extensiones%20de%20HSI.pptx).
