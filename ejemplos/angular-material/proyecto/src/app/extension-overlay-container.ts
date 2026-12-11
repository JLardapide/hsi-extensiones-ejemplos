import { Injectable } from '@angular/core';
import { OverlayContainer } from '@angular/cdk/overlay';

/**
 * La extensión trae su propia copia de Angular, con su propio contenedor de
 * overlays (diálogos, selects, datepickers). HSI tiene el suyo, y los dos usan
 * la clase "cdk-overlay-container" con el mismo z-index. Según cuál se cree
 * último, los overlays de la extensión pueden quedar debajo de los de HSI.
 *
 * Este contenedor agrega una clase propia y un z-index mayor, para que los
 * overlays de la extensión queden siempre por encima.
 */
@Injectable()
export class ExtensionOverlayContainer extends OverlayContainer {
  protected override _createContainer(): void {
    super._createContainer();
    this._containerElement.classList.add('lamansys-overlay-container');
    this._containerElement.style.zIndex = '1100';
  }
}
