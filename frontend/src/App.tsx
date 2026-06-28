import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './hooks/useAuth';
import Navbar from './components/layout/Navbar';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import BooksPage from './pages/BooksPage';
import BookDetailPage from './pages/BookDetailPage';
import MyBorrowsPage from './pages/MyBorrowsPage';
import AdminPage from './pages/AdminPage';
import AdminBorrowsPage from './pages/AdminBorrowsPage';
import AddBookPage from './pages/AddBookPage';
import { ProtectedRoute, AdminRoute } from './components/ui/ProtectedRoute';

const qc = new QueryClient({ defaultOptions: { queries: { retry: 1 } } });

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      <main>{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <AuthProvider>
        <BrowserRouter>
          <Toaster position="top-right" toastOptions={{ className: 'text-sm font-medium', duration: 3000 }} />
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/" element={<Navigate to="/books" replace />} />
            <Route path="/books" element={<Layout><BooksPage /></Layout>} />
            <Route path="/books/:id" element={<Layout><BookDetailPage /></Layout>} />
            <Route path="/my-borrows" element={<ProtectedRoute><Layout><MyBorrowsPage /></Layout></ProtectedRoute>} />
            <Route path="/admin" element={<AdminRoute><Layout><AdminPage /></Layout></AdminRoute>} />
            <Route path="/admin/borrows" element={<AdminRoute><Layout><AdminBorrowsPage /></Layout></AdminRoute>} />
            <Route path="/admin/books/new" element={<AdminRoute><Layout><AddBookPage /></Layout></AdminRoute>} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
