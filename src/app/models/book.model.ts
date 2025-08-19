export interface Book {
  id?: string;
  title: string;
  author: string;
  genre: string;
}

export interface UserBookStatus {
  bookId: string;
  userId: string;
  status: 'want-to-read' | 'reading' | 'completed';
  rating?: number;
}
