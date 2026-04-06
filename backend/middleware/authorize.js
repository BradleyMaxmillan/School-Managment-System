export const withRole = (...allowedRoles) => {
  const normalizedAllowed = allowedRoles.map((value) => String(value || '').toLowerCase());

  return (req, res, next) => {
    try {
      const role = String(req.user?.role || '').toLowerCase();

      if (!role) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      if (!normalizedAllowed.includes(role)) {
        return res.status(403).json({ error: 'Access denied: insufficient privileges' });
      }

      next();
    } catch (error) {
      console.error('RBAC middleware error:', error);
      return res.status(500).json({ error: 'Internal RBAC middleware error' });
    }
  };
};
