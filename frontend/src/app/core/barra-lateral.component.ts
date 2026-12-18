import { Component } from '@angular/core';

@Component({
  selector: 'app-barra-lateral',
  standalone: false,
  template: `
    <aside class="barra-lateral">
      <a class="marca" routerLink="/">Free<span>Works</span></a>
      <nav>
        <a routerLink="/tablero" routerLinkActive="activo">Tablero</a>
        <a routerLink="/proyectos" routerLinkActive="activo" [routerLinkActiveOptions]="{ exact: true }">Proyectos</a>
        <a routerLink="/proyectos/nuevo" routerLinkActive="activo">Nuevo proyecto</a>
      </nav>
    </aside>
  `,
})
export class BarraLateralComponent {}
