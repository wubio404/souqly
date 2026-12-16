import { useState } from 'react';
import { AlertIcon } from './Icons.jsx';
import { Modal } from './Page.jsx';
import PriceTag from './PriceTag.jsx';

export default function PaymentModal({ method, amount, summary, onConfirm, onClose }) {
  const [holder, setHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [walletPhone, setWalletPhone] = useState('');
  const [walletPin, setWalletPin] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const isCard = method === 'card';
  const title = isCard ? 'Card payment' : 'Mobile wallet payment';

  const formatCard = (raw) => {
    const digits = raw.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const formatExpiry = (raw) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (isCard) {
      if (!holder.trim()) return setError('Enter the cardholder name.');
      if (cardNumber.replace(/\D/g, '').length < 12) return setError('Enter a valid card number.');
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) return setError('Enter expiry as MM/YY.');
      if (!/^\d{3,4}$/.test(cvv)) return setError('Enter a 3 or 4 digit CVV.');
    } else {
      if (!/^01\d{9}$/.test(walletPhone.replace(/\D/g, ''))) {
        return setError('Enter an 11-digit mobile wallet number (starting with 01).');
      }
      if (!/^\d{4,6}$/.test(walletPin)) return setError('Enter a 4 to 6 digit wallet PIN.');
    }

    setBusy(true);
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError(err.message || 'Payment failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={title} onClose={busy ? () => {} : onClose}>
      <form onSubmit={submit} style={{ display: 'grid', gap: '0.9rem' }}>
        <div className="cost-box">
          <span className="muted caption">{summary || 'Total due'}</span>
          <PriceTag value={amount} size="md" />
        </div>

        {isCard ? (
          <>
            <label className="field">
              <span className="field-label">Cardholder name *</span>
              <input
                type="text"
                required
                placeholder="e.g. Omar Hassan"
                value={holder}
                onChange={(e) => setHolder(e.target.value)}
              />
            </label>
            <label className="field">
              <span className="field-label">Card number *</span>
              <input
                type="text"
                inputMode="numeric"
                required
                placeholder="0000 0000 0000 0000"
                value={cardNumber}
                onChange={(e) => setCardNumber(formatCard(e.target.value))}
              />
            </label>
            <div className="row">
              <label className="field">
                <span className="field-label">Expiry (MM/YY) *</span>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  placeholder="12/28"
                  value={expiry}
                  onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                />
              </label>
              <label className="field">
                <span className="field-label">CVV *</span>
                <input
                  type="password"
                  inputMode="numeric"
                  required
                  maxLength={4}
                  placeholder="123"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                />
              </label>
            </div>
          </>
        ) : (
          <>
            <label className="field">
              <span className="field-label">Mobile wallet number *</span>
              <input
                type="tel"
                inputMode="numeric"
                required
                placeholder="01012345678"
                value={walletPhone}
                onChange={(e) => setWalletPhone(e.target.value.replace(/\D/g, '').slice(0, 11))}
              />
            </label>
            <label className="field">
              <span className="field-label">Wallet PIN / OTP *</span>
              <input
                type="password"
                inputMode="numeric"
                required
                maxLength={6}
                placeholder="••••••"
                value={walletPin}
                onChange={(e) => setWalletPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              />
            </label>
          </>
        )}

        <p className="muted caption" style={{ margin: 0 }}>
          Demo checkout — payment details are for demonstration only and are not stored or charged.
        </p>

        {error && (
          <div className="alert-error" role="alert" style={{ marginBottom: 0 }}>
            <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{error}</span>
          </div>
        )}

        <div className="actions" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="secondary" disabled={busy} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" disabled={busy}>
            {busy ? 'Processing…' : 'Confirm payment'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
