import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

/** Muestra el primer error de un campo cuando el usuario ya lo tocó. */
@Component({
  selector: 'app-campo-error',
  standalone: false,
  // Eager: el estado del formulario cambia sin que cambie el input del componente
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    @if (control().touched && mensaje(); as texto) {
      <small class="error">{{ texto }}</small>
    }
  `,
})
export class CampoErrorComponent {
  control = input.required<AbstractControl>();

  mensaje(): string | null {
    const e = this.control().errors;
    if (!e) return null;
    if (e['required']) return 'Este campo es obligatorio.';
    if (e['minlength']) return `Debe tener al menos ${e['minlength'].requiredLength} caracteres.`;
    if (e['maxlength']) return `Debe tener como máximo ${e['maxlength'].requiredLength} caracteres.`;
    if (e['min'] || e['max']) return 'El valor está fuera del rango permitido.';
    // Los validadores propios y la API entregan el mensaje como texto
    return Object.values(e).find((v) => typeof v === 'string') ?? 'El valor no es válido.';
  }
}
