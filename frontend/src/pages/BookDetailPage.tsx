import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, BookOpen, Users, Calendar, Tag, Trash2 } from 'lucide-react';
import api from '../lib/api';
import { Book } from '../types';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';

export default function BookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: book, isLoading } = useQuery<Book>({
    queryKey: ['book', id],
    queryFn: async () => (await api.get(`/books/${id}`)).data,
  });

  const borrowMutation = useMutation({
    mutationFn: async () => (await api.post(`/books/${id}/borrow`)).data,
    onSuccess: () => { toast.success('Borrowed! Due in 14 days.'); qc.invalidateQueries({ queryKey: ['book', id] }); qc.invalidateQueries({ queryKey: ['books'] }); },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to borrow'),
  });

  const deleteMutation = useMutation({
    mutationFn: async () => (await api.delete(`/books/${id}`)).data,
    onSuccess: () => { toast.success('Book deleted'); navigate('/books'); qc.invalidateQueries({ queryKey: ['books'] }); },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to delete'),
  });

  if (isLoading) return <div className="max-w-4xl mx-auto p-8"><div className="animate-pulse bg-parchment rounded-xl h-96" /></div>;
  if (!book) return <div className="text-center py-20 text-ink-500">Book not found</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-ink-500 hover:text-ink-800 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to catalog
      </button>

      <div className="card overflow-hidden">
        <div className="flex flex-col sm:flex-row gap-0">
          <div className="sm:w-56 h-56 sm:h-auto bg-parchment flex items-center justify-center shrink-0">
            {book.cover_url ? (
              <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
            ) : (
              <BookOpen className="w-16 h-16 text-ink-300" />
            )}
          </div>

          <div className="p-8 flex-1">
            <div className="flex items-start justify-between gap-4">
              <div>
                {book.genre && <span className="badge bg-parchment text-ink-600 mb-2">{book.genre}</span>}
                <h1 className="font-display text-2xl font-semibold text-ink-900 leading-tight">{book.title}</h1>
                <p className="text-ink-500 mt-1">by {book.author}</p>
              </div>
              {isAdmin && (
                <button onClick={() => { if (confirm('Delete this book?')) deleteMutation.mutate(); }}
                  className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors shrink-0">
                  <Trash2 className="w-5 h-5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 mt-6 text-sm">
              {book.isbn && (
                <div className="flex items-center gap-2 text-ink-600"><Tag className="w-4 h-4 text-ink-400" /> ISBN: {book.isbn}</div>
              )}
              {book.published_year && (
                <div className="flex items-center gap-2 text-ink-600"><Calendar className="w-4 h-4 text-ink-400" /> {book.published_year}</div>
              )}
              {book.publisher && (
                <div className="flex items-center gap-2 text-ink-600 col-span-2"><BookOpen className="w-4 h-4 text-ink-400" /> {book.publisher}</div>
              )}
              <div className="flex items-center gap-2 text-ink-600">
                <Users className="w-4 h-4 text-ink-400" />
                {book.available_copies}/{book.total_copies} copies available
              </div>
            </div>

            {book.description && (
              <p className="mt-4 text-sm text-ink-600 leading-relaxed border-t border-ink-100 pt-4">{book.description}</p>
            )}

            <div className="mt-6 flex gap-3">
              {user ? (
                <button
                  onClick={() => borrowMutation.mutate()}
                  disabled={book.available_copies === 0 || borrowMutation.isPending}
                  className={book.available_copies > 0 ? 'btn-primary' : 'btn-secondary opacity-50 cursor-not-allowed'}
                >
                  {borrowMutation.isPending ? 'Borrowing…' : book.available_copies > 0 ? 'Borrow This Book' : 'Not Available'}
                </button>
              ) : (
                <button onClick={() => navigate('/login')} className="btn-primary">Sign In to Borrow</button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
