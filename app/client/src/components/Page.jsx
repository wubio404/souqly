import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router';
import BackdropArtwork from './BackdropArtwork.jsx';
import { BrandMark, CloseIcon, SearchIcon } from './Icons.jsx';
import Placeholder from './Placeholder.jsx';
import ThemeToggle from './ThemeToggle.jsx';

export function PageHead({ title, sub, children }) {
  return (
    <div className="page-head">
      <div>
        <h1 tabIndex={-1}>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {children}
    </div>
  );
}

const FOCUSABLE = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Modal({ title, onClose, className = '', children }) {
  const boxRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const prev = document.activeElement;
    const box = boxRef.current;
    if (box) {
      const first = box.querySelector(FOCUSABLE);
      (first || box).focus();
    }

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (e.key === 'Tab' && box) {
        const list = [...box.querySelectorAll(FOCUSABLE)];
        if (!list.length) return;
        const first = list[0];
        const last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (prev && typeof prev.focus === 'function') prev.focus();
    };
  }, []);

  return createPortal(
    <div className="modal" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div
        className={`modal-box ${className}`.trim()}
        ref={boxRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <h2>{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close dialog">
            <CloseIcon size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

export function Empty({ icon, title, action, children }) {
  return (
    <div className="empty">
      <div className="empty-icon">{icon || <SearchIcon size={22} />}</div>
      {title && <h3>{title}</h3>}
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

export function Thumb({ name, kind = 'brand' }) {
  return <Placeholder name={name} kind={kind} ratio="4/3" />;
}

export function AuthPage({ wide = false, children }) {
  return (
    <div className="auth-shell">
      <BackdropArtwork />
      <header className="auth-top shell-layer">
        <Link to="/" className="wordmark">
          <BrandMark size={26} />
          <span>SOUQLY</span>
        </Link>
        <ThemeToggle />
      </header>
      <main className="auth-center shell-layer">
        <div className={`auth-card-shell ${wide ? 'wide' : ''}`}>{children}</div>
      </main>
    </div>
  );
}
