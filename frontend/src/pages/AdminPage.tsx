import { useQuery } from '@tanstack/react-query';
import { BookOpen, Users, BookMarked, AlertTriangle } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import api from '../lib/api';
import { DashboardStats } from '../types';
import { Link } from 'react-router-dom';

export default function AdminPage() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ['admin-stats'],
    queryFn: async () => (await api.get('/admin/stats')).data,
    refetchInterval: 30000,
  });

  const cards = [
    { label: 'Total Books', value: stats?.totalBooks, icon: BookOpen, color: 'bg-blue-50 text-blue-600' },
    { label: 'Members', value: stats?.totalUsers, icon: Users, color: 'bg-green-50 text-green-600' },
    { label: 'Active Borrows', value: stats?.activeBorrows, icon: BookMarked, color: 'bg-amber-50 text-amber-600' },
    { label: 'Overdue', value: stats?.overdue, icon: AlertTriangle, color: 'bg-red-50 text-red-600' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink-900">Admin Dashboard</h1>
          <p className="text-ink-500 text-sm mt-1">Library overview</p>
        </div>
        <div className="flex gap-3">
          <Link to="/admin/books/new" className="btn-primary">+ Add Book</Link>
          <Link to="/admin/borrows" className="btn-secondary">All Borrows</Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-5">
            <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center mb-3`}>
              <Icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-ink-900">{isLoading ? '—' : (value ?? 0)}</p>
            <p className="text-sm text-ink-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Recent Borrows */}
      <div className="card">
        <div className="p-5 border-b border-ink-100 flex items-center justify-between">
          <h2 className="font-semibold text-ink-900">Recent Borrows</h2>
          <Link to="/admin/borrows" className="text-sm text-ink-500 hover:text-ink-800">View all →</Link>
        </div>
        <div className="divide-y divide-ink-50">
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="p-4 h-14 animate-pulse bg-parchment m-3 rounded-lg" />
            ))
          ) : stats?.recentBorrows.length === 0 ? (
            <p className="p-6 text-center text-ink-400 text-sm">No borrows yet</p>
          ) : (
            stats?.recentBorrows.map(b => (
              <div key={b.id} className="flex items-center gap-4 p-4">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-ink-900 truncate">{b.book_title}</p>
                  <p className="text-xs text-ink-500">{b.user_name}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs text-ink-500">{format(parseISO(b.borrowed_at), 'MMM d, yyyy')}</p>
                  <span className={`badge text-xs ${
                    b.status === 'returned' ? 'bg-green-100 text-green-700' :
                    b.status === 'overdue' ? 'bg-red-100 text-red-700' :
                    'bg-blue-100 text-blue-700'
                  }`}>{b.status}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
