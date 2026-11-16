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
  const cols = await p.$queryRawUnsafe(
    `select column_name, data_type, udt_name
     from information_schema.columns
     where table_name='product_chunks' and column_name='embedding_vec'`,
  );
  console.log('embedding_vec column:', cols);
  const stats = await p.$queryRawUnsafe(
    `select count(*)::int as total,
            count(embedding_vec)::int as with_vec
     from product_chunks`,
  ).catch(() => [{ total: 0, with_vec: 0 }]);
  console.log('chunks:', stats[0]);
} catch (e) {
  console.error('error:', e.message);
  process.exitCode = 1;
} finally {
  await p.$disconnect();
}
