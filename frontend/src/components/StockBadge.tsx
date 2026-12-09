interface StockBadgeProps {
  stock: number;
}

export function StockBadge({ stock }: StockBadgeProps) {
  if (stock <= 0) {
    return <span className="stock-badge empty">Habis</span>;
  }

  if (stock <= 5) {
    return <span className="stock-badge low tabular-nums">Sisa {stock}</span>;
  }

  return <span className="stock-badge available tabular-nums">Stok: {stock}</span>;
}
