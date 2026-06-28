import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BookOpen, Clock, CheckCircle, AlertTriangle } from 'lucide-react';
import { format, parseISO, differenceInDays } from 'date-fns';
import api from '../lib/api';
import { Borrow } from '../types';
import toast from 'react-hot-toast';

const statusConfig = {
  borrowed: { icon: Clock, color: 'bg-blue-100 text-blue-700', label: 'Borrowed' },
  returned: { icon: CheckCircle, color: 'bg-green-100 text-green-700', label: 'Returned' },
  overdue: { icon: AlertTriangle, color: 'bg-red-100 text-red-700', label: 'Overdue' },
};

export default function MyBorrowsPage() {
  const qc = useQueryClient();

  const { data: borrows = [], isLoading } = useQuery<Borrow[]>({
    queryKey: ['my-borrows'],
    queryFn: async () => (await api.get('/my-borrows')).data,
  });

  const returnMutation = useMutation({
    mutationFn: async (borrowId: number) => (await api.patch(`/borrows/${borrowId}/return`)).data,
    onSuccess: () => {
      toast.success('Book returned successfully!');
      qc.invalidateQueries({ queryKey: ['my-borrows'] });
      qc.invalidateQueries({ queryKey: ['books'] });
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to return'),
  });

  const active = borrows.filter(b => b.status !== 'returned');
  const history = borrows.filter(b => b.status === 'returned');

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="font-display text-3xl font-semibold text-ink-900 mb-2">My Borrows</h1>
      <p className="text-ink-500 text-sm mb-8">{active.length} active · {history.length} returned</p>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="card h-24 animate-pulse bg-parchment" />
        ))}</div>
      ) : borrows.length === 0 ? (
        <div className="card p-12 text-center">
          <BookOpen className="w-12 h-12 text-ink-300 mx-auto mb-3" />
          <p className="text-ink-500">No borrows yet. Visit the catalog to borrow a book.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {active.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-ink-500 uppercase tracking-wider mb-3">Active</h2>
              <div className="space-y-3">
                {active.map(b => <BorrowRow key={b.id} borrow={b} onReturn={() => returnMutation.mutate(b.id)} returning={returnMutation.isPending} />)}
              </div>
            </section>
          )}
          {history.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-ink-500 uppercase tracking-wider mb-3">History</h2>
              <div className="space-y-3">
                {history.map(b => <BorrowRow key={b.id} borrow={b} />)}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

function BorrowRow({ borrow, onReturn, returning }: { borrow: Borrow; onReturn?: () => void; returning?: boolean }) {
  const cfg = statusConfig[borrow.status];
  const Icon = cfg.icon;
  const daysLeft = borrow.status === 'borrowed' ? differenceInDays(parseISO(borrow.due_date), new Date()) : null;

  return (
    <div className="card p-4 flex items-center gap-4">
      <div className="w-10 h-10 bg-parchment rounded-lg flex items-center justify-center shrink-0">
        <BookOpen className="w-5 h-5 text-ink-500" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-ink-900 truncate">{borrow.book_title}</p>
        <p className="text-sm text-ink-500">{borrow.author}</p>
        <div className="flex items-center gap-3 mt-1 text-xs text-ink-400">
          <span>Borrowed {format(parseISO(borrow.borrowed_at), 'MMM d, yyyy')}</span>
          {borrow.status !== 'returned' && (
            <span className={daysLeft !== null && daysLeft < 0 ? 'text-red-500 font-medium' : ''}>
              Due {format(parseISO(borrow.due_date), 'MMM d, yyyy')}
              {daysLeft !== null && daysLeft >= 0 && ` (${daysLeft}d left)`}
              {daysLeft !== null && daysLeft < 0 && ` (${Math.abs(daysLeft)}d overdue)`}
            </span>
          )}
          {borrow.returned_at && <span>Returned {format(parseISO(borrow.returned_at), 'MMM d, yyyy')}</span>}
        </div>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <span className={`badge ${cfg.color} flex items-center gap-1`}>
          <Icon className="w-3 h-3" />{cfg.label}
        </span>
        {borrow.status !== 'returned' && onReturn && (
          <button onClick={onReturn} disabled={returning} className="btn-secondary py-1 px-3 text-xs">
            {returning ? '…' : 'Return'}
          </button>
        )}
      </div>
    </div>
  );
}
