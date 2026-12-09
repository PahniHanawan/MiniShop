import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Search, ShieldCheck, ShoppingCart, Store, User as UserIcon, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

interface AppHeaderProps {
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  showSearch?: boolean;
}

export function AppHeader({
  searchQuery = '',
  onSearchChange,
  showSearch = false,
}: AppHeaderProps) {
  const { user, isAdmin, logout } = useAuth();
  const { totalItems } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    showToast('Anda telah keluar dari akun.', 'info');
    if (location.pathname.startsWith('/admin')) {
      navigate('/');
    }
  };

  return (
    <header className="app-header">
      <a href="#main-content" className="skip-link">
        Lewati ke konten utama
      </a>

      <div className="container header-inner">
        <Link to="/" className="brand">
          <span className="brand-mark" aria-hidden="true">
            <Store size={18} />
          </span>
          <span>MiniShop</span>
        </Link>

        {showSearch && onSearchChange && (
          <div className="header-search">
            <Search size={16} className="search-icon" aria-hidden="true" />
            <input
              type="search"
              className="search-input"
              placeholder="Cari produk berdasarkan nama..."
              aria-label="Cari produk berdasarkan nama"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear"
                aria-label="Hapus kata pencarian"
                onClick={() => onSearchChange('')}
              >
                <X size={15} />
              </button>
            )}
          </div>
        )}

        <nav className="header-actions" aria-label="Navigasi utama">
          {isAdmin && (
            <Link to="/admin/products" className="btn btn-secondary btn-sm">
              <ShieldCheck size={15} />
              <span>Admin</span>
            </Link>
          )}

          <Link to="/cart" className="cart-link" aria-label={`Keranjang belanja, ${totalItems} item`}>
            <ShoppingCart size={17} />
            <span>Cart</span>
            <span className="cart-badge tabular-nums" aria-live="polite">
              {totalItems}
            </span>
          </Link>

          {user ? (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span
                className="type-caption"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 600 }}
              >
                <UserIcon size={14} />
                {user.name.split(' ')[0]}
              </span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={handleLogout}
                aria-label="Logout"
              >
                <LogOut size={15} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-secondary btn-sm">
              Masuk
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
