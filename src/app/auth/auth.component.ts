// auth.component.ts
import { Component } from '@angular/core';
import { Auth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from '@angular/fire/auth';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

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

  constructor(private auth: Auth, private router: Router) {}

  onSubmit() {
    this.isLoginMode ? this.login() : this.register();
  }

  async login() {
    try {
      await signInWithEmailAndPassword(this.auth, this.email, this.password);
      this.router.navigate(['/books']);
    } catch (error: any) {
      alert(this.getErrorMessage(error));
    }
  }

  async register() {
    try {
      await createUserWithEmailAndPassword(this.auth, this.email, this.password);
      this.router.navigate(['/books']);
    } catch (error: any) {
      alert(this.getErrorMessage(error));
    }
  }

  toggleMode() {
    this.isLoginMode = !this.isLoginMode;
  }

  private getErrorMessage(error: any): string {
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