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
| `ejemplos/sesion` | `lamansys-sesion` | `SYSTEM_HOME_PAGE` | Un saludo con el nombre, el email y el último ingreso del usuario de la sesión. Ver [Información de la sesión](#información-de-la-sesión). |
| `ejemplos/angular-material` | `lamansys-ejemplo-material` | `CLINIC_HISTORY_TAB` | Un formulario con Angular Material (campo de texto, select, datepicker y diálogo) que avisa a HSI si quedan cambios sin confirmar. |

Los cinco primeros están escritos en JavaScript, sin dependencias. El último está escrito en Angular y se compila a un único `.js` (ver [Extensión con Angular y Angular Material](#extensión-con-angular-y-angular-material)).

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
| sesion | `http://localhost:8083/sesion/definition.json` |
| angular-material | `http://localhost:8083/angular-material/dist/definition.json` |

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
| `RETINOGRAFY_STUDY` | Estudio de retinografía desde la lista de trabajo | `{ institutionId, appointment: { imagingStudyRequestId, patient: { id, firstName, lastName } } }` |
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

## Información de la sesión

El ejemplo de `ejemplos/sesion` muestra los datos del usuario que inició sesión en HSI, sin backend propio:

```js
fetch('/api/account/info', { credentials: 'include' })
```

- El componente se ejecuta dentro de la página de HSI, por lo que una URL relativa como `/api/account/info` apunta al servidor de HSI.
- El navegador envía la cookie de sesión de HSI (`token`) junto con el pedido. La cookie es `HttpOnly`: JavaScript no puede leerla, pero el navegador la envía en los pedidos a HSI.
- La respuesta incluye, entre otros datos, `email`, `personDto.firstName`, `personDto.lastName` y `previousLogin`.

> **Advertencia:** `/api/account/info` es el endpoint que usa el propio frontend de HSI, no una API pública. Puede cambiar entre versiones de HSI.

Fuera de HSI (por ejemplo, al abrir el `.js` servido en local), el pedido falla y el componente muestra un mensaje de error.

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

Si la extensión tiene un backend propio, puede usar la sesión de HSI:

- HSI guarda el token de sesión en la cookie `token`, con `HttpOnly`, path `/api` y el dominio configurado en HSI (variable `AUTH_DOMAIN`).
- Para que el navegador envíe esa cookie, el backend de la extensión tiene que estar **en ese dominio o en un subdominio, bajo la ruta `/api`**.
- Los pedidos desde el componente se hacen con `credentials: 'include'` (`fetch`) o `withCredentials: true` (Angular `HttpClient`).
- El backend valida el token con la API pública de HSI: `GET /api/public-api/user/info/from-token`, con el token en el encabezado `user-token`. La API pública requiere además una API key.

## Presentación

La presentación de la charla está en [`presentacion/Extensiones de HSI.pptx`](presentacion/Extensiones%20de%20HSI.pptx).
