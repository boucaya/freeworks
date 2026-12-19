import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'tablero' },
  { path: 'tablero', loadChildren: () => import('./features/tablero/tablero.module').then((m) => m.TableroModule) },
  { path: 'proyectos', loadChildren: () => import('./features/proyectos/proyectos.module').then((m) => m.ProyectosModule) },
  { path: '**', redirectTo: 'tablero' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
