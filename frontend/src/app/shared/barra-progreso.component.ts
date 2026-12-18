import { Component, input } from '@angular/core';

@Component({
  selector: 'app-barra-progreso',
  standalone: false,
  template: `
    <div class="progreso" [attr.aria-label]="'Progreso ' + valor() + '%'">
      <div class="progreso__relleno" [style.width.%]="valor()"></div>
    </div>
    <small>{{ valor() }}% entregado</small>
  `,
})
export class BarraProgresoComponent {
  valor = input.required<number>();
}
