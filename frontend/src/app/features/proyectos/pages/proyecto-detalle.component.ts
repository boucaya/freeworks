import { Component, OnInit, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ApiService, aplicarErrores } from '../../../core/api.service';
import { ETIQUETAS, Entregable, Estado, Proyecto, TRANSICIONES } from '../../../core/models';

/** El nombre del archivo simulado debe tener extensión. */
function nombreArchivo(control: AbstractControl): ValidationErrors | null {
  const valido = !control.value || /^[\w\-. ()]+\.\w{1,5}$/.test(control.value);
  return valido ? null : { archivo: 'El nombre debe tener una extensión (ej: informe.pdf).' };
}

@Component({
  selector: 'app-proyecto-detalle',
  standalone: false,
  templateUrl: './proyecto-detalle.component.html',
})
export class ProyectoDetalleComponent implements OnInit {
  private api = inject(ApiService);
  private fb = inject(FormBuilder).nonNullable;
  private id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));

  etiquetas = ETIQUETAS;
  proyecto = signal<Proyecto | null>(null);
  mensaje = signal('');
  errorEntregable = signal('');
  mostrarFormulario = signal(false);

  entregableForm = this.fb.group({
    titulo: ['', [Validators.required, Validators.minLength(3)]],
    descripcion: [''],
    fecha_entrega: ['', Validators.required],
    archivos: this.fb.array([this.nuevoArchivo()]),
  });
  comentarioForm = this.fb.group({
    texto: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(1000)]],
  });

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.api.proyecto(this.id).subscribe({
      next: (p) => {
        this.proyecto.set(p);
        this.mensaje.set('');
      },
      error: () => this.mensaje.set('No se encontró el proyecto.'),
    });
  }

  transiciones(p: Proyecto): Estado[] {
    return TRANSICIONES[p.estado];
  }

  cambiarEstado(estado: Estado) {
    this.mensaje.set('');
    this.api.cambiarEstado(this.id, estado).subscribe({
      next: (p) => this.proyecto.set(p),
      error: (e) => this.mensaje.set(e.error?.estado?.[0] ?? 'No se pudo cambiar el estado.'),
    });
  }

  marcar(e: Entregable) {
    this.api.marcarEntregable(e.id, e.estado === 'ENTREGADO' ? 'PENDIENTE' : 'ENTREGADO').subscribe({
      next: () => this.cargar(),
      error: (err) => this.mensaje.set(err.error?.non_field_errors?.[0] ?? 'No se pudo actualizar.'),
    });
  }

  nuevoArchivo() {
    return this.fb.group({
      nombre: ['', [Validators.required, nombreArchivo]],
      tamano_kb: [100, [Validators.required, Validators.min(1), Validators.max(51200)]],
    });
  }

  get archivos() {
    return this.entregableForm.controls.archivos;
  }

  agregarEntregable() {
    if (this.entregableForm.invalid) {
      this.entregableForm.markAllAsTouched();
      return;
    }
    this.api.crearEntregable({ ...this.entregableForm.getRawValue(), proyecto: this.id }).subscribe({
      next: () => {
        this.entregableForm.reset();
        this.archivos.clear();
        this.archivos.push(this.nuevoArchivo());
        this.mostrarFormulario.set(false);
        this.errorEntregable.set('');
        this.cargar();
      },
      error: (e) => this.errorEntregable.set(aplicarErrores(this.entregableForm, e)),
    });
  }

  comentar() {
    if (this.comentarioForm.invalid) {
      this.comentarioForm.markAllAsTouched();
      return;
    }
    this.api.comentar(this.id, this.comentarioForm.getRawValue().texto).subscribe({
      next: () => {
        this.comentarioForm.reset();
        this.cargar();
      },
      error: (e) => aplicarErrores(this.comentarioForm, e),
    });
  }
}
