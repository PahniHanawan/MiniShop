import { useCallback, useEffect, useState } from 'react';
import { PackageSearch, RefreshCw, WifiOff } from 'lucide-react';
import { AppHeader } from '../components/AppHeader';
import { ProductCard } from '../components/ProductCard';
import { apiRequest } from '../lib/api';
import type { Category, Product } from '../types';

export function CatalogPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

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

  useEffect(() => {
    apiRequest<{ data: Category[] }>('/categories')
      .then((res) => setCategories(res.data))
      .catch(() => {
        // Categories fallback gracefully if offline
      });
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (selectedCategoryId !== null) params.set('category_id', String(selectedCategoryId));
      const qs = params.toString();
      const res = await apiRequest<{ data: Product[] }>(`/products${qs ? `?${qs}` : ''}`);
      setProducts(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat katalog produk.');
    } finally {
      setLoading(false);
    }
  }, [search, selectedCategoryId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchProducts();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [fetchProducts]);

  const handleResetFilters = () => {
    setSearch('');
    setSelectedCategoryId(null);
  };

  return (
    <>
      <AppHeader showSearch searchQuery={search} onSearchChange={setSearch} />

      <main id="main-content" className="container page-main">
        {isOffline && (
          <div className="alert alert-warning" role="status" style={{ marginBottom: 20 }}>
            <WifiOff size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>Koneksi internet terputus. Keranjang Anda di perangkat tetap tersimpan di halaman Cart.</span>
          </div>
        )}

        <div style={{ marginBottom: 20 }}>
          <h1 className="type-display">Katalog Produk</h1>
          <p style={{ margin: '6px 0 0', color: 'var(--text-secondary)' }}>
            Pilihan perlengkapan harian terkurasi dengan harga transparan dan stok real-time.
          </p>
        </div>

        <div className="filter-bar">
          <div className="pill-scroll" role="group" aria-label="Filter kategori produk">
            <button
              type="button"
              className={`category-pill ${selectedCategoryId === null ? 'active' : ''}`}
              aria-pressed={selectedCategoryId === null}
              onClick={() => setSelectedCategoryId(null)}
            >
              Semua
            </button>
            {categories.map((cat) => {
              const active = selectedCategoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  className={`category-pill ${active ? 'active' : ''}`}
                  aria-pressed={active}
                  onClick={() => setSelectedCategoryId(active ? null : cat.id)}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>

          <span className="type-caption tabular-nums" aria-live="polite">
            {loading ? 'Memuat...' : `${products.length} produk`}
          </span>
        </div>

        {error && (
          <div className="alert alert-error" role="alert" style={{ marginBottom: 20, justifyContent: 'space-between' }}>
            <span>{error}</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => void fetchProducts()}>
              <RefreshCw size={14} />
              Muat Ulang
            </button>
          </div>
        )}

        {loading ? (
          <div className="product-grid" aria-busy="true" aria-label="Memuat produk">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="product-card" style={{ padding: 16, gap: 12 }}>
                <div className="skeleton" style={{ aspectRatio: '4 / 3', width: '100%' }} />
                <div className="skeleton" style={{ height: 14, width: '40%' }} />
                <div className="skeleton" style={{ height: 20, width: '85%' }} />
                <div className="skeleton" style={{ height: 36, width: '100%' }} />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <PackageSearch size={36} color="var(--text-secondary)" />
            <h2 className="type-h2">Produk tidak ditemukan</h2>
            <p style={{ margin: 0, color: 'var(--text-secondary)', maxWidth: 380 }}>
              Tidak ada produk yang cocok dengan filter atau kata kunci pencarian saat ini.
            </p>
            {(search || selectedCategoryId !== null) && (
              <button type="button" className="btn btn-secondary btn-md" onClick={handleResetFilters}>
                Reset Filter
              </button>
            )}
          </div>
        ) : (
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
