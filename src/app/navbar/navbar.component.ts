import { Component, EnvironmentInjector, inject, runInInjectionContext } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Auth, signOut } from '@angular/fire/auth';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="navbar">
      <a routerLink="/books"> Найти книгу</a>
      <a routerLink="/books/new"> Добавить книгу</a>
      <a routerLink="/favorites"> Избранное</a>
      <button (click)="logout()"> Выйти</button>
    </nav>
    <hr>
  `,
  styleUrls: ['./navbar.component.css'],
})
export class NavbarComponent {
  private auth = inject(Auth);
  private router = inject(Router);
  private injector = inject(EnvironmentInjector);

  async logout() {
    await runInInjectionContext(this.injector, async () => {
      try {
        await signOut(this.auth);
        this.router.navigate(['/auth']);
      } catch (err) {
        console.error('Ошибка выхода:', err);
      }
    });
  }
}
