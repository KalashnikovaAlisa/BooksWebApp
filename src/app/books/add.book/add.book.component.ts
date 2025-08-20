import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { BookService } from '../../services/book.service';
import { Book } from '../../models/book.model';
import { NavbarComponent } from '../../navbar/navbar.component';

@Component({
  selector: 'app-add-book',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent],
  templateUrl: './add-book.component.html',
  styleUrls: ['./add-book.css'],
})
export class AddBookComponent {
  book: Book = {
    title: '',
    author: '',
    genre: ''
  };

  private bookService = inject(BookService);
  private router = inject(Router);

  async addBook() {
    if (!this.book.title || !this.book.author || !this.book.genre) {
      alert('Заполни все поля!');
      return;
    }
    try {
      await this.bookService.addBook(this.book);
      alert('Книга добавлена!');
      this.router.navigate(['/books']);
    } catch (err) {
      console.error('Ошибка при добавлении книги:', err);
    }
  }
}
