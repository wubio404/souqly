import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { userTypeLabel } from '../../components/Layout.jsx';
import { PageHead } from '../../components/Page.jsx';

const typeOptions = [['', 'All user types'], ...Object.entries(userTypeLabel)];

export default function Users() {
  const [q, setQ] = useState('');
  const [userType, setUserType] = useState('');
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  const load = () => api.get(`/admin/users?${new URLSearchParams({ q, user_type: userType })}`).then(setUsers).catch((e) => setError(e.message));
  useEffect(() => { load(); }, [userType]);

  const setStatus = async (u, status) => {
    let body = { account_status: status };
    if (status === 'suspended') {
      const days = Number(prompt(`Suspend ${u.name} for how many days?`, '7'));
      if (!days || days < 1) return;
      body.suspended_until = new Date(Date.now() + days * 864e5).toISOString();
    }
    setError('');
    try {
      await api.patch(`/admin/users/${u.user_id}/status`, body);
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <section>
      <PageHead title="Users" sub="Search accounts, suspend or ban them." />
      <form className="toolbar" onSubmit={(e) => { e.preventDefault(); load(); }}>
        <input placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={userType} onChange={(e) => setUserType(e.target.value)}>
          {typeOptions.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
        </select>
        <button>Search</button>
      </form>
      {error && <p className="error">{error}</p>}
      <table>
        <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Type</th><th>Status</th><th /></tr></thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.user_id}>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>{u.phone_number}</td>
              <td>{userTypeLabel[u.user_type]}</td>
              <td>
                <span className={`badge ${u.account_status}`}>{u.account_status}</span>
                {u.account_status === 'suspended' && <small> until {new Date(u.suspended_until).toLocaleDateString()}</small>}
              </td>
              <td className="actions">
                {u.account_status === 'active' ? (
                  <>
                    <button className="link" onClick={() => setStatus(u, 'suspended')}>Suspend</button>
                    <button className="link danger" onClick={() => setStatus(u, 'banned')}>Ban</button>
                  </>
                ) : (
                  <button className="link" onClick={() => setStatus(u, 'active')}>Reactivate</button>
                )}
              </td>
            </tr>
          ))}
          {!users.length && <tr><td colSpan={6} className="muted">No users found.</td></tr>}
        </tbody>
      </table>
    </section>
  );
}
