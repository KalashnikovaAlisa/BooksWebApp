import { Component, Inject } from '@angular/core';
import { Auth, createUserWithEmailAndPassword, authState } from '@angular/fire/auth';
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

  constructor(@Inject(Auth) private auth: Auth) {}

  async register() {
    try {
      await createUserWithEmailAndPassword(this.auth, this.email, this.password);
      alert('Регистрация успешна!');
    } catch (error) {
      alert(`Ошибка: ${error}`);
    }
  }
}