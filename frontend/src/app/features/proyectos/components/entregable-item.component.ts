import { Component, input, output } from '@angular/core';
import { Entregable } from '../../../core/models';

/** Fila de un entregable con sus archivos y el botón para marcarlo. */
@Component({
  // Se usa sobre un <li> para que la lista mantenga un HTML válido
  selector: 'li[app-entregable-item]',
  standalone: false,
  host: { '[class.lista__atrasado]': 'entregable().atrasado' },
  template: `
    @let e = entregable();
    <div>
      <strong>{{ e.titulo }}</strong>
      <app-etiqueta [valor]="e.atrasado ? 'ATRASADO' : e.estado" />
      <p class="texto-suave">Entrega: {{ e.fecha_entrega | date: 'dd-MM-yyyy' }}@if (e.descripcion) { · {{ e.descripcion }}}</p>
      @for (a of e.archivos; track a.nombre) {
        <small class="archivo">{{ a.nombre }} ({{ a.tamano_kb }} KB)</small>
      }
    </div>
    @if (!bloqueado()) {
      <button class="boton boton--secundario" (click)="marcar.emit()">
        {{ e.estado === 'ENTREGADO' ? 'Marcar pendiente' : 'Marcar entregado' }}
      </button>
    }
  `,
})
export class EntregableItemComponent {
  entregable = input.required<Entregable>();
  /** true cuando el proyecto está finalizado y no se puede modificar. */
  bloqueado = input(false);
  marcar = output<void>();
}
