import { PrismaClient } from '@prisma/client';
import path from 'path';

const clients = new Map();

export const getTenantClient = (tenantName) => {
  const fileName = `tenant_${tenantName.toLowerCase().replace(/\s+/g, '_')}.db`;
  const dbPath = path.resolve('tenants', fileName);
  const url = `file:${dbPath}`;

  if (!clients.has(url)) {
    const prisma = new PrismaClient({ datasources: { db: { url } } });
    clients.set(url, prisma);
  }

  return clients.get(url);
};

export const getAllTenantClients = () => {
  return Array.from(clients.values());
};

export const closeAllTenantClients = async () => {
  for (const [url, client] of clients.entries()) {
    try {
      await client.$disconnect();
      console.log(`Closed connection for tenant DB at ${url}`);
    } catch (error) {
      console.error(`Error closing tenant DB connection at ${url}:`, error);
    }
  }
  clients.clear();
};