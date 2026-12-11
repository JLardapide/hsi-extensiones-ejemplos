(function (customElements) {
  const TAG = 'lamansys-prueba';

  const STYLES = `
    <style>
      .prueba {
        display: inline-block;
        border: 2px dashed #00A0FF;
        padding: 2px 8px;
        font: 12px Roboto, "Helvetica Neue", sans-serif;
      }
    </style>`;

  class Prueba extends HTMLElement {
    connectedCallback() {
      // HSI envía todos los datos en el atributo "params", como JSON
      const paramsAttribute = JSON.parse(this.getAttribute('params') || '{}');

      const shadow = this.shadowRoot || this.attachShadow({ mode: 'open' });
      shadow.innerHTML = `${STYLES}<span class="prueba"></span>`;
      // textContent evita interpretar el título como HTML
      shadow.querySelector('.prueba').textContent =
        `Extensión de prueba: ${paramsAttribute.title || 'sin título'}`;
    }
  }

  // El mismo .js puede cargarse más de una vez si varios slots de una misma
  // pantalla lo piden a la vez: se define el tag solo si no existe.
  if (!customElements.get(TAG)) {
    customElements.define(TAG, Prueba);
  }
})(window.customElements);
