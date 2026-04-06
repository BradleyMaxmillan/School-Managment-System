import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useAppContext } from '../state/AppContext';

const ROLES = ['student', 'teacher', 'admin', 'super'];

const activeRoleClass = 'border-emerald-500 bg-emerald-100 text-emerald-900';
const idleRoleClass = 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100';

function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const destination = location.state?.from || '/dashboard';
  const { tenant, setUser } = useAppContext();

  const [role, setRole] = useState('admin');
  const [admno, setAdmno] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [awaitingSuperCode, setAwaitingSuperCode] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const canSubmit = useMemo(() => {
    if (!tenant) return false;
    if (role === 'student') return Boolean(admno.trim());
    if (role === 'super') return Boolean(email.trim()) && (!awaitingSuperCode || Boolean(code.trim()));
    return Boolean(email.trim()) && Boolean(password.trim());
  }, [admno, awaitingSuperCode, code, email, password, role, tenant]);

  const resetFormState = () => {
    setError('');
    setMessage('');
  };

  const handleRoleChange = (nextRole) => {
    setRole(nextRole);
    setAwaitingSuperCode(false);
    setCode('');
    resetFormState();
  };

  const completeLogin = (payload, effectiveRole = role) => {
    const userPayload = {
      id: payload?.user?.id,
      email: payload?.user?.email,
      name: payload?.user?.full_name || payload?.user?.name || payload?.user?.email || effectiveRole,
      role: payload?.role || effectiveRole,
    };

    setUser(userPayload);
    navigate(destination, { replace: true });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canSubmit) return;

    setLoading(true);
    resetFormState();

    try {
      if (role === 'student') {
        const response = await api.post('/api/auth/login', {
          tenant,
          body: { role, admno: admno.trim() },
        });
        completeLogin(response, role);
        return;
      }

      if (role === 'super') {
        if (!awaitingSuperCode) {
          const response = await api.post('/api/auth/login', {
            body: { role, email: email.trim() },
          });
          setAwaitingSuperCode(true);
          setMessage(response?.message || 'Code sent. Check your email and submit the code.');
          return;
        }

        const verification = await api.post('/api/auth/super/verify-code', {
          body: { email: email.trim(), code: code.trim() },
        });
        completeLogin(verification, 'super');
        return;
      }

      const response = await api.post('/api/auth/login', {
        tenant,
        body: { role, email: email.trim(), password },
      });
      completeLogin(response, role);
    } catch (requestError) {
      setError(requestError.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="grid min-h-screen place-items-center bg-gradient-to-br from-slate-950 via-teal-950 to-slate-900 p-4">
      <div className="w-full max-w-xl rounded-2xl border border-white/20 bg-white p-6 shadow-2xl">
        <p className="mb-2 text-xs font-bold uppercase tracking-widest text-emerald-700">Step 2</p>
        <h1 className="text-2xl font-bold text-slate-900">Sign In</h1>
        <p className="mt-2 text-sm text-slate-600">Tenant in use: {tenant || 'Not selected'}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          {ROLES.map((item) => (
            <button
              key={item}
              type="button"
              className={`rounded-full border px-3 py-1 text-sm font-medium transition ${item === role ? activeRoleClass : idleRoleClass}`}
              onClick={() => handleRoleChange(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-5 grid gap-4">
          {role === 'student' ? (
            <label className="grid gap-2 text-sm font-medium text-slate-700">
              Admission Number
              <input
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                value={admno}
                onChange={(event) => setAdmno(event.target.value)}
                placeholder="e.g. 3001"
              />
            </label>
          ) : (
            <label className="grid gap-2 text-sm font-medium text-slate-700">
              Email
              <input
                type="email"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@school.com"
              />
            </label>
          )}

          {role === 'teacher' || role === 'admin' ? (
            <label className="grid gap-2 text-sm font-medium text-slate-700">
              Password
              <input
                type="password"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="********"
              />
            </label>
          ) : null}

          {role === 'super' && awaitingSuperCode ? (
            <label className="grid gap-2 text-sm font-medium text-slate-700">
              Verification Code
              <input
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                placeholder="6-digit code"
              />
            </label>
          ) : null}

          {message ? (
            <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
              {message}
            </p>
          ) : null}
          {error ? (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-70"
            disabled={!canSubmit || loading}
          >
            {loading ? 'Please wait...' : role === 'super' && awaitingSuperCode ? 'Verify and Login' : 'Login'}
          </button>
        </form>
      </div>
    </section>
  );
}

export default LoginPage;
