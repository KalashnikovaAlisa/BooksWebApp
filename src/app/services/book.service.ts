import { inject, Injectable } from '@angular/core';
import {
  Firestore,
  collection,
  collectionData,
  doc,
  docData,
  query,
  where,
  addDoc,
  setDoc,
  getDocs,
  deleteDoc,
  DocumentData
} from '@angular/fire/firestore';
import { Auth, authState } from '@angular/fire/auth';
import { Book, UserBookStatus } from '../models/book.model';
import {
  Observable,
  from,
  of,
  switchMap,
  map,
  catchError,
  firstValueFrom
} from 'rxjs';

@Injectable({ providedIn: 'root' })
export class BookService {
  private firestore = inject(Firestore);
  private auth = inject(Auth);
  user$ = authState(this.auth);

  private mapToBook(data: DocumentData, id?: string): Book {
    return {
      id: id ?? data['id'],
      title: data['title'] ?? '',
      author: data['author'] ?? '',
      genre: data['genre'] ?? ''
    };
  }

  getAllBooks(): Observable<Book[]> {
    const booksRef = collection(this.firestore, 'books'); 
    return collectionData(booksRef, { idField: 'id' }).pipe(
      map(books => books.map(book => this.mapToBook(book))),
      catchError(error => {
        console.error('Error fetching books:', error);
        return of([]);
      })
    );
  }

  searchBooks(term: string): Observable<Book[]> {
    return this.getAllBooks().pipe(
      map(books =>
        books.filter(
          b =>
            b.title.toLowerCase().includes(term.toLowerCase()) ||
            b.author.toLowerCase().includes(term.toLowerCase())
        )
      )
    );
  }

  getBooksByGenre(genre: string): Observable<Book[]> {
    return this.getAllBooks().pipe(
      map(books => books.filter(b => b.genre === genre))
    );
  }

  getBookById(id: string): Observable<Book | undefined> {
    const bookRef = doc(this.firestore, `books/${id}`); 
    return docData(bookRef, { idField: 'id' }).pipe(
      map(data => (data ? this.mapToBook(data) : undefined))
    );
  }

  getFavoriteBooks(): Observable<(Book & { status?: string; rating?: number })[]> {
  return this.user$.pipe(
    switchMap(user => {
      if (!user) return of([]);

      const statusesRef = collection(this.firestore, 'userBookStatus');
      const q = query(statusesRef, where('userId', '==', user.uid));

      return from(getDocs(q)).pipe(
        switchMap(snapshot => {
          const statuses = snapshot.docs.map(d => ({
            id: d.id,
            ...(d.data() as UserBookStatus)
          }));

          if (statuses.length === 0) return of([]);

          return this.getAllBooks().pipe(
            map(books => {
              return books
                .filter(book => statuses.some(st => st.bookId === book.id))
                .map(book => ({
                  ...book,
                  status: statuses.find(st => st.bookId === book.id)?.status,
                  rating: statuses.find(st => st.bookId === book.id)?.rating
                }));
            })
          );
        }),
        catchError(error => {
          console.error('Error fetching favorite books:', error);
          return of([]);
        })
      );
    })
  );
}

  async updateBookStatus(bookId: string, status: 'want-to-read' | 'reading' | 'completed'): Promise<void> {
    const user = await firstValueFrom(this.user$);
    if (!user) return;

    const docRef = doc(this.firestore, 'userBookStatus', `${user.uid}_${bookId}`);
    await setDoc(docRef, { bookId, userId: user.uid, status }, { merge: true });
  }

  async updateBookRating(bookId: string, rating: number): Promise<void> {
    const user = await firstValueFrom(this.user$);
    if (!user) return;

    const docRef = doc(this.firestore, 'userBookStatus', `${user.uid}_${bookId}`);
    await setDoc(docRef, { bookId, userId: user.uid, rating }, { merge: true });
  }

  addBook(book: Book): Observable<string> {
    const booksRef = collection(this.firestore, 'books');
    return from(addDoc(booksRef, book)).pipe(
      map(ref => ref.id),
      catchError(error => {
        console.error('Error adding book:', error);
        throw error;
      })
    );
  }

  addToFavorites(book: Book, status: 'want-to-read' | 'reading' | 'completed') {
  const bookRef = doc(this.firestore, `favorites/${book.id}`);
  return setDoc(bookRef, {
      ...book,
      status,
      rating: null,
      isFavorite: true
    }, { merge: true });
  }

  async removeFromFavorites(bookId: string): Promise<void> {
    const user = await firstValueFrom(this.user$);
    if (!user) return;

    const docRef = doc(this.firestore, 'userBookStatus', `${user.uid}_${bookId}`);
    try {
      await deleteDoc(docRef);
    } catch (error) {
      console.error('Error removing book from favorites:', error);
      throw error;
    }
  }
  async toggleFavorite(book: Book): Promise<void> {
  const user = await firstValueFrom(this.user$);
  if (!user) return;

  const docRef = doc(this.firestore, 'userBookStatus', `${user.uid}_${book.id}`);
  const snap = await getDocs(
    query(
      collection(this.firestore, 'userBookStatus'),
      where('userId', '==', user.uid),
      where('bookId', '==', book.id)
    )
  );

  if (!snap.empty) {
    await deleteDoc(docRef); 
  } else {
    await setDoc(docRef, { bookId: book.id, userId: user.uid, status: 'want-to-read' });
  }
}


}
