import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, SlidersHorizontal, Plus } from 'lucide-react';
import api from '../lib/api';
import { BooksResponse, Book } from '../types';
import BookCard from '../components/ui/BookCard';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

export default function BooksPage() {
  const { user, isAdmin } = useAuth();
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('');
  const [page, setPage] = useState(1);
  const [borrowingId, setBorrowingId] = useState<number | null>(null);

  const { data, isLoading } = useQuery<BooksResponse>({
    queryKey: ['books', search, genre, page],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: '12' });
      if (search) params.set('search', search);
      if (genre) params.set('genre', genre);
      return (await api.get(`/books?${params}`)).data;
    },
    staleTime: 30000,
  });

  const { data: genres } = useQuery<string[]>({
    queryKey: ['genres'],
    queryFn: async () => (await api.get('/books/genres')).data,
  });

  const borrowMutation = useMutation({
    mutationFn: async (bookId: number) => (await api.post(`/books/${bookId}/borrow`)).data,
    onMutate: (id) => setBorrowingId(id),
    onSuccess: () => {
      toast.success('Book borrowed! Due in 14 days.');
      qc.invalidateQueries({ queryKey: ['books'] });
      qc.invalidateQueries({ queryKey: ['my-borrows'] });
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to borrow'),
    onSettled: () => setBorrowingId(null),
  });

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); setPage(1); };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink-900">Library Catalog</h1>
          <p className="text-ink-500 mt-1 text-sm">
            {data?.total ?? '…'} books in the collection
          </p>
        </div>
        {isAdmin && (
          <Link to="/admin/books/new" className="btn-primary flex items-center gap-1.5">
            <Plus className="w-4 h-4" /> Add Book
          </Link>
        )}
      </div>

      {/* Filters */}
      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
          <input
            type="text" placeholder="Search by title, author, or ISBN…"
            className="input pl-9" value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-ink-400 shrink-0" />
          <select className="input w-40" value={genre} onChange={e => { setGenre(e.target.value); setPage(1); }}>
            <option value="">All genres</option>
            {genres?.map(g => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
      </form>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="card h-72 animate-pulse bg-parchment" />
          ))}
        </div>
      ) : data?.books.length === 0 ? (
        <div className="text-center py-16 text-ink-400">
          <p className="text-lg">No books found</p>
          <p className="text-sm mt-1">Try a different search or filter</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {data?.books.map(book => (
            <BookCard
              key={book.id}
              book={book}
              isLoggedIn={!!user}
              onBorrow={(id) => borrowMutation.mutate(id)}
              borrowing={borrowingId === book.id}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="btn-secondary px-3 py-1.5 disabled:opacity-40">←</button>
          {Array.from({ length: data.totalPages }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => setPage(p)}
              className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${p === page ? 'bg-ink-800 text-paper' : 'btn-secondary'}`}>
              {p}
            </button>
          ))}
          <button disabled={page === data.totalPages} onClick={() => setPage(p => p + 1)} className="btn-secondary px-3 py-1.5 disabled:opacity-40">→</button>
        </div>
      )}
    </div>
  );
}
