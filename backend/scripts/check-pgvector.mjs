import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
dotenv.config();

const p = new PrismaClient();
try {
  const v = await p.$queryRawUnsafe('select version() as v');
  console.log('pg:', v[0].v);
  const avail = await p.$queryRawUnsafe(
    "select name, default_version from pg_available_extensions where name='vector'",
  );
  console.log('vector available:', avail);
  const inst = await p.$queryRawUnsafe(
    "select extname, extversion from pg_extension where extname='vector'",
  );
  console.log('vector installed:', inst);
} catch (e) {
  console.error('error:', e.message);
} finally {
  await p.$disconnect();
}
