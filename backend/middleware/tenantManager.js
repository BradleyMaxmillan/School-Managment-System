import { getTenantClient } from '../utils/tenant.db.js';

export const attachTenantClient = (req, res, next) => {
  const { tenant } = req.headers;
  if (!tenant) return res.status(400).json({ error: 'Missing tenant name in headers' });

  try {
    req.db = getTenantClient(tenant);
    next();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to attach tenant database' });
  }
};