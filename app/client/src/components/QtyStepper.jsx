import { MinusIcon, PlusIcon } from './Icons.jsx';

export default function QtyStepper({ value, onChange, min = 1, max = 999, disabled = false }) {
  const dec = () => onChange(Math.max(min, value - 1));
  const inc = () => onChange(Math.min(max, value + 1));

  return (
    <div className="qty-stepper" role="group" aria-label="Quantity">
      <button
        type="button"
        className="qty-btn"
        onClick={dec}
        disabled={disabled || value <= min}
        aria-label="Decrease quantity"
      >
        <MinusIcon size={14} />
      </button>
      <span className="qty-val mono" aria-live="polite">{value}</span>
      <button
        type="button"
        className="qty-btn"
        onClick={inc}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
      >
        <PlusIcon size={14} />
      </button>
    </div>
  );
}
