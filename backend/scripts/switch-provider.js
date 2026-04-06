import fs from 'fs';
import path from 'path';

const filePath = path.join('schemas', 'tenant.prisma');

const schema = fs.readFileSync(filePath, 'utf-8');

let newSchema = schema;

if (schema.includes('provider = "sqlite"')) {
  newSchema = schema.replace('provider = "sqlite"', 'provider = "postgresql"');
  newSchema = newSchema.replace('url      = env("DATABASE_URL")', 'url      = env("ONLINE_DATABASE_URL")');
  console.log('🔁 Switched to PostgreSQL provider.');
} else if (schema.includes('provider = "postgresql"')) {
  newSchema = schema.replace('provider = "postgresql"', 'provider = "sqlite"');
  newSchema = newSchema.replace('url      = env("ONLINE_DATABASE_URL")', 'url      = env("DATABASE_URL")');
  console.log('🔁 Switched to SQLite provider.');
} else {
  console.error('❌ Could not detect current provider.');
  process.exit(1);
}

fs.writeFileSync(filePath, newSchema, 'utf-8');
console.log('✅ Schema updated successfully.');