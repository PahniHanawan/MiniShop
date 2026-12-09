import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ShoppingBag } from 'lucide-react';
import { AppHeader } from '../components/AppHeader';
import { QuantityStepper } from '../components/QuantityStepper';
import { StockBadge } from '../components/StockBadge';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { ApiError, apiRequest } from '../lib/api';
import { formatIDR } from '../lib/format';
import type { Product } from '../types';

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { addItem } = useCart();
  const { showToast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    setNotFound(false);

    apiRequest<{ data: Product }>(`/products/${id}`)
      .then((res) => {
        setProduct(res.data);
        setQuantity(1);
      })
      .catch((err) => {
        if (err instanceof ApiError && err.status === 404) {
          setNotFound(true);
        } else {
          setError(err instanceof Error ? err.message : 'Gagal memuat detail produk.');
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;
    const res = addItem(product, quantity);
    if (!res.ok) {
      showToast(res.reason ?? 'Gagal menambahkan ke keranjang.', 'error');
      return;
    }
    if (res.reason) {
      showToast(res.reason, 'info');
      return;
    }
    showToast(`${quantity}x "${product.name}" ditambahkan ke keranjang.`, 'success');
  };

  return (
    <>
      <AppHeader />

      <main id="main-content" className="container page-main">
        {loading ? (
          <div className="detail-grid">
            <div className="skeleton" style={{ aspectRatio: '4 / 3', width: '100%' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="skeleton" style={{ height: 18, width: '30%' }} />
              <div className="skeleton" style={{ height: 34, width: '80%' }} />
              <div className="skeleton" style={{ height: 28, width: '40%' }} />
              <div className="skeleton" style={{ height: 88, width: '100%' }} />
            </div>
          </div>
        ) : notFound ? (
          <div className="empty-state">
            <h1 className="type-h2">Produk tidak lagi tersedia</h1>
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
              Produk yang Anda cari mungkin sudah dihapus dari katalog.
            </p>
            <Link to="/" className="btn btn-primary btn-md">
              <ArrowLeft size={16} />
              Kembali ke Katalog
            </Link>
          </div>
        ) : error || !product ? (
          <div className="alert alert-error" role="alert">
            <span>{error ?? 'Terjadi kesalahan saat memuat produk.'}</span>
          </div>
        ) : (
          <>
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <Link to="/">Katalog</Link>
              <span aria-hidden="true">/</span>
              <span>{product.category?.name ?? 'Umum'}</span>
              <span aria-hidden="true">/</span>
              <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{product.name}</span>
            </nav>

            <div className="detail-grid">
              <div className="detail-image-box">
                <img src={product.image_url} alt={`Foto ${product.name}`} />
              </div>

              <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <span className="type-caption">{product.category?.name ?? 'Umum'}</span>
                <h1 className="type-display">{product.name}</h1>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 24, fontWeight: 700 }} className="tabular-nums">
                    {formatIDR(product.price)}
                  </span>
                  <StockBadge stock={product.stock} />
                </div>

                <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.65 }}>
                  {product.short_description}
                </p>

                <hr style={{ border: 'none', borderTop: '1px solid var(--border-subtle)', margin: '4px 0' }} />

                {product.stock > 0 ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
                    <QuantityStepper
                      value={quantity}
                      max={product.stock}
                      onChange={setQuantity}
                      productName={product.name}
                    />
                    <button
                      type="button"
                      className="btn btn-primary btn-lg"
                      style={{ flex: 1, minWidth: 200 }}
                      onClick={handleAddToCart}
                    >
                      <ShoppingBag size={18} />
                      Tambah ke Keranjang
                    </button>
                  </div>
                ) : (
                  <button type="button" className="btn btn-primary btn-lg btn-full" disabled>
                    Stok Habis
                  </button>
                )}

                <Link to="/cart" className="btn btn-secondary btn-md btn-full">
                  Lihat Keranjang
                </Link>
              </div>
            </div>
          </>
        )}
      </main>
    </>
  );
}
