export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'member';
  created_at?: string;
}

export interface Book {
  id: number;
  title: string;
  author: string;
  isbn?: string;
  genre?: string;
  publisher?: string;
  published_year?: number;
  total_copies: number;
  available_copies: number;
  cover_url?: string;
  description?: string;
  created_at?: string;
}

export interface Borrow {
  id: number;
  user_id: number;
  book_id: number;
  borrowed_at: string;
  due_date: string;
  returned_at?: string;
  status: 'borrowed' | 'returned' | 'overdue';
  book_title?: string;
  author?: string;
  cover_url?: string;
  genre?: string;
  user_name?: string;
  user_email?: string;
}

export interface DashboardStats {
  totalBooks: number;
  totalUsers: number;
  activeBorrows: number;
  overdue: number;
  recentBorrows: Borrow[];
}

export interface BooksResponse {
  books: Book[];
  total: number;
  page: number;
  totalPages: number;
}
