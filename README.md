# Ejemplos de extensiones para HSI

Ejemplos para servir en local, registrar en HSI y tomar como punto de partida para desarrollar extensiones propias. Los conceptos (manifiesto, slots, parámetros, eventos, sesión y buenas prácticas) están en la [presentación](presentacion/Extensiones%20de%20HSI.pptx).

## Ejemplos incluidos

| Carpeta | Slots | Qué muestra |
|---|---|---|
| `ejemplos/prueba` | Los 10 | Una línea con el título del slot. Sirve para ver dónde aparece cada slot. |
| `ejemplos/debug` | `CLINIC_HISTORY_TAB` | Los parámetros que recibe y el contenido del `localStorage`. |
| `ejemplos/hsi-events` | `HOME_MENU` | Emite `availableToLogout` con el mensaje que se escriba. |
| `ejemplos/evento-estatico` | `HOME_MENU`, `RETINOGRAFY_STUDY` | Emite `availableToLogout` con un mensaje fijo o sin mensaje, y `finishStudy`. |
| `ejemplos/sesion` | `SYSTEM_HOME_PAGE` | El nombre y el email de la persona que inició sesión, obtenidos por un backend propio. |
| `ejemplos/angular-material` | `CLINIC_HISTORY_TAB` | Un formulario con Angular Material: campo de texto, select, datepicker y diálogo. |

Todos están en JavaScript sin dependencias, salvo `angular-material`. El ejemplo `sesion` incluye un backend en Node.js, también sin dependencias.

## Servir los ejemplos en local

Requiere Node.js. Desde la raíz del repositorio:

```bash
npx http-server -p 8083 ejemplos --cors='*' -c-1
```

Cada ejemplo tiene su manifiesto en `http://localhost:8083/<carpeta>/definition.json`, salvo:

- `angular-material`: `http://localhost:8083/angular-material/dist/definition.json`.
- `sesion`: se sirve con su propio backend (ver más abajo).

## Ejemplo con Angular y Angular Material

Usa Angular 14 y Angular Material 14, las mismas versiones que HSI. `dist/` ya contiene el `.js` compilado.

```bash
cd ejemplos/angular-material/proyecto
npm install
npm run build   # genera ../dist/ejemplo-material.js
npm start       # prueba local en http://localhost:4200, sin HSI
```

Configuración necesaria para que Material funcione dentro de HSI:

- **`ViewEncapsulation.Emulated`, sin Shadow DOM**, para heredar el theme de HSI. El `.js` publicado no incluye estilos.
- **Contenedor de overlays propio** (`extension-overlay-container.ts`), para que diálogos, selects y datepickers queden por encima de los de HSI.
- **`MAT_DATE_LOCALE` en `es` con date-fns**, igual que HSI.
- **`trackBy` en los `*ngFor` con `mat-option`**: sin `trackBy`, `mat-select` entra en un bucle infinito dentro de HSI.
- **Eventos con `dispatchEvent`** y `bubbles` y `composed` en `true`: los `@Output` de Angular Elements no llegan a HSI.

## Ejemplo de sesión (backend propio)

`servidor.js` sirve el componente y atiende `GET /api/sesion`: lee la cookie `token` de HSI y consulta la API pública de HSI (`GET /api/public-api/user/person/from-token`, con el token en el encabezado `user-token`).

- La API pública requiere una **API key** de un usuario con el rol `API_USERS`. La API key vive solo en el backend, nunca en el `.js`.
- El backend permite CORS con credenciales **solo al origen de HSI**, nunca a cualquier origen.
- El componente llama a `/api/sesion` en el mismo servidor que sirve el `.js`, o a la URL que indique `params.apiURL` en el manifiesto.

Requiere Node.js 18 o superior y un HSI de desarrollo en la misma máquina:

```bash
cd ejemplos/sesion
HSI_API_URL=http://localhost:8080/api HSI_ORIGEN=http://localhost:4200 HSI_API_KEY=<api-key> node servidor.js
```

| Variable | Valor por defecto |
|---|---|
| `PUERTO` | `8084` |
| `HSI_API_URL` | `http://localhost:8080/api` |
| `HSI_ORIGEN` | `http://localhost:4200` |
| `HSI_API_KEY` | (obligatoria) |
| `HSI_API_KEY_HEADER` | `api-key` |

Manifiesto: `http://localhost:8084/definition.json`.
