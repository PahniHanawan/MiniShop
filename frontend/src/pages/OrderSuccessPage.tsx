import { Link, Navigate, useLocation } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { AppHeader } from '../components/AppHeader';
import { formatDateTime, formatIDR } from '../lib/format';
import type { Order } from '../types';

export function OrderSuccessPage() {
  const location = useLocation();
  const state = location.state as { order?: Order } | null;
  const order = state?.order;

  if (!order) {
    return <Navigate to="/" replace />;
  }

  return (
    <>
      <AppHeader />

      <main id="main-content" className="container page-main">
        <div className="surface-card" style={{ maxWidth: 640, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: '9999px',
                backgroundColor: 'var(--success-bg)',
                color: 'var(--success-fg)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <CheckCircle2 size={24} />
            </div>
            <div>
              <h1 className="type-display">Order Berhasil</h1>
              <div className="type-mono" style={{ color: 'var(--text-secondary)', marginTop: 4 }}>
                {order.order_number} · {formatDateTime(order.created_at)}
              </div>
            </div>
          </div>

          <div style={{ background: 'var(--bg-canvas)', border: '1px solid var(--border-subtle)', borderRadius: 8, padding: 14 }}>
            <div className="type-caption" style={{ marginBottom: 4 }}>
              Informasi Penerima
            </div>
            <div style={{ fontWeight: 600 }}>
              {order.recipient_name} · {order.phone}
            </div>
            <div style={{ color: 'var(--text-secondary)', marginTop: 2 }}>{order.shipping_address}</div>
          </div>

          <div>
            <h2 className="type-h3" style={{ marginBottom: 10 }}>
              Ringkasan Item
            </h2>
            <div style={{ border: '1px solid var(--border-subtle)', borderRadius: 8, overflow: 'hidden' }}>
              {(order.items ?? []).map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '10px 14px',
                    borderBottom: '1px solid var(--border-subtle)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{item.product_name_snapshot}</div>
                    <div className="type-caption tabular-nums">
                      {item.quantity} x {formatIDR(item.unit_price_snapshot)}
                    </div>
                  </div>
                  <div style={{ fontWeight: 600 }} className="tabular-nums">
                    {formatIDR(item.subtotal)}
                  </div>
                </div>
              ))}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '12px 14px',
                  backgroundColor: 'var(--bg-subdued)',
                  fontWeight: 700,
                }}
              >
                <span>Total Order</span>
                <span className="tabular-nums">{formatIDR(order.total_amount)}</span>
              </div>
            </div>
          </div>

          <Link to="/" className="btn btn-primary btn-lg btn-full">
            Kembali Belanja
          </Link>
        </div>
      </main>
    </>
  );
}
