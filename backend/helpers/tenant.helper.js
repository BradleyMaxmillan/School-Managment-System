import { PrismaClient } from '@prisma/client';
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

const normalizeTenantName = (name) => String(name || '').trim().toLowerCase().replace(/\s+/g, '_');

export const createTenant = async (req, res) => {
  const rawName = String(req.body.name || '').trim();
  if (!rawName) {
    return res.status(400).json({ error: 'Name is required' });
  }

  const normalizedName = normalizeTenantName(rawName);
  const dbFileName = `tenant_${normalizedName}.db`;
  const dbDir = path.resolve('tenants');
  const dbFilePath = path.join(dbDir, dbFileName);

  try {
    const existing = await prisma.tenant.findUnique({ where: { name: normalizedName } });
    if (existing) {
      return res.status(409).json({ error: 'Tenant already exists' });
    }

    fs.mkdirSync(dbDir, { recursive: true });
    if (!fs.existsSync(dbFilePath)) {
      fs.writeFileSync(dbFilePath, '');
    }

    const createdTenant = await prisma.tenant.create({
      data: {
        name: normalizedName,
        displayName: rawName,
        dbFile: dbFileName,
      },
    });

    const schemaPath = path.resolve('schemas/tenant.prisma');
    const databaseUrl = `file:${dbFilePath}`;
    execSync(`npx prisma migrate deploy --schema="${schemaPath}"`, {
      env: { ...process.env, DATABASE_URL: databaseUrl },
      stdio: 'inherit',
    });

    return res.status(201).json({
      message: 'Tenant created and database initialized',
      tenant: createdTenant,
      dbPath: dbFilePath,
    });
  } catch (error) {
    console.error('Tenant creation failed:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

export const getAllTenant = async (req, res) => {
  try {
    const tenants = await prisma.tenant.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return res.json(tenants);
  } catch (error) {
    console.error('Fetch tenants error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

export const getTenant = async (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  if (!id) {
    return res.status(400).json({ error: 'Tenant ID is required' });
  }

  try {
    const tenant = await prisma.tenant.findUnique({ where: { id } });
    if (!tenant) {
      return res.status(404).json({ error: 'Tenant not found' });
    }
    return res.json(tenant);
  } catch (error) {
    console.error('Fetch tenant error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

export const syncData = async (req, res) => {
  const id = Number.parseInt(req.body.id, 10);
  const displayName = String(req.body.displayName || '').trim();

  if (!id) {
    return res.status(400).json({ error: 'Tenant ID is required' });
  }

  try {
    const updatedTenant = await prisma.tenant.update({
      where: { id },
      data: displayName ? { displayName } : {},
    });
    return res.json({ message: 'Tenant updated', tenant: updatedTenant });
  } catch (error) {
    console.error('Tenant sync error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
