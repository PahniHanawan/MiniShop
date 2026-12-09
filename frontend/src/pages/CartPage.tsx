import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowRight, ShoppingCart, Trash2 } from 'lucide-react';
import { AppHeader } from '../components/AppHeader';
import { QuantityStepper } from '../components/QuantityStepper';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { ApiError, apiRequest } from '../lib/api';
import { formatIDR } from '../lib/format';
import { hasFieldErrors, validateCheckoutForm, type FieldErrors } from '../lib/validation';
import type { Order, StockConflict } from '../types';

export function CartPage() {
  const { user } = useAuth();
  const {
    items,
    totalItems,
    totalAmount,
    updateQuantity,
    removeItem,
    clearCart,
    applyServerStockSnapshot,
  } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [recipientName, setRecipientName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [conflicts, setConflicts] = useState<StockConflict[]>([]);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    if (user?.name && !recipientName) {
      setRecipientName(user.name);
    }
  }, [user, recipientName]);

  useEffect(() => {
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const handleQuantityChange = (productId: number, name: string, prevQty: number, nextQty: number) => {
    updateQuantity(productId, nextQty);
    if (nextQty > prevQty) {
      showToast(`Jumlah "${name}" ditambah menjadi ${nextQty}.`, 'info');
    } else if (nextQty < prevQty) {
      showToast(`Jumlah "${name}" dikurangi menjadi ${nextQty}.`, 'info');
    }
  };

  const handleRemoveItem = (productId: number, name: string) => {
    removeItem(productId);
    showToast(`"${name}" dihapus dari keranjang.`, 'info');
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login?redirect=/cart');
      return;
    }

    setConflicts([]);
    setGeneralError(null);
    const validationErrors = validateCheckoutForm(recipientName, phone, shippingAddress);
    setFieldErrors(validationErrors);
    if (hasFieldErrors(validationErrors)) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await apiRequest<{ data: Order }>('/orders', {
        method: 'POST',
        body: JSON.stringify({
          recipient_name: recipientName,
          phone,
          shipping_address: shippingAddress,
          items: items.map((item) => ({
            product_id: item.product_id,
            quantity: item.quantity,
          })),
        }),
      });

      clearCart();
      showToast('Pesanan berhasil dibuat!', 'success');
      navigate('/orders/success', { state: { order: response.data } });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 401) {
          navigate('/login?redirect=/cart');
          return;
        }
        if (err.errors) {
          setFieldErrors(err.errors);
        }
        if (err.conflicts && err.conflicts.length > 0) {
          setConflicts(err.conflicts);
          err.conflicts.forEach((c) => {
            if (c.reason === 'insufficient_stock') {
              applyServerStockSnapshot(c.product_id, c.available_stock);
            }
          });
        }
        setGeneralError(err.message);
      } else {
        setGeneralError('Gagal memproses pesanan. Periksa koneksi internet Anda.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <AppHeader />

      <main id="main-content" className="container page-main">
        <div style={{ marginBottom: 24 }}>
          <h1 className="type-display">Keranjang &amp; Checkout</h1>
          <p style={{ margin: '6px 0 0', color: 'var(--text-secondary)' }}>
            Harga IDR final tanpa pajak atau ongkos kirim tambahan.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="empty-state">
            <ShoppingCart size={36} color="var(--text-secondary)" />
            <h2 className="type-h2">Keranjang Anda masih kosong</h2>
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
              Tambahkan produk dari katalog untuk mulai berbelanja.
            </p>
            <Link to="/" className="btn btn-primary btn-md">
              Jelajahi Produk
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <section aria-label="Daftar item keranjang" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {(generalError || conflicts.length > 0) && (
                <div className="alert alert-error" role="alert" style={{ flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                    <AlertTriangle size={18} />
                    <span>{generalError ?? 'Checkout tidak dapat dilanjutkan'}</span>
                  </div>
                  {conflicts.length > 0 && (
                    <ul style={{ margin: 0, paddingLeft: 20 }}>
                      {conflicts.map((c) => (
                        <li key={c.product_id}>
                          {c.message}{' '}
                          {c.reason === 'unavailable' && (
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              style={{ padding: '0 6px', height: 24, textDecoration: 'underline' }}
                              onClick={() => removeItem(c.product_id)}
                            >
                              Hapus dari keranjang
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {items.map((item) => {
                const hasConflict = conflicts.some((c) => c.product_id === item.product_id);
                return (
                  <article
                    key={item.product_id}
                    className="cart-item-row"
                    style={hasConflict ? { borderColor: 'var(--danger-solid)' } : undefined}
                  >
                    <img
                      src={item.image_url}
                      alt={`Foto ${item.name}`}
                      className="cart-item-thumb"
                    />

                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
                        <div>
                          <Link to={`/products/${item.product_id}`} style={{ fontWeight: 600, fontSize: 15 }}>
                            {item.name}
                          </Link>
                          <div className="type-caption tabular-nums">
                            {formatIDR(item.price)} · Maks stok: {item.stock}
                          </div>
                        </div>

                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          aria-label={`Hapus ${item.name} dari keranjang`}
                          onClick={() => handleRemoveItem(item.product_id, item.name)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                        <QuantityStepper
                          value={item.quantity}
                          max={Math.max(1, item.stock)}
                          disabled={item.stock <= 0 || isSubmitting}
                          productName={item.name}
                          onChange={(qty) => handleQuantityChange(item.product_id, item.name, item.quantity, qty)}
                        />

                        <span style={{ fontWeight: 700, fontSize: 15 }} className="tabular-nums">
                          {formatIDR(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>

            <aside className="surface-card checkout-sticky" aria-label="Ringkasan dan form checkout">
              <h2 className="type-h2" style={{ marginBottom: 16 }}>
                Ringkasan Belanja
              </h2>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, color: 'var(--text-secondary)' }}>
                <span>Total Item</span>
                <span className="tabular-nums">{totalItems} pcs</span>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  paddingTop: 12,
                  marginTop: 12,
                  borderTop: '1px solid var(--border-subtle)',
                  marginBottom: 20,
                }}
              >
                <span style={{ fontWeight: 600 }}>Total Harga</span>
                <span style={{ fontSize: 22, fontWeight: 700 }} className="tabular-nums">
                  {formatIDR(totalAmount)}
                </span>
              </div>

              {!user ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
                    Masuk terlebih dahulu untuk menyelesaikan pesanan. Isi keranjang Anda tetap tersimpan.
                  </p>
                  <Link to="/login?redirect=/cart" className="btn btn-primary btn-lg btn-full">
                    <span>Masuk untuk Checkout</span>
                    <ArrowRight size={16} />
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleCheckout} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div className="field">
                    <label className="field-label" htmlFor="recipient_name">
                      Nama Penerima
                    </label>
                    <input
                      id="recipient_name"
                      type="text"
                      className={`input ${fieldErrors.recipient_name ? 'input-error' : ''}`}
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      required
                      disabled={isSubmitting}
                      aria-invalid={Boolean(fieldErrors.recipient_name)}
                      aria-describedby={fieldErrors.recipient_name ? 'err-recipient' : undefined}
                    />
                    {fieldErrors.recipient_name && (
                      <span id="err-recipient" className="field-error">
                        {fieldErrors.recipient_name[0]}
                      </span>
                    )}
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor="phone">
                      Nomor Telepon / WhatsApp
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      className={`input ${fieldErrors.phone ? 'input-error' : ''}`}
                      placeholder="081234567890"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      disabled={isSubmitting}
                      aria-invalid={Boolean(fieldErrors.phone)}
                      aria-describedby={fieldErrors.phone ? 'err-phone' : undefined}
                    />
                    {fieldErrors.phone && (
                      <span id="err-phone" className="field-error">
                        {fieldErrors.phone[0]}
                      </span>
                    )}
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor="shipping_address">
                      Alamat Pengiriman
                    </label>
                    <textarea
                      id="shipping_address"
                      className={`textarea ${fieldErrors.shipping_address ? 'input-error' : ''}`}
                      placeholder="Jalan, nomor rumah, kecamatan, kota"
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      required
                      disabled={isSubmitting}
                      aria-invalid={Boolean(fieldErrors.shipping_address)}
                      aria-describedby={fieldErrors.shipping_address ? 'err-address' : undefined}
                    />
                    {fieldErrors.shipping_address && (
                      <span id="err-address" className="field-error">
                        {fieldErrors.shipping_address[0]}
                      </span>
                    )}
                  </div>

                  {isOffline && (
                    <div className="alert alert-warning" role="status">
                      <span>Periksa koneksi internet Anda sebelum checkout.</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="btn btn-primary btn-lg btn-full"
                    disabled={isSubmitting || isOffline}
                  >
                    {isSubmitting ? 'Memproses Pesanan...' : 'Buat Pesanan'}
                  </button>
                </form>
              )}
            </aside>
          </div>
        )}
      </main>
    </>
  );
}
