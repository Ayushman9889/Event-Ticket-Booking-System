import { execSync } from 'node:child_process';
import path from 'node:path';
import { config } from 'dotenv';

/** Syncs the test SQLite schema; suites clear their tables between tests. */
export default function setup(): void {
  const root = path.resolve(__dirname, '../..');
  const env = config({ path: path.join(root, '.env.test'), quiet: true }).parsed ?? {};
  execSync('npx prisma db push --skip-generate', {
    cwd: root,
    env: { ...process.env, ...env },
    stdio: 'ignore',
  });
}
