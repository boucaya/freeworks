import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProyectoListaComponent } from './pages/proyecto-lista.component';

const routes: Routes = [
  { path: '', component: ProyectoListaComponent, title: 'Proyectos · FreeWorks' },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ProyectosRoutingModule {}
