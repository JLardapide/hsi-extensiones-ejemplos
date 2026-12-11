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
              <p class="event-info">Permite al usuario generar el evento 'availableToLogout'. El evento generado contendrá la información que contiene el campo de escritura que se encuentra a la izquierda del botón y, en caso de que el campo esté vacío, el mensaje también lo será.</p>

              <input type="text" id="input" placeholder="Mensaje..." />
              <button id="availableToLogoutButton">GENERAR EVENTO</button>
              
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

      // Obtener el botón y el input
      const availableToLogoutButton = this.shadowRoot.getElementById('availableToLogoutButton');
      const inputMensaje = this.shadowRoot.getElementById('input');
      const createAvailableToLogoutEvent = (message) => {
        return new CustomEvent('availableToLogout', {
          detail: message ? { message } : undefined,
          bubbles: true,
          composed: true
        });
      }

      function denyLogout(mensaje) {
        const mensajeEvento = createAvailableToLogoutEvent(mensaje); // Usar el valor del input
        this.dispatchEvent(mensajeEvento);
      }

      availableToLogoutButton.addEventListener('click', function () {
        const mensaje = inputMensaje.value; // Obtener el valor del input        
        denyLogout.call(this, mensaje); // Llamar a denyLogout con el valor del input
      });

    }

  }
  // define el web-component
  customElements.define('lamansys-hsi-events', MyExtension);
})(window.customElements);


