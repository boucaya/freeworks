import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProyectoDetalleComponent } from './pages/proyecto-detalle.component';
import { ProyectoFormularioComponent } from './pages/proyecto-formulario.component';
import { ProyectoListaComponent } from './pages/proyecto-lista.component';

// "nuevo" va antes de ":id" para que no se lea como un identificador
const routes: Routes = [
  { path: '', component: ProyectoListaComponent, title: 'Proyectos · FreeWorks' },
  { path: 'nuevo', component: ProyectoFormularioComponent, title: 'Nuevo proyecto · FreeWorks' },
  { path: ':id/editar', component: ProyectoFormularioComponent, title: 'Editar proyecto · FreeWorks' },
  { path: ':id', component: ProyectoDetalleComponent, title: 'Proyecto · FreeWorks' },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ProyectosRoutingModule {}
