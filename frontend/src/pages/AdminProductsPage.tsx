import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { AdminSubnav } from '../components/AdminSubnav';
import { AppHeader } from '../components/AppHeader';
import { ConfirmModal } from '../components/ConfirmModal';
import { StockBadge } from '../components/StockBadge';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../lib/api';
import { formatIDR } from '../lib/format';
import type { Product } from '../types';

export function AdminProductsPage() {
  const { showToast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<{ data: Product[] }>('/admin/products');
      setProducts(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat daftar produk.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await apiRequest(`/admin/products/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      showToast(`"${deleteTarget.name}" dihapus dari katalog (riwayat order tetap aman).`);
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menghapus produk.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <AppHeader />

      <main id="main-content" className="container page-main">
        <AdminSubnav />

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            marginBottom: 20,
          }}
        >
          <div>
            <h1 className="type-display">Kelola Produk</h1>
            <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)' }}>
              Tambah, perbarui, atau hapus (soft delete) produk di katalog MiniShop.
            </p>
          </div>

          <Link to="/admin/products/new" className="btn btn-primary btn-md">
            <Plus size={16} />
            <span>Tambah Produk</span>
          </Link>
        </div>

        {error && (
          <div className="alert alert-error" role="alert" style={{ marginBottom: 16 }}>
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="table-wrap" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 48, width: '100%' }} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <h2 className="type-h2">Belum ada produk di katalog</h2>
            <Link to="/admin/products/new" className="btn btn-primary btn-md">
              <Plus size={16} />
              Tambah Produk Pertama
            </Link>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="table-wrap desktop-only-table">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Produk</th>
                    <th>Kategori</th>
                    <th style={{ textAlign: 'right' }}>Harga</th>
                    <th>Stok</th>
                    <th style={{ textAlign: 'right' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <img
                            src={product.image_url}
                            alt={`Foto ${product.name}`}
                            style={{
                              width: 48,
                              height: 48,
                              objectFit: 'cover',
                              borderRadius: 6,
                              border: '1px solid var(--border-subtle)',
                              flexShrink: 0,
                            }}
                          />
                          <span style={{ fontWeight: 600 }}>{product.name}</span>
                        </div>
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>{product.category?.name ?? '-'}</td>
                      <td style={{ textAlign: 'right', fontWeight: 600 }} className="tabular-nums">
                        {formatIDR(product.price)}
                      </td>
                      <td>
                        <StockBadge stock={product.stock} />
                      </td>
                      <td>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                          <Link
                            to={`/admin/products/${product.id}/edit`}
                            className="btn btn-secondary btn-sm"
                          >
                            <Pencil size={14} />
                            Edit
                          </Link>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            style={{ color: 'var(--danger-fg)' }}
                            onClick={() => setDeleteTarget(product)}
                          >
                            <Trash2 size={14} />
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="mobile-only-cards">
              {products.map((product) => (
                <article key={product.id} className="surface-card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', gap: 12 }}>
                    <img
                      src={product.image_url}
                      alt={`Foto ${product.name}`}
                      style={{
                        width: 64,
                        height: 64,
                        objectFit: 'cover',
                        borderRadius: 6,
                        border: '1px solid var(--border-subtle)',
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <div className="type-caption">{product.category?.name ?? '-'}</div>
                      <div style={{ fontWeight: 600 }}>{product.name}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                        <span style={{ fontWeight: 700 }} className="tabular-nums">
                          {formatIDR(product.price)}
                        </span>
                        <StockBadge stock={product.stock} />
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Link
                      to={`/admin/products/${product.id}/edit`}
                      className="btn btn-secondary btn-sm"
                      style={{ flex: 1 }}
                    >
                      <Pencil size={14} />
                      Edit
                    </Link>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      style={{ flex: 1, color: 'var(--danger-fg)' }}
                      onClick={() => setDeleteTarget(product)}
                    >
                      <Trash2 size={14} />
                      Hapus
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        <ConfirmModal
          isOpen={deleteTarget !== null}
          title="Hapus produk dari katalog?"
          description={
            deleteTarget
              ? `"${deleteTarget.name}" akan disembunyikan dari katalog publik dan tidak dapat dibeli lagi. Seluruh riwayat order lama tetap terjaga.`
              : ''
          }
          confirmLabel="Ya, Hapus Produk"
          isSubmitting={isDeleting}
          onConfirm={() => void handleConfirmDelete()}
          onCancel={() => setDeleteTarget(null)}
        />
      </main>
    </>
  );
}
