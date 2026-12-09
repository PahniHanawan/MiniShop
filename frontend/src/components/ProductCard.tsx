import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatIDR } from '../lib/format';
import type { Product } from '../types';
import { StockBadge } from './StockBadge';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const { showToast } = useToast();
  const isOutOfStock = product.stock <= 0;

  const handleQuickAdd = () => {
    const result = addItem(product, 1);
    if (!result.ok) {
      showToast(result.reason ?? 'Gagal menambahkan ke keranjang.', 'error');
      return;
    }
    if (result.reason) {
      showToast(result.reason, 'info');
      return;
    }
    showToast(`"${product.name}" ditambahkan ke keranjang.`, 'success');
  };

  return (
    <article className={`product-card ${isOutOfStock ? 'out-of-stock' : ''}`}>
      <Link to={`/products/${product.id}`} className="product-thumb-wrap">
        <img
          src={product.image_url}
          alt={`Foto ${product.name}`}
          className="product-thumb"
          loading="lazy"
        />
      </Link>

      <div className="product-card-body">
        <span className="type-caption">{product.category?.name ?? 'Umum'}</span>

        <Link to={`/products/${product.id}`} className="product-title-link">
          {product.name}
        </Link>

        <p className="product-desc">{product.short_description}</p>

        <div className="product-meta-row">
          <span className="price-text tabular-nums">{formatIDR(product.price)}</span>
          <StockBadge stock={product.stock} />
        </div>

        <button
          type="button"
          className="btn btn-primary btn-md btn-full"
          disabled={isOutOfStock}
          onClick={handleQuickAdd}
          style={{ marginTop: 8 }}
        >
          <ShoppingBag size={16} />
          {isOutOfStock ? 'Stok Habis' : 'Tambah ke Keranjang'}
        </button>
      </div>
    </article>
  );
}
