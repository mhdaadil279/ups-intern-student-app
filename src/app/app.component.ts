import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  template: `
    <header class="topbar">
      <a routerLink="/employees" class="brand">Staffroom</a>
      <a routerLink="/employees/new" class="btn btn-primary">Add employee</a>
    </header>
    <main class="page"><router-outlet /></main>
  `
})
export class AppComponent {}
