import { Link, useNavigate, useLocation } from 'react-router-dom';
import { BookOpen, LayoutDashboard, BookMarked, LogOut, User, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  const navLinks = [
    { to: '/books', label: 'Books', icon: BookOpen },
    ...(user ? [{ to: '/my-borrows', label: 'My Borrows', icon: BookMarked }] : []),
    ...(isAdmin ? [{ to: '/admin', label: 'Dashboard', icon: LayoutDashboard }] : []),
  ];

  const isActive = (to: string) => location.pathname === to;

  return (
    <nav className="sticky top-0 z-40 bg-white border-b border-ink-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-ink-800 rounded-lg flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-paper" />
            </div>
            <span className="font-display text-xl font-semibold text-ink-900">Bibliotheca</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive(to) ? 'bg-parchment text-ink-900' : 'text-ink-600 hover:text-ink-900 hover:bg-ink-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            ))}
          </div>

          {/* User section */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <div className="flex items-center gap-2 text-sm text-ink-600">
                  <div className="w-7 h-7 rounded-full bg-ink-200 flex items-center justify-center">
                    <User className="w-3.5 h-3.5 text-ink-700" />
                  </div>
                  <span className="font-medium text-ink-800">{user.name}</span>
                  {isAdmin && <span className="badge bg-ink-100 text-ink-700">Admin</span>}
                </div>
                <button onClick={handleLogout} className="btn-secondary flex items-center gap-1.5 py-1.5">
                  <LogOut className="w-3.5 h-3.5" /> Logout
                </button>
              </>
            ) : (
              <div className="flex gap-2">
                <Link to="/login" className="btn-secondary py-1.5">Sign In</Link>
                <Link to="/register" className="btn-primary py-1.5">Register</Link>
              </div>
            )}
          </div>

          {/* Mobile toggle */}
          <button className="md:hidden p-2 rounded-lg hover:bg-ink-50" onClick={() => setOpen(!open)}>
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="md:hidden py-3 border-t border-ink-100 space-y-1">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to} onClick={() => setOpen(false)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium ${isActive(to) ? 'bg-parchment text-ink-900' : 'text-ink-600'}`}>
                <Icon className="w-4 h-4" />{label}
              </Link>
            ))}
            {user ? (
              <button onClick={handleLogout} className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 w-full">
                <LogOut className="w-4 h-4" /> Logout
              </button>
            ) : (
              <div className="flex gap-2 pt-2">
                <Link to="/login" onClick={() => setOpen(false)} className="btn-secondary flex-1 text-center py-1.5">Sign In</Link>
                <Link to="/register" onClick={() => setOpen(false)} className="btn-primary flex-1 text-center py-1.5">Register</Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
