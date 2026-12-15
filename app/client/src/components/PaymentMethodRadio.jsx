import { methods } from '../util.js';

export default function PaymentMethodRadio({ value, onChange, name = 'payment_method' }) {
  return (
    <div className="pay-methods" role="radiogroup" aria-label="Payment method">
      {methods.map(([val, label]) => {
        const selected = value === val;
        return (
          <label key={val} className={`pay-radio-card ${selected ? 'selected' : ''}`}>
            <input
              type="radio"
              name={name}
              value={val}
              checked={selected}
              onChange={() => onChange(val)}
            />
            <span className="pay-radio-dot" aria-hidden="true" />
            <span className="pay-radio-label">{label}</span>
          </label>
        );
      })}
    </div>
  );
}
