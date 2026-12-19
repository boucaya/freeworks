import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { environment } from '../../environments/environment';
import { Cliente, Comentario, Entregable, Estado, Proyecto, Tablero } from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private url = environment.apiUrl;

  clientes() {
    return this.http.get<Cliente[]>(`${this.url}/clientes/`);
  }

  proyectos(filtros: Record<string, string> = {}) {
    // Solo se envían los filtros con valor
    const params = new HttpParams({
      fromObject: Object.fromEntries(Object.entries(filtros).filter(([, v]) => v)),
    });
    return this.http.get<Proyecto[]>(`${this.url}/proyectos/`, { params });
  }

  proyecto(id: number) {
    return this.http.get<Proyecto>(`${this.url}/proyectos/${id}/`);
  }

  guardarProyecto(datos: object, id?: number) {
    return id
      ? this.http.put<Proyecto>(`${this.url}/proyectos/${id}/`, datos)
      : this.http.post<Proyecto>(`${this.url}/proyectos/`, datos);
  }

  cambiarEstado(id: number, estado: Estado) {
    return this.http.post<Proyecto>(`${this.url}/proyectos/${id}/cambiar-estado/`, { estado });
  }

  crearEntregable(datos: Partial<Entregable>) {
    return this.http.post<Entregable>(`${this.url}/entregables/`, datos);
  }

  marcarEntregable(id: number, estado: Entregable['estado']) {
    return this.http.patch<Entregable>(`${this.url}/entregables/${id}/`, { estado });
  }

  comentar(proyecto: number, texto: string) {
    return this.http.post<Comentario>(`${this.url}/comentarios/`, { proyecto, texto });
  }

  tablero() {
    return this.http.get<Tablero>(`${this.url}/tablero/`);
  }
}

/** Muestra en cada campo del formulario los errores que devuelve la API. Retorna el error general, si hay. */
export function aplicarErrores(form: FormGroup, error: HttpErrorResponse): string {
  if (error.status !== 400) {
    return 'No se pudo conectar con el servidor. Intenta de nuevo.';
  }
  const general: string[] = [];
  for (const [campo, mensajes] of Object.entries(error.error ?? {})) {
    const control = form.get(campo);
    const texto = Array.isArray(mensajes) ? mensajes.join(' ') : 'Revisa este campo.';
    if (control) {
      control.setErrors({ servidor: texto });
      control.markAsTouched();
    } else {
      general.push(texto);
    }
  }
  return general.join(' ');
}
