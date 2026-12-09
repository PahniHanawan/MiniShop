import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AdminSubnav } from '../components/AdminSubnav';
import { AppHeader } from '../components/AppHeader';
import { apiRequest } from '../lib/api';
import { formatDateTime, formatIDR } from '../lib/format';
import type { Order } from '../types';

export function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    apiRequest<{ data: Order }>(`/admin/orders/${id}`)
      .then((res) => setOrder(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Gagal memuat detail order.'))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <>
      <AppHeader />

      <main id="main-content" className="container page-main">
        <AdminSubnav />

        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/admin/orders">Daftar Order</Link>
          <span aria-hidden="true">/</span>
          <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
            {order?.order_number ?? `#${id}`}
          </span>
        </nav>

        {loading ? (
          <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="skeleton" style={{ height: 32, width: '50%' }} />
            <div className="skeleton" style={{ height: 100 }} />
          </div>
        ) : error || !order ? (
          <div className="alert alert-error" role="alert">
            <span>{error ?? 'Order tidak ditemukan.'}</span>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="surface-card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <div>
                <div className="type-mono" style={{ color: 'var(--text-secondary)' }}>
                  {order.order_number}
                </div>
                <h1 className="type-display" style={{ marginTop: 4 }}>
                  Detail Transaksi
                </h1>
                <div className="type-caption" style={{ marginTop: 4 }}>
                  Dibuat pada {formatDateTime(order.created_at)}
                </div>
              </div>
              <span className="stock-badge available" style={{ fontSize: 13, padding: '6px 12px' }}>
                Status: {order.status}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
              <div className="surface-card">
                <h2 className="type-h3" style={{ marginBottom: 8 }}>
                  Akun Pembeli
                </h2>
                <div style={{ fontWeight: 600 }}>{order.user?.name ?? '-'}</div>
                <div style={{ color: 'var(--text-secondary)' }}>{order.user?.email ?? '-'}</div>
              </div>

              <div className="surface-card">
                <h2 className="type-h3" style={{ marginBottom: 8 }}>
                  Data Penerima
                </h2>
                <div style={{ fontWeight: 600 }}>{order.recipient_name}</div>
                <div style={{ color: 'var(--text-secondary)' }}>{order.phone}</div>
                <div style={{ color: 'var(--text-secondary)', marginTop: 4 }}>{order.shipping_address}</div>
              </div>
            </div>

            <div className="table-wrap desktop-only-table">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Nama Produk (Snapshot)</th>
                    <th style={{ textAlign: 'right' }}>Harga Satuan</th>
                    <th style={{ textAlign: 'right' }}>Qty</th>
                    <th style={{ textAlign: 'right' }}>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {(order.items ?? []).map((item) => (
                    <tr key={item.id}>
                      <td style={{ fontWeight: 600 }}>{item.product_name_snapshot}</td>
                      <td style={{ textAlign: 'right' }} className="tabular-nums">
                        {formatIDR(item.unit_price_snapshot)}
                      </td>
                      <td style={{ textAlign: 'right' }} className="tabular-nums">
                        {item.quantity}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 600 }} className="tabular-nums">
                        {formatIDR(item.subtotal)}
                      </td>
                    </tr>
                  ))}
                  <tr style={{ backgroundColor: 'var(--bg-subdued)' }}>
                    <td colSpan={3} style={{ fontWeight: 700, textAlign: 'right' }}>
                      Total Transaksi (IDR)
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 700, fontSize: 16 }} className="tabular-nums">
                      {formatIDR(order.total_amount)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mobile-only-cards">
              {(order.items ?? []).map((item) => (
                <article key={item.id} className="surface-card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ fontWeight: 600 }}>{item.product_name_snapshot}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="type-caption tabular-nums">
                      {item.quantity} x {formatIDR(item.unit_price_snapshot)}
                    </span>
                    <span style={{ fontWeight: 700 }} className="tabular-nums">
                      {formatIDR(item.subtotal)}
                    </span>
                  </div>
                </article>
              ))}
              <div className="surface-card" style={{ padding: 14, backgroundColor: 'var(--bg-subdued)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700 }}>Total Transaksi (IDR)</span>
                <span style={{ fontWeight: 700, fontSize: 16 }} className="tabular-nums">
                  {formatIDR(order.total_amount)}
                </span>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
