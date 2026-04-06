import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../lib/api';
import { useAppContext } from '../state/AppContext';

const PAGE_SIZE = 8;

const SORT_OPTIONS = [
  { value: 'class_name', label: 'Class then Name' },
  { value: 'name_asc', label: 'Name (A-Z)' },
  { value: 'name_desc', label: 'Name (Z-A)' },
  { value: 'adm_asc', label: 'ADM (Low to High)' },
  { value: 'adm_desc', label: 'ADM (High to Low)' },
];

const inputClass =
  'w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200';
const inputErrorClass =
  'w-full rounded-xl border border-rose-400 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-rose-500 focus:ring-2 focus:ring-rose-200';
const primaryButtonClass =
  'rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-70';
const secondaryButtonClass =
  'rounded-xl bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-70';
const dangerButtonClass =
  'rounded-xl bg-rose-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-rose-700';

function toInt(value) {
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? null : parsed;
}

function initialFormState() {
  return {
    admno: '',
    full_name: '',
    class_id: '',
    subject_id: '',
    parent_id: '',
  };
}

function validateForm(form) {
  const errors = {};
  if (!String(form.admno || '').trim()) errors.admno = 'Admission number is required.';
  if (!String(form.full_name || '').trim()) errors.full_name = 'Full name is required.';
  if (!String(form.class_id || '').trim()) errors.class_id = 'Class is required.';
  if (!String(form.subject_id || '').trim()) errors.subject_id = 'Subject is required.';
  if (!String(form.parent_id || '').trim()) errors.parent_id = 'Parent is required.';
  return errors;
}

function StudentsPage() {
  const { tenant } = useAppContext();
  const firstInputRef = useRef(null);
  const [students, setStudents] = useState([]);
  const [parents, setParents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sortBy, setSortBy] = useState('class_name');
  const [page, setPage] = useState(1);
  const [pageJump, setPageJump] = useState('1');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAdmno, setEditingAdmno] = useState(null);
  const [form, setForm] = useState(initialFormState());
  const [fieldErrors, setFieldErrors] = useState({});

  const loadPageData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [studentsPayload, parentsPayload, lookupPayload] = await Promise.all([
        api.get('/api/student/get/allStudents', { tenant }),
        api.get('/api/parent/all', { tenant }),
        api.get('/api/lookup/options', { tenant }),
      ]);

      setStudents(Array.isArray(studentsPayload) ? studentsPayload : []);
      setParents(Array.isArray(parentsPayload) ? parentsPayload : []);
      setClasses(Array.isArray(lookupPayload?.classes) ? lookupPayload.classes : []);
      setSubjects(Array.isArray(lookupPayload?.subjects) ? lookupPayload.subjects : []);
    } catch (requestError) {
      setError(requestError.message || 'Failed to load students');
    } finally {
      setLoading(false);
    }
  }, [tenant]);

  useEffect(() => {
    loadPageData();
  }, [loadPageData]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim().toLowerCase()), 250);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 1800);
    return () => clearTimeout(timer);
  }, [toast]);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setEditingAdmno(null);
    setFieldErrors({});
    setForm(initialFormState());
  }, []);

  useEffect(() => {
    if (!isModalOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeModal, isModalOpen]);

  useEffect(() => {
    if (!isModalOpen) return;
    const timer = setTimeout(() => firstInputRef.current?.focus(), 0);
    return () => clearTimeout(timer);
  }, [isModalOpen]);

  const openCreateModal = () => {
    setEditingAdmno(null);
    setFieldErrors({});
    setForm(initialFormState());
    setIsModalOpen(true);
  };

  const openEditModal = (student) => {
    setEditingAdmno(student.admission_number);
    setFieldErrors({});
    setForm({
      admno: String(student.admission_number || ''),
      full_name: String(student.full_name || ''),
      class_id: String(student.class_id || ''),
      subject_id: String(student.subject_id || ''),
      parent_id: String(student.parent_id || ''),
    });
    setIsModalOpen(true);
  };

  const onFieldChange = (field, value) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setFieldErrors((previous) => ({ ...previous, [field]: '' }));
    setError('');
  };

  const handleSave = async (event) => {
    event.preventDefault();
    const validationErrors = validateForm(form);
    setFieldErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const payload = {
      admno: String(form.admno || '').trim(),
      full_name: String(form.full_name || '').trim(),
      class_id: toInt(form.class_id),
      subject_id: toInt(form.subject_id),
      parent_id: toInt(form.parent_id),
    };

    setSaving(true);
    setError('');
    try {
      if (editingAdmno) {
        await api.put(`/api/student/update/${editingAdmno}`, { tenant, body: payload });
      } else {
        await api.post('/api/student/new/student', { tenant, body: payload });
      }
      closeModal();
      await loadPageData();
      setToast(editingAdmno ? 'Student updated' : 'Student created');
    } catch (requestError) {
      setError(requestError.message || 'Failed to save student');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (admissionNumber) => {
    const shouldDelete = window.confirm(`Delete student ${admissionNumber}?`);
    if (!shouldDelete) return;

    setError('');
    try {
      await api.put(`/api/student/delete-student/${admissionNumber}`, { tenant });
      await loadPageData();
      setToast('Student deleted');
    } catch (requestError) {
      setError(requestError.message || 'Failed to delete student');
    }
  };

  const filteredStudents = useMemo(() => {
    if (!debouncedSearch) return students;
    return students.filter((student) => {
      const values = [
        student.admission_number,
        student.full_name,
        student.class?.class_name,
        student.subject?.subject_name,
        student.parent?.full_name,
      ];
      return values.some((value) => String(value || '').toLowerCase().includes(debouncedSearch));
    });
  }, [debouncedSearch, students]);

  const sortedStudents = useMemo(() => {
    const records = [...filteredStudents];
    records.sort((left, right) => {
      if (sortBy === 'adm_asc') return (left.admission_number || 0) - (right.admission_number || 0);
      if (sortBy === 'adm_desc') return (right.admission_number || 0) - (left.admission_number || 0);
      if (sortBy === 'name_asc') return String(left.full_name || '').localeCompare(String(right.full_name || ''));
      if (sortBy === 'name_desc') return String(right.full_name || '').localeCompare(String(left.full_name || ''));
      const classCompare = String(left.class?.class_name || '').localeCompare(String(right.class?.class_name || ''));
      if (classCompare !== 0) return classCompare;
      return String(left.full_name || '').localeCompare(String(right.full_name || ''));
    });
    return records;
  }, [filteredStudents, sortBy]);

  const totalPages = Math.max(1, Math.ceil(sortedStudents.length / PAGE_SIZE));

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const visibleStudents = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return sortedStudents.slice(start, start + PAGE_SIZE);
  }, [page, sortedStudents]);

  const pageNumbers = useMemo(() => {
    const numbers = [];
    for (let current = 1; current <= totalPages; current += 1) numbers.push(current);
    return numbers;
  }, [totalPages]);

  const jumpToPage = () => {
    const targetPage = toInt(pageJump);
    if (!targetPage || targetPage < 1 || targetPage > totalPages) return;
    setPage(targetPage);
  };

  return (
    <section className="grid gap-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Students</h1>
          <p className="mt-1 text-sm text-emerald-100">
            Search, sort, paginate, and edit records with safe delete confirmation.
          </p>
        </div>
        <button type="button" className={primaryButtonClass} onClick={openCreateModal} aria-label="Open create student form">
          Add Student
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
            placeholder="Search by name, ADM, class, subject, parent..."
            aria-label="Search students"
          />
          <select className={`${inputClass} w-56`} value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="Sort students">
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {loading ? <p className="text-sm text-slate-500">Loading students...</p> : null}
        {!loading && sortedStudents.length === 0 ? <p className="text-sm text-slate-500">No students found.</p> : null}

        {!loading && sortedStudents.length > 0 ? (
          <>
            <div className="hidden overflow-x-auto lg:block">
              <table className="min-w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-slate-500">
                    <th className="px-3 py-2 font-semibold">ADM</th>
                    <th className="px-3 py-2 font-semibold">Name</th>
                    <th className="px-3 py-2 font-semibold">Class</th>
                    <th className="px-3 py-2 font-semibold">Subject</th>
                    <th className="px-3 py-2 font-semibold">Parent</th>
                    <th className="px-3 py-2 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleStudents.map((student) => (
                    <tr
                      key={student.admission_number}
                      className={`border-b border-slate-100 ${editingAdmno === student.admission_number ? 'bg-emerald-50' : 'bg-white'}`}
                    >
                      <td className="px-3 py-2">{student.admission_number}</td>
                      <td className="px-3 py-2">{student.full_name}</td>
                      <td className="px-3 py-2">{student.class?.class_name || student.class_id}</td>
                      <td className="px-3 py-2">{student.subject?.subject_name || student.subject_id}</td>
                      <td className="px-3 py-2">{student.parent?.full_name || student.parent_id}</td>
                      <td className="px-3 py-2">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            className={secondaryButtonClass}
                            onClick={() => openEditModal(student)}
                            aria-label={`Edit student ${student.full_name}`}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className={dangerButtonClass}
                            onClick={() => handleDelete(student.admission_number)}
                            aria-label={`Delete student ${student.full_name}`}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid gap-3 lg:hidden">
              {visibleStudents.map((student) => (
                <article key={student.admission_number} className="rounded-xl border border-slate-200 p-3">
                  <p className="text-sm font-semibold text-slate-900">{student.full_name}</p>
                  <p className="mt-1 text-sm text-slate-600">ADM: {student.admission_number}</p>
                  <p className="text-sm text-slate-600">Class: {student.class?.class_name || student.class_id}</p>
                  <p className="text-sm text-slate-600">Subject: {student.subject?.subject_name || student.subject_id}</p>
                  <p className="text-sm text-slate-600">Parent: {student.parent?.full_name || student.parent_id}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" className={secondaryButtonClass} onClick={() => openEditModal(student)}>
                      Edit
                    </button>
                    <button type="button" className={dangerButtonClass} onClick={() => handleDelete(student.admission_number)}>
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        ) : null}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button type="button" className={secondaryButtonClass} disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>
            Previous
          </button>
          <div className="flex flex-wrap gap-2">
            {pageNumbers.map((number) => (
              <button
                key={number}
                type="button"
                className={`${secondaryButtonClass} ${number === page ? 'bg-emerald-100' : ''}`}
                onClick={() => setPage(number)}
              >
                {number}
              </button>
            ))}
          </div>
          <button type="button" className={secondaryButtonClass} disabled={page >= totalPages} onClick={() => setPage((current) => current + 1)}>
            Next
          </button>
          <div className="ml-auto flex items-center gap-2">
            <input className={`${inputClass} w-20`} value={pageJump} onChange={(event) => setPageJump(event.target.value)} placeholder="Page" />
            <button type="button" className={secondaryButtonClass} onClick={jumpToPage}>
              Jump
            </button>
          </div>
        </div>
      </section>

      {toast ? <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{toast}</p> : null}
      {error ? <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}

      {isModalOpen ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4" role="presentation" onClick={closeModal}>
          <div
            className={`w-full max-w-2xl rounded-2xl border bg-white p-4 shadow-2xl ${editingAdmno ? 'border-emerald-400' : 'border-slate-200'}`}
            role="dialog"
            aria-modal="true"
            aria-label={editingAdmno ? 'Edit student modal' : 'Create student modal'}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">{editingAdmno ? `Editing Student #${editingAdmno}` : 'Create Student'}</h2>
              <button type="button" className={secondaryButtonClass} onClick={closeModal} aria-label="Close student modal">
                Close
              </button>
            </div>
            <form className="grid gap-3" onSubmit={handleSave}>
              <label className="grid gap-1 text-sm font-medium text-slate-700">
                Admission Number
                <input
                  ref={firstInputRef}
                  className={fieldErrors.admno ? inputErrorClass : inputClass}
                  value={form.admno}
                  onChange={(event) => onFieldChange('admno', event.target.value)}
                  placeholder="3001"
                />
                {fieldErrors.admno ? <span className="text-xs text-rose-600">{fieldErrors.admno}</span> : null}
              </label>
              <label className="grid gap-1 text-sm font-medium text-slate-700">
                Full Name
                <input
                  className={fieldErrors.full_name ? inputErrorClass : inputClass}
                  value={form.full_name}
                  onChange={(event) => onFieldChange('full_name', event.target.value)}
                  placeholder="Student name"
                />
                {fieldErrors.full_name ? <span className="text-xs text-rose-600">{fieldErrors.full_name}</span> : null}
              </label>
              <label className="grid gap-1 text-sm font-medium text-slate-700">
                Class
                <select className={fieldErrors.class_id ? inputErrorClass : inputClass} value={form.class_id} onChange={(event) => onFieldChange('class_id', event.target.value)}>
                  <option value="">Select class</option>
                  {classes.map((item) => (
                    <option key={item.class_id} value={item.class_id}>
                      {item.class_name} ({item.class_id})
                    </option>
                  ))}
                </select>
                {fieldErrors.class_id ? <span className="text-xs text-rose-600">{fieldErrors.class_id}</span> : null}
              </label>
              <label className="grid gap-1 text-sm font-medium text-slate-700">
                Subject
                <select className={fieldErrors.subject_id ? inputErrorClass : inputClass} value={form.subject_id} onChange={(event) => onFieldChange('subject_id', event.target.value)}>
                  <option value="">Select subject</option>
                  {subjects.map((item) => (
                    <option key={item.subject_id} value={item.subject_id}>
                      {item.subject_name} ({item.subject_code})
                    </option>
                  ))}
                </select>
                {fieldErrors.subject_id ? <span className="text-xs text-rose-600">{fieldErrors.subject_id}</span> : null}
              </label>
              <label className="grid gap-1 text-sm font-medium text-slate-700">
                Parent
                <select className={fieldErrors.parent_id ? inputErrorClass : inputClass} value={form.parent_id} onChange={(event) => onFieldChange('parent_id', event.target.value)}>
                  <option value="">Select parent</option>
                  {parents.map((item) => (
                    <option key={item.parent_id} value={item.parent_id}>
                      {item.full_name} ({item.contact})
                    </option>
                  ))}
                </select>
                {fieldErrors.parent_id ? <span className="text-xs text-rose-600">{fieldErrors.parent_id}</span> : null}
              </label>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <button type="submit" className={primaryButtonClass} disabled={saving} aria-label="Save student">
                  {saving ? 'Saving...' : editingAdmno ? 'Update Student' : 'Create Student'}
                </button>
                {editingAdmno ? (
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

export default StudentsPage;
