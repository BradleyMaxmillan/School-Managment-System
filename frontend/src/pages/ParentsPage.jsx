import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import { useAppContext } from '../state/AppContext';

const PAGE_SIZE = 8;

const inputClass =
  'w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200';
const primaryButtonClass =
  'rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-70';
const secondaryButtonClass =
  'rounded-xl bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-70';
const dangerButtonClass =
  'rounded-xl bg-rose-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-rose-700';

function initialForm() {
  return {
    full_name: '',
    contact: '',
    email: '',
  };
}

function ParentsPage() {
  const { tenant } = useAppContext();
  const [parents, setParents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm());

  const loadParents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const payload = await api.get('/api/parent/all', { tenant });
      setParents(Array.isArray(payload) ? payload : []);
    } catch (requestError) {
      setError(requestError.message || 'Failed to load parents');
    } finally {
      setLoading(false);
    }
  }, [tenant]);

  useEffect(() => {
    loadParents();
  }, [loadParents]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 1800);
    return () => clearTimeout(timer);
  }, [toast]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(initialForm());
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item.parent_id);
    setForm({
      full_name: item.full_name || '',
      contact: item.contact || '',
      email: item.email || '',
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setEditingId(null);
    setForm(initialForm());
    setIsModalOpen(false);
  };

  const saveParent = async (event) => {
    event.preventDefault();
    setError('');
    const payload = {
      full_name: form.full_name.trim(),
      contact: form.contact.trim(),
      email: form.email.trim(),
    };
    if (!payload.full_name || !payload.contact || !payload.email) {
      setError('Name, contact and email are required.');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/api/parent/edit/${editingId}`, { tenant, body: payload });
        setToast('Parent updated');
      } else {
        await api.post('/api/parent/new', { tenant, body: payload });
        setToast('Parent created');
      }
      closeModal();
      await loadParents();
    } catch (requestError) {
      setError(requestError.message || 'Failed to save parent');
    } finally {
      setSaving(false);
    }
  };

  const deleteParent = async (id) => {
    const confirmed = window.confirm(`Delete parent #${id}?`);
    if (!confirmed) return;
    setError('');
    try {
      await api.delete(`/api/parent/delete/${id}`, { tenant });
      await loadParents();
      setToast('Parent deleted');
    } catch (requestError) {
      setError(requestError.message || 'Failed to delete parent');
    }
  };

  const filteredParents = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return parents;
    return parents.filter((item) => `${item.full_name} ${item.contact} ${item.email}`.toLowerCase().includes(query));
  }, [parents, search]);

  const totalPages = Math.max(1, Math.ceil(filteredParents.length / PAGE_SIZE));
  const visibleParents = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredParents.slice(start, start + PAGE_SIZE);
  }, [filteredParents, page]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  return (
    <section className="grid gap-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-white">Parents</h1>
        <button type="button" className={primaryButtonClass} onClick={openCreateModal}>
          Add Parent
        </button>
      </header>

      <section className="rounded-2xl border border-white/20 bg-white p-4 shadow-xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <input
            className={`${inputClass} max-w-xl`}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search parents..."
          />
          <p className="text-sm text-slate-500">{filteredParents.length} result(s)</p>
        </div>
        {loading ? <p className="text-sm text-slate-500">Loading parents...</p> : null}
        {!loading && filteredParents.length === 0 ? <p className="text-sm text-slate-500">No parents found.</p> : null}
        {!loading && filteredParents.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="px-3 py-2 font-semibold">ID</th>
                  <th className="px-3 py-2 font-semibold">Name</th>
                  <th className="px-3 py-2 font-semibold">Contact</th>
                  <th className="px-3 py-2 font-semibold">Email</th>
                  <th className="px-3 py-2 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleParents.map((item) => (
                  <tr key={item.parent_id} className="border-b border-slate-100">
                    <td className="px-3 py-2">{item.parent_id}</td>
                    <td className="px-3 py-2">{item.full_name}</td>
                    <td className="px-3 py-2">{item.contact}</td>
                    <td className="px-3 py-2">{item.email}</td>
                    <td className="px-3 py-2">
                      <div className="flex flex-wrap gap-2">
                        <button type="button" className={secondaryButtonClass} onClick={() => openEditModal(item)}>
                          Edit
                        </button>
                        <button type="button" className={dangerButtonClass} onClick={() => deleteParent(item.parent_id)}>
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
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button type="button" className={secondaryButtonClass} disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>
            Previous
          </button>
          <p className="text-sm text-slate-500">
            Page {page} / {totalPages}
          </p>
          <button type="button" className={secondaryButtonClass} disabled={page >= totalPages} onClick={() => setPage((current) => current + 1)}>
            Next
          </button>
        </div>
      </section>

      {toast ? <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{toast}</p> : null}
      {error ? <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}

      {isModalOpen ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4" role="presentation" onClick={closeModal}>
          <div
            className={`w-full max-w-xl rounded-2xl border bg-white p-4 shadow-2xl ${editingId ? 'border-emerald-400' : 'border-slate-200'}`}
            role="dialog"
            aria-modal="true"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">{editingId ? `Edit Parent #${editingId}` : 'Create Parent'}</h2>
              <button type="button" className={secondaryButtonClass} onClick={closeModal}>
                Close
              </button>
            </div>
            <form className="grid gap-3" onSubmit={saveParent}>
              <label className="grid gap-1 text-sm font-medium text-slate-700">
                Full Name
                <input className={inputClass} value={form.full_name} onChange={(event) => setForm((prev) => ({ ...prev, full_name: event.target.value }))} />
              </label>
              <label className="grid gap-1 text-sm font-medium text-slate-700">
                Contact
                <input className={inputClass} value={form.contact} onChange={(event) => setForm((prev) => ({ ...prev, contact: event.target.value }))} />
              </label>
              <label className="grid gap-1 text-sm font-medium text-slate-700">
                Email
                <input className={inputClass} type="email" value={form.email} onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))} />
              </label>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <button type="submit" className={primaryButtonClass} disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Update Parent' : 'Create Parent'}
                </button>
                {editingId ? (
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">Editing mode</span>
                ) : null}
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </section>
  );
}

export default ParentsPage;
