import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api from '../lib/api';
import toast from 'react-hot-toast';

export default function AddBookPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '', author: '', isbn: '', genre: '', publisher: '',
    published_year: '', total_copies: '1', cover_url: '', description: '',
  });

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/books', { ...form, published_year: form.published_year ? parseInt(form.published_year) : undefined, total_copies: parseInt(form.total_copies) });
      toast.success('Book added to the catalog');
      navigate('/books');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to add book');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-ink-500 hover:text-ink-800 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>
      <h1 className="font-display text-3xl font-semibold text-ink-900 mb-6">Add New Book</h1>

      <div className="card p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-ink-700 mb-1">Title *</label>
              <input className="input" required value={form.title} onChange={set('title')} placeholder="Book title" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-ink-700 mb-1">Author *</label>
              <input className="input" required value={form.author} onChange={set('author')} placeholder="Author name" />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1">ISBN</label>
              <input className="input" value={form.isbn} onChange={set('isbn')} placeholder="978-0-000000-00-0" />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1">Genre</label>
              <input className="input" value={form.genre} onChange={set('genre')} placeholder="Fiction, Science, etc." />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1">Publisher</label>
              <input className="input" value={form.publisher} onChange={set('publisher')} placeholder="Publisher name" />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1">Published Year</label>
              <input type="number" className="input" value={form.published_year} onChange={set('published_year')} placeholder="2024" min="1800" max={new Date().getFullYear()} />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1">Total Copies *</label>
              <input type="number" className="input" required min="1" value={form.total_copies} onChange={set('total_copies')} />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-ink-700 mb-1">Cover Image URL</label>
              <input className="input" value={form.cover_url} onChange={set('cover_url')} placeholder="https://…" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-ink-700 mb-1">Description</label>
              <textarea className="input h-24 resize-none" value={form.description} onChange={set('description')} placeholder="Brief description of the book" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Adding…' : 'Add Book'}
            </button>
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
