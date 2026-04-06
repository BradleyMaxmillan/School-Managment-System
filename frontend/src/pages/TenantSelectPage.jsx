import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../state/AppContext';

function TenantSelectPage() {
  const navigate = useNavigate();
  const { tenant, setTenant, logout } = useAppContext();
  const [value, setValue] = useState(tenant || '');
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const normalized = value.trim();
    if (!normalized) {
      setError('Tenant name is required.');
      return;
    }

    setTenant(normalized);
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <section className="grid min-h-screen place-items-center bg-gradient-to-br from-slate-950 via-teal-950 to-slate-900 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-white/20 bg-white p-6 shadow-2xl">
        <p className="mb-2 text-xs font-bold uppercase tracking-widest text-emerald-700">Step 1</p>
        <h1 className="text-2xl font-bold text-slate-900">Select Tenant</h1>
        <p className="mt-2 text-sm text-slate-600">Choose the school database to use for all requests.</p>

        <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
          <label className="grid gap-2 text-sm font-medium text-slate-700">
            Tenant Name
            <input
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
              value={value}
              onChange={(event) => {
                setValue(event.target.value);
                setError('');
              }}
              placeholder="e.g. school_alpha"
            />
          </label>

          {error ? (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            Continue
          </button>
        </form>
      </div>
    </section>
  );
}

export default TenantSelectPage;
