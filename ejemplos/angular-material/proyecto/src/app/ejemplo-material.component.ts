import { Component, ElementRef, Input, OnDestroy, ViewEncapsulation } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Subscription } from 'rxjs';

import { Especialidad, ParametrosHsi, Resumen } from './modelos';
import { ResumenDialogComponent } from './resumen-dialog/resumen-dialog.component';

@Component({
  selector: 'app-ejemplo-material',
  templateUrl: './ejemplo-material.component.html',
  styleUrls: ['./ejemplo-material.component.scss'],
  // Sin Shadow DOM: el componente hereda por cascada el theme de Material de HSI.
  encapsulation: ViewEncapsulation.Emulated,
})
export class EjemploMaterialComponent implements OnDestroy {
  // HSI pasa todo en un único atributo "params": un JSON con title,
  // componentName, url, params (valores del slot) y definitionParams.
  @Input() set params(valor: string | null) {
    this.datos = valor ? (JSON.parse(valor) as ParametrosHsi) : null;
  }

  datos: ParametrosHsi | null = null;

  readonly especialidades: Especialidad[] = [
    { id: 1, nombre: 'Clínica médica' },
    { id: 2, nombre: 'Pediatría' },
    { id: 3, nombre: 'Cardiología' },
    { id: 4, nombre: 'Oftalmología' },
  ];

  readonly formulario = new FormGroup({
    motivo: new FormControl('', { nonNullable: true, validators: Validators.required }),
    especialidad: new FormControl<Especialidad | null>(null, Validators.required),
    fecha: new FormControl<Date | null>(null, Validators.required),
  });

  private hayPendiente = false;
  private readonly suscripciones = new Subscription();

  constructor(
    private readonly host: ElementRef<HTMLElement>,
    private readonly dialog: MatDialog,
  ) {
    // Mientras el formulario tenga cambios sin confirmar, HSI registra un
    // pendiente para el cierre de sesión.
    this.suscripciones.add(
      this.formulario.valueChanges.subscribe(() => this.actualizarPendiente(this.formulario.dirty)),
    );
  }

  // Sin trackBy, mat-select con *ngFor entra en un bucle infinito dentro de HSI.
  trackById(_indice: number, especialidad: Especialidad): number {
    return especialidad.id;
  }

  revisar(): void {
    const { motivo, especialidad, fecha } = this.formulario.getRawValue();
    const resumen: Resumen = { motivo, especialidad: especialidad?.nombre ?? '', fecha };

    const dialogo = this.dialog.open<ResumenDialogComponent, Resumen, boolean>(ResumenDialogComponent, {
      data: resumen,
      width: '400px',
    });

    this.suscripciones.add(
      dialogo.afterClosed().subscribe((confirmado) => {
        if (confirmado) {
          // reset() deja el formulario sin cambios y quita el pendiente.
          this.formulario.reset();
        }
      }),
    );
  }

  // HSI desmonta el componente al cambiar de pantalla: se cierran las
  // suscripciones y los diálogos abiertos.
  ngOnDestroy(): void {
    this.suscripciones.unsubscribe();
    this.dialog.closeAll();
  }

  private actualizarPendiente(hayPendiente: boolean): void {
    if (hayPendiente === this.hayPendiente) {
      return;
    }
    this.hayPendiente = hayPendiente;
    // Con detail.message, HSI agrega un pendiente; sin detail, lo quita.
    // bubbles y composed hacen que el evento llegue al document, donde escucha HSI.
    this.host.nativeElement.dispatchEvent(
      new CustomEvent('availableToLogout', {
        detail: hayPendiente ? { message: 'Hay un formulario sin confirmar.' } : undefined,
        bubbles: true,
        composed: true,
      }),
    );
  }
}
