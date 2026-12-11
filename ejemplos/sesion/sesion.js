(function (customElements) {
  const TAG = 'lamansys-sesion';

  // Endpoint de HSI que devuelve el usuario de la sesión. Es una API interna de
  // HSI (la que usa su propio frontend), no un contrato público: puede cambiar.
  // La URL es relativa: el componente se ejecuta dentro de la página de HSI, así
  // que el pedido va al mismo servidor de HSI y el navegador envía la cookie de
  // sesión ("token") automáticamente. La cookie es HttpOnly: JavaScript no puede
  // leerla, pero sí usarla de esta forma.
  const URL_USUARIO = '/api/account/info';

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

  const dos = (n) => String(n).padStart(2, '0');

  // previousLogin llega como { date: { day, month, year }, time: { hours, minutes } }
  const formatearFecha = (fechaHora) => {
    if (!fechaHora || !fechaHora.date) {
      return 'sin datos';
    }
    const { day, month, year } = fechaHora.date;
    const { hours = 0, minutes = 0 } = fechaHora.time || {};
    return `${dos(day)}/${dos(month)}/${year} ${dos(hours)}:${dos(minutes)}`;
  };

  class Sesion extends HTMLElement {
    connectedCallback() {
      const shadow = this.shadowRoot || this.attachShadow({ mode: 'open' });
      shadow.innerHTML = `${STYLES}<div class="sesion"><p>Cargando la sesión…</p></div>`;

      // Permite cancelar el pedido si HSI desmonta el componente antes de que responda.
      this.controlador = new AbortController();

      fetch(URL_USUARIO, { credentials: 'include', signal: this.controlador.signal })
        .then((respuesta) => {
          if (!respuesta.ok) {
            throw new Error(`HSI respondió ${respuesta.status}`);
          }
          return respuesta.json();
        })
        .then((usuario) => this.mostrarUsuario(usuario))
        .catch((error) => {
          if (error.name !== 'AbortError') {
            this.mostrarError(error);
          }
        });
    }

    disconnectedCallback() {
      this.controlador.abort();
    }

    mostrarUsuario(usuario) {
      const persona = usuario.personDto || {};
      const nombre = [persona.firstName, persona.lastName].filter(Boolean).join(' ') || 'sin nombre';
      this.mostrar([
        ['h3', `Bienvenido/a, ${nombre}`],
        ['p', `Sesión iniciada como ${usuario.email || 'sin email'}.`],
        ['p', `Último ingreso: ${formatearFecha(usuario.previousLogin)}`],
      ]);
    }

    mostrarError(error) {
      this.mostrar([
        ['p', `No se pudo obtener la sesión: ${error.message}.`, 'error'],
        ['p', 'Este componente solo funciona dentro de HSI, con una sesión iniciada.'],
      ]);
    }

    // textContent evita interpretar como HTML los datos que llegan de HSI.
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
