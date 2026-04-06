import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useAppContext } from '../state/AppContext';

const inputClass =
  'w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200';
const primaryButtonClass =
  'rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-70';
const secondaryButtonClass =
  'rounded-xl bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-200';

function TenantsPage() {
  const { tenant, setTenant } = useAppContext();
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [name, setName] = useState('');

  const loadTenants = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const payload = await api.get('/api/tenant/all', { tenant });
      setTenants(Array.isArray(payload) ? payload : []);
    } catch (requestError) {
      setError(requestError.message || 'Failed to load tenants');
    } finally {
      setLoading(false);
    }
  }, [tenant]);

  useEffect(() => {
    loadTenants();
  }, [loadTenants]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 1800);
    return () => clearTimeout(timer);
  }, [toast]);

  const createTenant = async (event) => {
    event.preventDefault();
    setError('');
    const value = name.trim();
    if (!value) {
      setError('Tenant name is required.');
      return;
    }
    setSaving(true);
    try {
      await api.post('/api/tenant/new', { body: { name: value } });
      setName('');
      setToast('Tenant created');
      await loadTenants();
    } catch (requestError) {
      setError(requestError.message || 'Failed to create tenant');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="grid gap-4">
      <header>
        <h1 className="text-2xl font-bold text-white">Tenants</h1>
      </header>

      <form className="grid gap-3 rounded-2xl border border-white/20 bg-white p-4 shadow-xl" onSubmit={createTenant}>
        <h2 className="text-lg font-semibold text-slate-900">Create Tenant</h2>
        <div className="flex flex-wrap items-center gap-3">
          <input className={`${inputClass} max-w-xl`} value={name} onChange={(event) => setName(event.target.value)} placeholder="School name" />
          <button type="submit" className={primaryButtonClass} disabled={saving}>
            {saving ? 'Creating...' : 'Create'}
          </button>
        </div>
      </form>

      <section className="rounded-2xl border border-white/20 bg-white p-4 shadow-xl">
        <h2 className="text-lg font-semibold text-slate-900">Available Tenants</h2>
        {loading ? <p className="mt-3 text-sm text-slate-500">Loading tenants...</p> : null}
        {!loading && tenants.length === 0 ? <p className="mt-3 text-sm text-slate-500">No tenants found.</p> : null}
        {!loading && tenants.length > 0 ? (
          <div className="mt-3 overflow-x-auto">
            <table className="min-w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="px-3 py-2 font-semibold">ID</th>
                  <th className="px-3 py-2 font-semibold">Name</th>
                  <th className="px-3 py-2 font-semibold">DB File</th>
                  <th className="px-3 py-2 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tenants.map((item) => (
                  <tr key={item.id} className="border-b border-slate-100">
                    <td className="px-3 py-2">{item.id}</td>
                    <td className="px-3 py-2">{item.name}</td>
                    <td className="px-3 py-2">{item.dbFile || '-'}</td>
                    <td className="px-3 py-2">
                      <button type="button" className={secondaryButtonClass} onClick={() => setTenant(item.name)}>
                        Use Tenant
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>

      {toast ? <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{toast}</p> : null}
      {error ? <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}
    </section>
  );
}

export default TenantsPage;
