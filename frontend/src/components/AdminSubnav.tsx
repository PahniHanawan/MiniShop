import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, ClipboardList, Package } from 'lucide-react';

export function AdminSubnav() {
  const { pathname } = useLocation();
  const isProducts = pathname.startsWith('/admin/products');
  const isOrders = pathname.startsWith('/admin/orders');

  return (
    <div className="admin-subnav">
      <div className="admin-tabs" role="tablist" aria-label="Navigasi Admin">
        <Link
          to="/admin/products"
          className={`admin-tab ${isProducts ? 'active' : ''}`}
        >
          <Package size={16} />
          <span>Produk</span>
        </Link>
        <Link
          to="/admin/orders"
          className={`admin-tab ${isOrders ? 'active' : ''}`}
        >
          <ClipboardList size={16} />
          <span>Order</span>
        </Link>
      </div>

      <Link to="/" className="btn btn-secondary btn-sm">
        <ArrowLeft size={14} />
        <span>Lihat Katalog Toko</span>
      </Link>
    </div>
  );
}
