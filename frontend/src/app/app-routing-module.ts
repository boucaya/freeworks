import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'proyectos' },
  { path: 'proyectos', loadChildren: () => import('./features/proyectos/proyectos.module').then((m) => m.ProyectosModule) },
  { path: '**', redirectTo: 'proyectos' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
