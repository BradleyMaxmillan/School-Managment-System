import { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import { useAppContext } from '../state/AppContext';

function DashboardPage() {
  const { tenant, role, user, notifications } = useAppContext();
  const [counts, setCounts] = useState({
    students: 0,
    staff: 0,
    parents: 0,
    tenants: 0,
  });
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadSummary = async () => {
      try {
        const [students, staff, parents, tenants] = await Promise.allSettled([
          api.get('/api/student/get/allStudents', { tenant }),
          api.get('/api/staff/all', { tenant }),
          api.get('/api/parent/all', { tenant }),
          api.get('/api/tenant/all', { tenant }),
        ]);

        if (!active) return;

        setCounts({
          students: students.status === 'fulfilled' && Array.isArray(students.value) ? students.value.length : 0,
          staff: staff.status === 'fulfilled' && Array.isArray(staff.value) ? staff.value.length : 0,
          parents: parents.status === 'fulfilled' && Array.isArray(parents.value) ? parents.value.length : 0,
          tenants: tenants.status === 'fulfilled' && Array.isArray(tenants.value) ? tenants.value.length : 0,
        });
      } catch (requestError) {
        if (!active) return;
        setError(requestError.message || 'Failed to load dashboard metrics');
      }
    };

    loadSummary();

    return () => {
      active = false;
    };
  }, [tenant]);

  const cards = useMemo(
    () => [
      { title: 'Students', value: counts.students },
      { title: 'Staff', value: counts.staff },
      { title: 'Parents', value: counts.parents },
      { title: 'Tenants', value: counts.tenants },
      { title: 'Notifications', value: notifications.length },
    ],
    [counts.parents, counts.staff, counts.students, counts.tenants, notifications.length]
  );

  return (
    <section className="grid gap-4">
      <header>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="mt-1 text-sm text-emerald-100">
          Signed in as {user?.name || user?.email || 'Unknown'} ({role || 'No role'})
        </p>
      </header>

      {error ? (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => (
          <article key={card.title} className="rounded-2xl border border-white/20 bg-white p-4 shadow-xl">
            <p className="text-sm font-medium text-slate-500">{card.title}</p>
            <p className="mt-3 text-3xl font-bold text-slate-900">{card.value}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default DashboardPage;
