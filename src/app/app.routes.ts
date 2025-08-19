import { Routes } from '@angular/router';
import { BooksPageComponent } from './books/books-page/books-page.component';
import { FavoritesPageComponent } from './books/favourites-page/favourites-page.component';
import { AddBookComponent } from './books/add.book/add.book.component';
import { AuthComponent } from './auth/auth.component'; 

export const routes: Routes = [
  { path: '', redirectTo: 'auth', pathMatch: 'full' },
  { path: 'auth', component: AuthComponent },
  { path: 'books', component: BooksPageComponent },
  { path: 'books/new', component: AddBookComponent },
  { path: 'favorites', component: FavoritesPageComponent }
];
