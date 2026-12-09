import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { AdminSubnav } from '../components/AdminSubnav';
import { AppHeader } from '../components/AppHeader';
import { apiRequest } from '../lib/api';
import { formatDateTime, formatIDR } from '../lib/format';
import type { Order } from '../types';

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = () => {
    setLoading(true);
    setError(null);
    apiRequest<{ data: Order[] }>('/admin/orders')
      .then((res) => setOrders(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Gagal memuat daftar order.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  return (
    <>
      <AppHeader />

      <main id="main-content" className="container page-main">
        <AdminSubnav />

        <div style={{ marginBottom: 20 }}>
          <h1 className="type-display">Daftar Order</h1>
          <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)' }}>
            Pantau seluruh pesanan yang masuk beserta detail snapshot item.
          </p>
        </div>

        {error && (
          <div className="alert alert-error" role="alert" style={{ marginBottom: 16, justifyContent: 'space-between' }}>
            <span>{error}</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={loadOrders}>
              Coba Lagi
            </button>
          </div>
        )}

        {loading ? (
          <div className="table-wrap" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 48, width: '100%' }} />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <h2 className="type-h2">Belum ada pesanan masuk</h2>
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
              Pesanan dari pembeli akan muncul di sini setelah checkout selesai.
            </p>
          </div>
        ) : (
          <>
            <div className="table-wrap desktop-only-table">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>No. Order</th>
                    <th>Tanggal</th>
                    <th>Pembeli / Penerima</th>
                    <th>Item</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Total</th>
                    <th style={{ textAlign: 'right' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <span className="type-mono">{order.order_number}</span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>{formatDateTime(order.created_at)}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{order.recipient_name}</div>
                        <div className="type-caption">{order.user?.email ?? '-'}</div>
                      </td>
                      <td className="tabular-nums">{order.items_count ?? '-'} jenis</td>
                      <td>
                        <span className="stock-badge available">{order.status}</span>
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }} className="tabular-nums">
                        {formatIDR(order.total_amount)}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <Link to={`/admin/orders/${order.id}`} className="btn btn-secondary btn-sm">
                          <Eye size={14} />
                          Detail
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mobile-only-cards">
              {orders.map((order) => (
                <article key={order.id} className="surface-card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="type-mono">{order.order_number}</span>
                    <span className="stock-badge available">{order.status}</span>
                  </div>
                  <div style={{ fontWeight: 600 }}>{order.recipient_name}</div>
                  <div className="type-caption">{formatDateTime(order.created_at)}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 6 }}>
                    <span style={{ fontWeight: 700 }} className="tabular-nums">
                      {formatIDR(order.total_amount)}
                    </span>
                    <Link to={`/admin/orders/${order.id}`} className="btn btn-secondary btn-sm">
                      <Eye size={14} />
                      Detail
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </main>
    </>
  );
}
