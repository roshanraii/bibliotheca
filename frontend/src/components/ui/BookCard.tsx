import { Book } from '../../types';
import { BookOpen, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Props {
  book: Book;
  onBorrow?: (id: number) => void;
  borrowing?: boolean;
  isLoggedIn?: boolean;
}

export default function BookCard({ book, onBorrow, borrowing, isLoggedIn }: Props) {
  const available = book.available_copies > 0;

  return (
    <div className="card hover:shadow-md transition-shadow flex flex-col">
      <div className="relative h-48 bg-parchment rounded-t-xl overflow-hidden">
        {book.cover_url ? (
          <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2">
            <BookOpen className="w-12 h-12 text-ink-300" />
          </div>
        )}
        {book.genre && (
          <span className="absolute top-2 left-2 badge bg-white/90 text-ink-700 shadow-sm">{book.genre}</span>
        )}
        <span className={`absolute top-2 right-2 badge ${available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {available ? `${book.available_copies} avail.` : 'Unavailable'}
        </span>
      </div>

      <div className="p-4 flex flex-col flex-1 gap-3">
        <div>
          <Link to={`/books/${book.id}`} className="font-display font-semibold text-ink-900 hover:text-ink-600 transition-colors leading-tight line-clamp-2">
            {book.title}
          </Link>
          <p className="text-sm text-ink-500 mt-1">{book.author}</p>
          {book.published_year && <p className="text-xs text-ink-400 mt-0.5">{book.published_year}</p>}
        </div>

        {book.description && (
          <p className="text-xs text-ink-500 line-clamp-2 flex-1">{book.description}</p>
        )}

        <div className="flex items-center justify-between mt-auto pt-3 border-t border-ink-100">
          <div className="flex items-center gap-1 text-xs text-ink-400">
            <Users className="w-3.5 h-3.5" />
            <span>{book.total_copies} {book.total_copies === 1 ? 'copy' : 'copies'}</span>
          </div>
          {isLoggedIn && onBorrow && (
            <button
              onClick={() => onBorrow(book.id)}
              disabled={!available || borrowing}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                available ? 'btn-primary py-1.5' : 'bg-ink-100 text-ink-400 cursor-not-allowed'
              }`}
            >
              {borrowing ? 'Borrowing…' : 'Borrow'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
