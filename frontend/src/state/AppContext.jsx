import { createContext, useContext, useMemo, useState } from 'react';

const TENANT_KEY = 'alegra_tenant';
const USER_KEY = 'alegra_user';

const AppContext = createContext(null);

function readJsonStorage(key) {
  const value = localStorage.getItem(key);
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function persistJsonStorage(key, value) {
  if (value === null || value === undefined) {
    localStorage.removeItem(key);
    return;
  }

  localStorage.setItem(key, JSON.stringify(value));
}

export function AppProvider({ children }) {
  const [tenant, setTenantState] = useState(() => localStorage.getItem(TENANT_KEY) || '');
  const [user, setUserState] = useState(() => readJsonStorage(USER_KEY));
  const [notifications, setNotifications] = useState([]);

  const role = user?.role || '';

  const setTenant = (tenantName) => {
    const normalized = tenantName.trim();
    setTenantState(normalized);
    if (normalized) {
      localStorage.setItem(TENANT_KEY, normalized);
    } else {
      localStorage.removeItem(TENANT_KEY);
    }
  };

  const setUser = (nextUser) => {
    setUserState(nextUser);
    persistJsonStorage(USER_KEY, nextUser);
  };

  const logout = () => {
    setUserState(null);
    localStorage.removeItem(USER_KEY);
  };

  const pushNotification = (payload) => {
    setNotifications((previous) => [payload, ...previous].slice(0, 50));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const value = useMemo(
    () => ({
      tenant,
      setTenant,
      user,
      setUser,
      role,
      logout,
      notifications,
      pushNotification,
      clearNotifications,
    }),
    [tenant, user, role, notifications]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
}
