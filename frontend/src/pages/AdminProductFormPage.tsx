import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AdminSubnav } from '../components/AdminSubnav';
import { AppHeader } from '../components/AppHeader';
import { ImageUploader } from '../components/ImageUploader';
import { useToast } from '../context/ToastContext';
import { ApiError, apiRequest } from '../lib/api';
import { hasFieldErrors, validateProductForm, type FieldErrors } from '../lib/validation';
import type { Category, Product } from '../types';

export function AdminProductFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [existingImageUrl, setExistingImageUrl] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [generalError, setGeneralError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const catRes = await apiRequest<{ data: Category[] }>('/categories');
        setCategories(catRes.data);

        if (isEdit && id) {
          const prodRes = await apiRequest<{ data: Product }>(`/admin/products/${id}`);
          const p = prodRes.data;
          setName(p.name);
          setCategoryId(String(p.category_id));
          setPrice(String(p.price));
          setStock(String(p.stock));
          setShortDescription(p.short_description);
          setExistingImageUrl(p.image_url);
        } else if (catRes.data.length > 0) {
          setCategoryId(String(catRes.data[0].id));
        }
      } catch (err) {
        setGeneralError(err instanceof Error ? err.message : 'Gagal memuat data form.');
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [isEdit, id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError(null);

    const validationErrors = validateProductForm({
      name,
      categoryId,
      price,
      stock,
      shortDescription,
      isEdit,
      hasImageFile: Boolean(imageFile),
    });
    setFieldErrors(validationErrors);
    if (hasFieldErrors(validationErrors)) {
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('category_id', categoryId);
      formData.append('price', price);
      formData.append('stock', stock);
      formData.append('short_description', shortDescription);
      if (imageFile) {
        formData.append('image', imageFile);
      }
      if (isEdit) {
        formData.append('_method', 'PUT');
      }

      const endpoint = isEdit ? `/admin/products/${id}` : '/admin/products';
      await apiRequest(endpoint, {
        method: 'POST',
        body: formData,
      });

      showToast(isEdit ? 'Produk berhasil diperbarui.' : 'Produk baru berhasil ditambahkan.');
      navigate('/admin/products');
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.errors) setFieldErrors(err.errors);
        setGeneralError(err.message);
      } else {
        setGeneralError('Gagal menyimpan produk. Periksa koneksi Anda.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <AppHeader />

      <main id="main-content" className="container page-main">
        <AdminSubnav />

        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/admin/products">Kelola Produk</Link>
          <span aria-hidden="true">/</span>
          <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
            {isEdit ? 'Edit Produk' : 'Tambah Produk'}
          </span>
        </nav>

        <div className="surface-card" style={{ maxWidth: 680, margin: '0 auto' }}>
          <h1 className="type-display" style={{ marginBottom: 20 }}>
            {isEdit ? 'Edit Produk' : 'Tambah Produk Baru'}
          </h1>

          {generalError && (
            <div className="alert alert-error" role="alert" style={{ marginBottom: 16 }}>
              <span>{generalError}</span>
            </div>
          )}

          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="skeleton" style={{ height: 42 }} />
              <div className="skeleton" style={{ height: 42 }} />
              <div className="skeleton" style={{ height: 140 }} />
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="field">
                <label className="field-label" htmlFor="prod-name">
                  Nama Produk
                </label>
                <input
                  id="prod-name"
                  type="text"
                  className={`input ${fieldErrors.name ? 'input-error' : ''}`}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  aria-invalid={Boolean(fieldErrors.name)}
                />
                {fieldErrors.name && <span className="field-error">{fieldErrors.name[0]}</span>}
              </div>

              <div className="field">
                <label className="field-label" htmlFor="prod-cat">
                  Kategori
                </label>
                <select
                  id="prod-cat"
                  className={`select ${fieldErrors.category_id ? 'input-error' : ''}`}
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  required
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                {fieldErrors.category_id && (
                  <span className="field-error">{fieldErrors.category_id[0]}</span>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
                <div className="field">
                  <label className="field-label" htmlFor="prod-price">
                    Harga (IDR)
                  </label>
                  <div className="input-prefix-wrap">
                    <span className="input-prefix">Rp</span>
                    <input
                      id="prod-price"
                      type="number"
                      min={0}
                      step={1}
                      className="input tabular-nums"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      required
                    />
                  </div>
                  {fieldErrors.price && <span className="field-error">{fieldErrors.price[0]}</span>}
                </div>

                <div className="field">
                  <label className="field-label" htmlFor="prod-stock">
                    Stok
                  </label>
                  <input
                    id="prod-stock"
                    type="number"
                    min={0}
                    step={1}
                    className={`input tabular-nums ${fieldErrors.stock ? 'input-error' : ''}`}
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    required
                  />
                  {fieldErrors.stock && <span className="field-error">{fieldErrors.stock[0]}</span>}
                </div>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="prod-desc">
                  Deskripsi Singkat
                </label>
                <textarea
                  id="prod-desc"
                  className={`textarea ${fieldErrors.short_description ? 'input-error' : ''}`}
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  required
                />
                {fieldErrors.short_description && (
                  <span className="field-error">{fieldErrors.short_description[0]}</span>
                )}
              </div>

              <ImageUploader
                existingUrl={existingImageUrl}
                selectedFile={imageFile}
                error={fieldErrors.image?.[0]}
                onSelect={setImageFile}
              />

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: 10,
                  paddingTop: 12,
                  borderTop: '1px solid var(--border-subtle)',
                }}
              >
                <Link to="/admin/products" className="btn btn-secondary btn-md">
                  Batal
                </Link>
                <button type="submit" className="btn btn-primary btn-md" disabled={isSubmitting}>
                  {isSubmitting ? 'Menyimpan...' : 'Simpan Produk'}
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    </>
  );
}
