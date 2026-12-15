import { useState } from 'react';
import { api } from '../../api.js';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import { Field, Form } from '../../components/Form.jsx';
import { userTypeLabel } from '../../components/Layout.jsx';
import { AlertIcon, SearchIcon, UserIcon } from '../../components/Icons.jsx';
import { Empty, Modal, PageHead } from '../../components/Page.jsx';
import useRefreshOnFocus from '../../hooks/useRefreshOnFocus.js';
import { toast } from '../../toast.js';
import useTitle from '../../useTitle.js';
import { act, day, useLoad } from '../../util.js';

const typeOptions = [['', 'All user types'], ...Object.entries(userTypeLabel)];

export default function Users() {
  useTitle('Users');
  const [q, setQ] = useState('');
  const [userType, setUserType] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [users, load, error, errorStatus] = useLoad(`/admin/users?${new URLSearchParams({ q: searchTerm, user_type: userType })}`);
  useRefreshOnFocus(load);
  const [suspending, setSuspending] = useState(null);
  const [banning, setBanning] = useState(null);

  const suspend = async (v) => {
    const days = Number(v.days);
    if (!days || days < 1) throw new Error('Enter at least 1 day');
    const suspended_until = new Date(Date.now() + days * 864e5).toISOString();
    await api.patch(`/admin/users/${suspending.user_id}/status`, {
      account_status: 'suspended',
      suspended_until,
    });
    toast.success(`${suspending.name} suspended for ${days} ${days === 1 ? 'day' : 'days'}`);
    setSuspending(null);
    load();
  };

  const reactivate = (u) =>
    act(
      () => api.patch(`/admin/users/${u.user_id}/status`, { account_status: 'active' }),
      load,
      `${u.name} reactivated`,
    );

  return (
    <section>
      <PageHead title="Users" />

      <form
        className="toolbar"
        onSubmit={(e) => {
          e.preventDefault();
          setSearchTerm(q);
        }}
      >
        <div className="shop-search-inline">
          <SearchIcon size={16} className="shop-search-ico" />
          <input
            type="search"
            aria-label="Search name or email"
            placeholder="Search name or email"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <select aria-label="Filter by user type" value={userType} onChange={(e) => setUserType(e.target.value)}>
          {typeOptions.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
        </select>
        <button type="submit">Search</button>
      </form>

      {error && (
        <div className={errorStatus === 404 ? 'alert-info' : 'alert-error'} role="alert" style={{ marginBottom: '1rem' }}>
          <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{errorStatus === 404 ? 'This section is waiting for the backend endpoint.' : error}</span>
        </div>
      )}

      {!users && !error && <div className="skeleton" style={{ height: 220 }} />}

      {users?.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Type</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.user_id}>
                  <td><strong>{u.name}</strong></td>
                  <td className="mono caption">{u.email}</td>
                  <td className="mono caption">{u.phone_number || '—'}</td>
                  <td><span className="pill-neutral">{userTypeLabel[u.user_type]}</span></td>
                  <td>
                    <span className={`badge ${u.account_status}`}>{u.account_status}</span>
                    {u.account_status === 'suspended' && u.suspended_until && (
                      <>
                        <br />
                        <small className="mono">until {day(u.suspended_until)}</small>
                      </>
                    )}
                  </td>
                  <td className="actions">
                    <div className="row-actions">
                      {u.account_status === 'active' ? (
                        <>
                          <button type="button" className="secondary small" onClick={() => setSuspending(u)}>
                            Suspend
                          </button>
                          <button type="button" className="danger-outline small" onClick={() => setBanning(u)}>
                            Ban
                          </button>
                        </>
                      ) : (
                        <button type="button" className="secondary small" onClick={() => reactivate(u)}>
                          Reactivate
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {users && !users.length && (
        <Empty icon={<UserIcon size={22} />} title="No users found" />
      )}

      {suspending && (
        <Modal title={`Suspend ${suspending.name}`} onClose={() => setSuspending(null)}>
          <Form submitLabel="Suspend user" onSubmit={suspend}>
            <Field
              label="Suspension length (days)"
              name="days"
              type="number"
              min="1"
              step="1"
              required
              defaultValue="7"
            />
          </Form>
        </Modal>
      )}

      {banning && (
        <ConfirmDialog
          title="Ban user"
          message={`Ban ${banning.name} (${banning.email})? They will no longer be able to log in.`}
          confirmLabel="Ban user"
          onConfirm={() =>
            act(
              () => api.patch(`/admin/users/${banning.user_id}/status`, { account_status: 'banned' }),
              load,
              `${banning.name} banned`,
            )
          }
          onClose={() => setBanning(null)}
        />
      )}
    </section>
  );
}
