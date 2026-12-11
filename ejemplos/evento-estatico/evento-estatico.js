(function (customElements) {
  const STYLES = `
    <style>
      .web-component {
        border: 4px dashed rgba(232, 255, 146, 0.72);
        background-color: rgba(232, 255, 146, 0.05);
        padding: 8px;
      }
      .container {
          margin: 20px;
      }
      .event-info {
          margin: 15px 0;
      }
      button {
          margin-right: 10px;
      }
    </style>`;

  const createTemplate = () => {
    const template = document.createElement('template');
    template.innerHTML = `
            ${STYLES}
            <div class="container">
              <h1>Manejo de Eventos</h1>
              <hr>

              <h3>Nombre del evento: availableToLogout</h3>
              <p class="event-info">Permite al usuario generar el evento 'availableToLogout' con el mensaje 'Este es el mensaje estático' para bloquear el cierre de sesión, o sin mensaje para habilitarlo.</p>

              <button id="denyLogoutButton">BLOQUEAR CIERRE</button>
              <button id="allowLogoutButton">HABILITAR CIERRE</button>

              <hr>

              <h3>Nombre del evento: finishStudy</h3>
              <p class="event-info">Permite al usuario generar el evento 'finishStudy'.</p>

              <button id="finishStudyButton">FINISH STUDY</button>

              <hr>

          </div>
        `;
    return template;
  };
  class MyExtension extends HTMLElement {

    connectedCallback() {

      const template = createTemplate();
      this.attachShadow({ mode: 'open' });
      this.shadowRoot.appendChild(template.content.cloneNode(true));

      // Obtener los botones
      const denyLogoutButton = this.shadowRoot.getElementById('denyLogoutButton');
      const allowLogoutButton = this.shadowRoot.getElementById('allowLogoutButton');
      const createAvailableToLogoutEvent = (message) => {
        return new CustomEvent('availableToLogout', {
          detail: message ? { message } : undefined,
          bubbles: true,
          composed: true
        });
      }

      function denyLogout(mensaje) {
        const mensajeEvento = createAvailableToLogoutEvent(mensaje);
        this.dispatchEvent(mensajeEvento);
      }

      denyLogoutButton.addEventListener('click', function () {
        denyLogout.call(this, 'Este es el mensaje estático'); // Con mensaje: HSI registra un pendiente para el cierre de sesión
      });

      allowLogoutButton.addEventListener('click', function () {
        denyLogout.call(this, null); // Sin mensaje: HSI quita el pendiente
      });

      const finishStudyButton = this.shadowRoot.getElementById('finishStudyButton');
      finishStudyButton.addEventListener('click', () => {
        const event = new CustomEvent('finishStudy', {
          bubbles: true,
          composed: true
        });
        this.dispatchEvent(event);
      });

    }




  }
  // define el web-component
  customElements.define('lamansys-evento-estatico', MyExtension);
})(window.customElements);