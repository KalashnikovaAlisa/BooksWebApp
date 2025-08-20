// auth.component.ts
import { Component, inject } from '@angular/core';
import { Auth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from '@angular/fire/auth';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { BookService } from '../services/book.service';
import { FirebaseError } from '@angular/fire/app';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.css']
})
export class AuthComponent {
  email = '';
  password = '';
  isLoginMode = true;
  private auth = inject(Auth);

  private router = inject(Router);
  private bookService = inject(BookService);

  onSubmit() {
    if (this.isLoginMode) {
      this.login();
    } else {
      this.register();
    }
  }

  async login() {
    try {
      await signInWithEmailAndPassword(this.auth, this.email, this.password);
      this.router.navigate(['/books']);
    } catch (error: unknown) {
      if (error instanceof FirebaseError) {
        alert(this.getErrorMessage(error));
      } else {
        alert('Неизвестная ошибка');
      }
    }
  }

  async register() {
    try {
      await createUserWithEmailAndPassword(this.auth, this.email, this.password);
      this.router.navigate(['/books']);
    } catch (error: unknown) {
      if (error instanceof FirebaseError) {
        alert(this.getErrorMessage(error));
      } else {
        alert('Неизвестная ошибка');
      }
    }
  }

  toggleMode() {
    this.isLoginMode = !this.isLoginMode;
  }

  private getErrorMessage(error: FirebaseError): string {
    switch (error.code) {
      case 'auth/email-already-in-use': return 'Этот email уже зарегистрирован';
      case 'auth/invalid-email': return 'Неверный формат email';
      case 'auth/weak-password': return 'Пароль слишком простой (минимум 6 символов)';
      case 'auth/user-not-found': return 'Пользователь с таким email не найден';
      case 'auth/wrong-password': return 'Неверный пароль';
      default: return `Ошибка: ${error.message}`;
    }
  }
}