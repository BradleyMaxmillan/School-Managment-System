import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import { useAppContext } from '../state/AppContext';

const inputClass =
  'w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200';
const primaryButtonClass =
  'rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700';
const secondaryButtonClass =
  'rounded-xl bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-200';
const dangerButtonClass =
  'rounded-xl bg-rose-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-rose-700';

function initialForm() {
  return {
    full_name: '',
    email: '',
    password: '',
    staff_category_id: '1',
    privilege_id: '1',
    role: 'admin',
    subject_ids: '',
  };
}

function StaffPage() {
  const { tenant } = useAppContext();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm());

  const loadStaff = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const payload = await api.get('/api/staff/all', { tenant });
      setStaff(Array.isArray(payload) ? payload : []);
    } catch (requestError) {
      setError(requestError.message || 'Failed to load staff');
    } finally {
      setLoading(false);
    }
  }, [tenant]);

  useEffect(() => {
    loadStaff();
  }, [loadStaff]);

  const visibleStaff = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return staff;
    return staff.filter((item) => `${item.full_name} ${item.email}`.toLowerCase().includes(query));
  }, [search, staff]);

  const clearForm = () => {
    setEditingId(null);
    setForm(initialForm());
  };

  const submitForm = async (event) => {
    event.preventDefault();
    setError('');
    const payload = {
      full_name: form.full_name.trim(),
      email: form.email.trim(),
      staff_category_id: Number.parseInt(form.staff_category_id, 10),
      privilege_id: Number.parseInt(form.privilege_id, 10),
      role: form.role,
      subject_ids: form.subject_ids,
    };

    if (!editingId || form.password.trim()) {
      payload.password = form.password;
    }

    try {
      if (editingId) {
        await api.put(`/api/staff/edit/${editingId}`, { tenant, body: payload });
      } else {
        await api.post('/api/staff/new', { tenant, body: payload });
      }
      clearForm();
      await loadStaff();
    } catch (requestError) {
      setError(requestError.message || 'Failed to save staff');
    }
  };

  const startEdit = (item) => {
    setEditingId(item.staff_id);
    setForm({
      full_name: item.full_name || '',
      email: item.email || '',
      password: '',
      staff_category_id: String(item.staff_category_id || 1),
      privilege_id: String(item.privilege_id || 1),
      role: item.teacher ? 'teacher' : 'admin',
      subject_ids: item.teacher?.subject_ids || '',
    });
  };

  const removeStaff = async (id) => {
    const confirmed = window.confirm(`Delete staff #${id}?`);
    if (!confirmed) return;
    setError('');
    try {
      await api.delete(`/api/staff/delete/${id}`, { tenant });
      await loadStaff();
    } catch (requestError) {
      setError(requestError.message || 'Failed to delete staff');
    }
  };

  return (
    <section className="grid gap-4">
      <header>
        <h1 className="text-2xl font-bold text-white">Staff</h1>
      </header>

      <form className="grid gap-3 rounded-2xl border border-white/20 bg-white p-4 shadow-xl" onSubmit={submitForm}>
        <h2 className="text-lg font-semibold text-slate-900">{editingId ? `Edit Staff #${editingId}` : 'Create Staff'}</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <input className={inputClass} value={form.full_name} onChange={(event) => setForm((prev) => ({ ...prev, full_name: event.target.value }))} placeholder="Full name" />
          <input className={inputClass} type="email" value={form.email} onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))} placeholder="Email" />
          <input
            className={inputClass}
            type="password"
            value={form.password}
            onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
            placeholder={editingId ? 'New password (optional)' : 'Password'}
          />
          <select className={inputClass} value={form.role} onChange={(event) => setForm((prev) => ({ ...prev, role: event.target.value }))}>
            <option value="admin">Admin</option>
            <option value="teacher">Teacher</option>
          </select>
          <input className={inputClass} value={form.staff_category_id} onChange={(event) => setForm((prev) => ({ ...prev, staff_category_id: event.target.value }))} placeholder="Staff category ID" />
          <input className={inputClass} value={form.privilege_id} onChange={(event) => setForm((prev) => ({ ...prev, privilege_id: event.target.value }))} placeholder="Privilege ID" />
          {form.role === 'teacher' ? (
            <input className={inputClass} value={form.subject_ids} onChange={(event) => setForm((prev) => ({ ...prev, subject_ids: event.target.value }))} placeholder="Subject IDs (comma separated)" />
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="submit" className={primaryButtonClass}>
            {editingId ? 'Update Staff' : 'Create Staff'}
          </button>
          {editingId ? (
            <button type="button" className={secondaryButtonClass} onClick={clearForm}>
              Cancel
            </button>
          ) : null}
        </div>
      </form>

      <section className="rounded-2xl border border-white/20 bg-white p-4 shadow-xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <input className={`${inputClass} max-w-xl`} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search staff..." />
        </div>
        {loading ? <p className="text-sm text-slate-500">Loading staff...</p> : null}
        {!loading && visibleStaff.length === 0 ? <p className="text-sm text-slate-500">No staff found.</p> : null}
        {!loading && visibleStaff.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="px-3 py-2 font-semibold">ID</th>
                  <th className="px-3 py-2 font-semibold">Name</th>
                  <th className="px-3 py-2 font-semibold">Email</th>
                  <th className="px-3 py-2 font-semibold">Role</th>
                  <th className="px-3 py-2 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleStaff.map((item) => (
                  <tr key={item.staff_id} className="border-b border-slate-100">
                    <td className="px-3 py-2">{item.staff_id}</td>
                    <td className="px-3 py-2">{item.full_name}</td>
                    <td className="px-3 py-2">{item.email}</td>
                    <td className="px-3 py-2">{item.teacher ? 'teacher' : 'admin'}</td>
                    <td className="px-3 py-2">
                      <div className="flex flex-wrap gap-2">
                        <button type="button" className={secondaryButtonClass} onClick={() => startEdit(item)}>
                          Edit
                        </button>
                        <button type="button" className={dangerButtonClass} onClick={() => removeStaff(item.staff_id)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>

      {error ? <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}
    </section>
  );
}

export default StaffPage;
