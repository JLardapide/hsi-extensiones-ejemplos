import { DoBootstrap, Injector, NgModule } from '@angular/core';
import { createCustomElement } from '@angular/elements';
import { ReactiveFormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { OverlayContainer } from '@angular/cdk/overlay';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDateFnsModule } from '@angular/material-date-fns-adapter';
import { es } from 'date-fns/locale';

import { EjemploMaterialComponent } from './ejemplo-material.component';
import { ExtensionOverlayContainer } from './extension-overlay-container';
import { ResumenDialogComponent } from './resumen-dialog/resumen-dialog.component';

// Tag del web component: con guion y con un prefijo propio, para no chocar
// con otras extensiones.
const TAG = 'lamansys-ejemplo-material';

@NgModule({
  declarations: [EjemploMaterialComponent, ResumenDialogComponent],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatDatepickerModule,
    MatDateFnsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  providers: [
    // Fechas en español con date-fns, igual que HSI.
    { provide: MAT_DATE_LOCALE, useValue: es },
    // Contenedor propio para diálogos, selects y datepickers de la extensión.
    { provide: OverlayContainer, useClass: ExtensionOverlayContainer },
  ],
})
export class AppModule implements DoBootstrap {
  constructor(private readonly injector: Injector) {}

  // No hay bootstrap de un componente raíz: el módulo solo registra el web component.
  ngDoBootstrap(): void {
    if (!customElements.get(TAG)) {
      customElements.define(TAG, createCustomElement(EjemploMaterialComponent, { injector: this.injector }));
    }
  }
}
