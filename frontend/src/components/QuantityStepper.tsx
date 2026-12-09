import { Minus, Plus } from 'lucide-react';

interface QuantityStepperProps {
  value: number;
  max: number;
  disabled?: boolean;
  onChange: (nextValue: number) => void;
  productName?: string;
}

export function QuantityStepper({
  value,
  max,
  disabled = false,
  onChange,
  productName = 'produk',
}: QuantityStepperProps) {
  const canDecrement = !disabled && value > 1;
  const canIncrement = !disabled && value < max;

  return (
    <div className="qty-stepper" role="group" aria-label={`Jumlah ${productName}`}>
      <button
        type="button"
        className="qty-btn"
        disabled={!canDecrement}
        aria-label={`Kurangi jumlah ${productName}`}
        onClick={() => onChange(Math.max(1, value - 1))}
      >
        <Minus size={14} />
      </button>
      <span className="qty-val tabular-nums" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className="qty-btn"
        disabled={!canIncrement}
        aria-label={`Tambah jumlah ${productName}`}
        onClick={() => onChange(Math.min(max, value + 1))}
      >
        <Plus size={14} />
      </button>
    </div>
  );
}
