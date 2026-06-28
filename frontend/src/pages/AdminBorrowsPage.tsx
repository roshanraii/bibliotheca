import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { format, parseISO } from 'date-fns';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { Borrow } from '../types';

export default function AdminBorrowsPage() {
  const [statusFilter, setStatusFilter] = useState('');

  const { data: borrows = [], isLoading } = useQuery<Borrow[]>({
    queryKey: ['admin-borrows', statusFilter],
    queryFn: async () => {
      const params = statusFilter ? `?status=${statusFilter}` : '';
      return (await api.get(`/admin/borrows${params}`)).data;
    },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/admin" className="flex items-center gap-1.5 text-sm text-ink-500 hover:text-ink-800 mb-6">
        <ArrowLeft className="w-4 h-4" /> Dashboard
      </Link>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl font-semibold text-ink-900">All Borrows</h1>
        <select className="input w-40" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          <option value="borrowed">Borrowed</option>
          <option value="returned">Returned</option>
          <option value="overdue">Overdue</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-parchment border-b border-ink-100">
            <tr>
              {['Book', 'Member', 'Borrowed', 'Due Date', 'Returned', 'Status'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-ink-600 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-50">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i}><td colSpan={6} className="px-4 py-3"><div className="h-4 bg-parchment rounded animate-pulse" /></td></tr>
              ))
            ) : borrows.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-10 text-ink-400">No records found</td></tr>
            ) : (
              borrows.map(b => (
                <tr key={b.id} className="hover:bg-ink-50/50 transition-colors">
                  <td className="px-4 py-3 font-medium text-ink-900 max-w-xs truncate">{b.book_title}</td>
                  <td className="px-4 py-3">
                    <p className="text-ink-900">{b.user_name}</p>
                    <p className="text-xs text-ink-400">{b.user_email}</p>
                  </td>
                  <td className="px-4 py-3 text-ink-500">{format(parseISO(b.borrowed_at), 'MMM d, yyyy')}</td>
                  <td className="px-4 py-3 text-ink-500">{format(parseISO(b.due_date), 'MMM d, yyyy')}</td>
                  <td className="px-4 py-3 text-ink-500">{b.returned_at ? format(parseISO(b.returned_at), 'MMM d, yyyy') : '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${
                      b.status === 'returned' ? 'bg-green-100 text-green-700' :
                      b.status === 'overdue' ? 'bg-red-100 text-red-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>{b.status}</span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
