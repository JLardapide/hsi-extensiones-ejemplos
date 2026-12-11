(function (customElements) {
  const TAG = 'lamansys-sesion';

  const STYLES = `
    <style>
      .sesion {
        border: 2px dashed #00A0FF;
        padding: 8px 16px;
        font-family: Roboto, "Helvetica Neue", sans-serif;
      }
      .error {
        color: #B00020;
      }
    </style>`;

  // URL del backend de la extensión:
  // - si el manifiesto define "params": { "apiURL": "..." }, se usa esa URL;
  // - si no, se usa /api/sesion en el mismo servidor que sirve este .js.
  //   HSI pasa en "url" la dirección completa del .js.
  const urlDelBackend = (datos) => {
    const apiURL = datos.definitionParams && datos.definitionParams.apiURL;
    return apiURL ? `${apiURL.replace(/\/$/, '')}/sesion` : new URL('/api/sesion', datos.url).toString();
  };

  class Sesion extends HTMLElement {
    connectedCallback() {
      // HSI envía todos los datos en el atributo "params", como JSON
      const datos = JSON.parse(this.getAttribute('params') || '{}');

      const shadow = this.shadowRoot || this.attachShadow({ mode: 'open' });
      shadow.innerHTML = `${STYLES}<div class="sesion"><p>Cargando la sesión…</p></div>`;

      // Permite cancelar el pedido si HSI desmonta el componente antes de que responda.
      this.controlador = new AbortController();

      // credentials: 'include' hace que el navegador envíe la cookie de sesión de HSI
      // al backend de la extensión.
      fetch(urlDelBackend(datos), { credentials: 'include', signal: this.controlador.signal })
        .then((respuesta) =>
          respuesta.json().catch(() => ({})).then((cuerpo) => {
            if (!respuesta.ok) {
              throw new Error(cuerpo.error || `El backend respondió ${respuesta.status}`);
            }
            return cuerpo;
          }),
        )
        .then((persona) => this.mostrarPersona(persona))
        .catch((error) => {
          if (error.name !== 'AbortError') {
            this.mostrarError(error);
          }
        });
    }

    disconnectedCallback() {
      this.controlador.abort();
    }

    mostrarPersona(persona) {
      const nombre = [persona.nombre, persona.apellido].filter(Boolean).join(' ') || 'sin nombre';
      this.mostrar([
        ['h3', `Bienvenido/a, ${nombre}`],
        ['p', `Sesión iniciada en HSI como ${persona.email || 'sin email'}.`],
      ]);
    }

    mostrarError(error) {
      this.mostrar([['p', `No se pudo obtener la sesión: ${error.message}`, 'error']]);
    }

    // textContent evita interpretar como HTML los datos que llegan del backend.
    mostrar(lineas) {
      const contenedor = this.shadowRoot.querySelector('.sesion');
      contenedor.replaceChildren(
        ...lineas.map(([etiqueta, texto, clase]) => {
          const elemento = document.createElement(etiqueta);
          elemento.textContent = texto;
          if (clase) {
            elemento.className = clase;
          }
          return elemento;
        }),
      );
    }
  }

  // El mismo .js puede cargarse más de una vez si varios slots de una misma
  // pantalla lo piden a la vez: se define el tag solo si no existe.
  if (!customElements.get(TAG)) {
    customElements.define(TAG, Sesion);
  }
})(window.customElements);
