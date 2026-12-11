import { Component, Inject, ViewEncapsulation } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

import { Resumen } from '../modelos';

@Component({
  selector: 'app-resumen-dialog',
  templateUrl: './resumen-dialog.component.html',
  encapsulation: ViewEncapsulation.Emulated,
})
export class ResumenDialogComponent {
  readonly fecha: string;

  constructor(@Inject(MAT_DIALOG_DATA) readonly resumen: Resumen) {
    // Fecha en español con date-fns, igual que el datepicker.
    this.fecha = resumen.fecha ? format(resumen.fecha, "EEEE d 'de' MMMM 'de' yyyy", { locale: es }) : '';
  }
}
