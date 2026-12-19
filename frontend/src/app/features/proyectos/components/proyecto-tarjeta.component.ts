import { Component, input } from '@angular/core';
import { Proyecto } from '../../../core/models';

/** Tarjeta de un proyecto en el listado. */
@Component({
  selector: 'app-proyecto-tarjeta',
  standalone: false,
  template: `
    <a class="tarjeta proyecto" [routerLink]="['/proyectos', proyecto().id]">
      <div class="proyecto__cabecera">
        <h2>{{ proyecto().nombre }}</h2>
        <app-etiqueta [valor]="proyecto().estado_visual" />
      </div>
      <p class="texto-suave">{{ proyecto().cliente_nombre }}</p>
      <p>{{ proyecto().descripcion }}</p>
      <div class="proyecto__datos">
        <span>Prioridad: <app-etiqueta [valor]="proyecto().prioridad" /></span>
        <span>Fecha límite: {{ proyecto().fecha_limite | date: 'dd-MM-yyyy' }}</span>
      </div>
      <app-barra-progreso [valor]="proyecto().progreso" />
    </a>
  `,
})
export class ProyectoTarjetaComponent {
  proyecto = input.required<Proyecto>();
}
