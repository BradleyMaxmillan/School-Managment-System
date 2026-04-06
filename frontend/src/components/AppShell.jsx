import { useEffect, useMemo, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { API_BASE_URL } from '../lib/api';
import { useAppContext } from '../state/AppContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/students', label: 'Students' },
  { to: '/staff', label: 'Staff' },
  { to: '/parents', label: 'Parents' },
  { to: '/tenants', label: 'Tenants' },
];

const navClass = (isActive) =>
  [
    'rounded-xl px-3 py-2 text-sm font-medium transition',
    isActive ? 'bg-emerald-500/30 text-white' : 'text-emerald-100 hover:bg-white/10 hover:text-white',
  ].join(' ');

const pillClass =
  'rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-emerald-50';

const primaryButtonClass =
  'rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700';

const secondaryButtonClass =
  'rounded-xl bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-200';

function AppShell() {
  const navigate = useNavigate();
  const [socketState, setSocketState] = useState('disconnected');
  const { tenant, role, user, notifications, pushNotification, clearNotifications, logout } = useAppContext();
  const unreadCount = notifications.length;

  useEffect(() => {
    const socket = io(API_BASE_URL, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
      query: { tenant },
    });

    socket.on('connect', () => setSocketState('connected'));
    socket.on('disconnect', () => setSocketState('disconnected'));
    socket.on('notification', (payload) => {
      pushNotification(payload);
    });

    return () => {
      socket.disconnect();
      setSocketState('disconnected');
    };
  }, [tenant, pushNotification]);

  const handleLogout = () => {
    logout();
    clearNotifications();
    navigate('/login', { replace: true });
  };

  const roleLabel = useMemo(() => {
    if (!role) {
      return 'No role';
    }
    return role.charAt(0).toUpperCase() + role.slice(1);
  }, [role]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-teal-950 to-slate-900 text-slate-900 md:grid md:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="border-b border-white/10 bg-slate-950/80 p-4 backdrop-blur md:border-b-0 md:border-r">
        <div className="mb-5">
          <p className="text-2xl font-bold text-white">Alegra</p>
          <p className="text-sm text-emerald-200/80">School Ops</p>
        </div>
        <nav className="grid gap-2">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => navClass(isActive)}>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="p-3 sm:p-4">
        <header className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <p className={pillClass}>Tenant: {tenant}</p>
            <p className={pillClass}>Socket: {socketState}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <p className={pillClass}>
              {user?.name || user?.email || 'Unknown user'} ({roleLabel})
            </p>
            <button type="button" className={secondaryButtonClass} onClick={clearNotifications}>
              Notifications {unreadCount}
            </button>
            <button type="button" className={primaryButtonClass} onClick={handleLogout}>
              Logout
            </button>
          </div>
        </header>

        <main className="grid gap-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AppShell;
