import { Component, OnInit, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService, aplicarErrores } from '../../../core/api.service';
import { Cliente } from '../../../core/models';

/** La fecha límite no puede ser anterior a la fecha de inicio. */
function fechasValidas(grupo: AbstractControl): ValidationErrors | null {
  const { fecha_inicio, fecha_limite } = grupo.value;
  const limite = grupo.get('fecha_limite');
  if (fecha_inicio && fecha_limite && fecha_limite < fecha_inicio) {
    limite?.setErrors({ fecha: 'La fecha límite no puede ser anterior a la fecha de inicio.' });
  } else if (limite?.hasError('fecha')) {
    limite.setErrors(null);
  }
  return null;
}

/** El año de la fecha debe estar entre 2000 y 2100. */
function anioValido(control: AbstractControl): ValidationErrors | null {
  const anio = Number(String(control.value).slice(0, 4));
  return !control.value || (anio >= 2000 && anio <= 2100)
    ? null
    : { anio: 'La fecha debe estar entre los años 2000 y 2100.' };
}

@Component({
  selector: 'app-proyecto-formulario',
  standalone: false,
  templateUrl: './proyecto-formulario.component.html',
})
export class ProyectoFormularioComponent implements OnInit {
  private api = inject(ApiService);
  private router = inject(Router);
  protected id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id')) || undefined;

  editando = !!this.id;
  clientes = signal<Cliente[]>([]);
  guardando = signal(false);
  error = signal('');

  form = inject(FormBuilder).nonNullable.group(
    {
      nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(150)]],
      descripcion: ['', [Validators.required, Validators.minLength(10)]],
      cliente: ['', Validators.required],
      prioridad: ['MEDIA', Validators.required],
      fecha_inicio: ['', [Validators.required, anioValido]],
      fecha_limite: ['', [Validators.required, anioValido]],
    },
    { validators: fechasValidas },
  );

  ngOnInit() {
    this.api.clientes().subscribe((c) => this.clientes.set(c));
    if (this.id) {
      this.api.proyecto(this.id).subscribe((p) => this.form.patchValue({ ...p, cliente: String(p.cliente) }));
    }
  }

  guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.guardando.set(true);
    const datos = { ...this.form.getRawValue(), cliente: Number(this.form.value.cliente) };
    this.api.guardarProyecto(datos, this.id).subscribe({
      next: (p) => this.router.navigate(['/proyectos', p.id]),
      error: (e) => {
        this.error.set(aplicarErrores(this.form, e));
        this.guardando.set(false);
      },
    });
  }
}
