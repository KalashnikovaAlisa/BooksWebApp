import { Component, Inject } from '@angular/core';
import { 
  Auth, 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword 
} from '@angular/fire/auth';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.css'],
})
export class AuthComponent {
  email = '';
  password = '';
  isLoginMode = true; 

  constructor(@Inject(Auth) private auth: Auth) {}

  onSubmit() {
  if (this.isLoginMode) {
    this.login();
  } else {
    this.register();
  }
}

  // Метод для входа
  async login() {
  try {
    await signInWithEmailAndPassword(this.auth, this.email, this.password);
    alert('Вход выполнен успешно!');
  } catch (error) {
    this.handleError(error);
  }
}

  
  async register() {
  try {
    await createUserWithEmailAndPassword(this.auth, this.email, this.password);
    alert('Регистрация успешна!');
  } catch (error) {
    this.handleError(error); 
  }
}

  
  toggleMode() { 
    this.isLoginMode = !this.isLoginMode;
  }

  private handleError(error: any) {
    const errorMessage = this.getErrorMessage(error);
    alert(errorMessage);
  }

  private getErrorMessage(error: any): string {
    switch(error.code) {
      case 'auth/email-already-in-use':
        return 'Этот email уже зарегистрирован';
      case 'auth/invalid-email':
        return 'Неверный формат email';
      case 'auth/weak-password':
        return 'Пароль слишком простой (минимум 6 символов)';
      case 'auth/user-not-found':
        return 'Пользователь с таким email не найден';
      case 'auth/wrong-password':
        return 'Неверный пароль';
      default:
        return `Ошибка: ${error.message}`;
    }
  }
}