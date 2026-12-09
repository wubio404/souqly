export function PageHead({ title, sub, children }) {
  return (
    <div className="page-head">
      <div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {children}
    </div>
  );
}

export function Modal({ title, onClose, children }) {
  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <button className="link close" onClick={onClose}>✕</button>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}

export function Empty({ children }) {
  return <div className="empty">{children}</div>;
}

export function Thumb({ name }) {
  const hue = [...name].reduce((h, c) => h + c.charCodeAt(0), 0) % 360;
  return (
    <div className="thumb" style={{ background: `hsl(${hue} 70% 93%)`, color: `hsl(${hue} 45% 38%)` }}>
      {name[0].toUpperCase()}
    </div>
  );
}

export function AuthPage({ children }) {
  return (
    <div className="auth-page">
      <div className="auth-side">
        <div className="logo">SOUQ<span>LY</span></div>
        <div>
          <h2>Make it, rent it, sell it.</h2>
          <ul>
            <li>Workshops rent out idle machines by the hour</li>
            <li>Brands book machines and get offers for their jobs</li>
            <li>Buyers shop local brands in one cart</li>
          </ul>
        </div>
        <small>Cairo University · Team 16</small>
      </div>
      <div className="auth-main">{children}</div>
    </div>
  );
}
