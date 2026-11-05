/**
 * CLI entry for database scripts.
 *   npm run migration:run     -> apply pending migrations (as DB_MIGRATION_USER)
 *   npm run migration:revert  -> revert last migration (guarded, destructive)
 *   npm run migration:status  -> list migrations and their state
 *   npm run seed:run          -> idempotent seed (as runtime DB_USER)
 */
import { loadEnvFile, migrationDbConfig, MIGRATIONS_DIR, seedDbConfig, SEEDS_DIR } from './db-scripts.config';
import { MigrationRunner } from './migration-runner';
import { SeederRunner } from './seeder-runner';

async function main(command: string | undefined): Promise<void> {
  loadEnvFile();

  switch (command) {
    case 'migrate': {
      const { config, appUser } = migrationDbConfig();
      await new MigrationRunner(config, MIGRATIONS_DIR, appUser).up();
      return;
    }
    case 'revert': {
      const { config, appUser } = migrationDbConfig();
      await new MigrationRunner(config, MIGRATIONS_DIR, appUser).down();
      return;
    }
    case 'status': {
      const { config, appUser } = migrationDbConfig();
      const rows = await new MigrationRunner(config, MIGRATIONS_DIR, appUser).status();
      for (const r of rows) console.log(`${r.applied ? '[x]' : '[ ]'} ${r.name}`);
      return;
    }
    case 'seed': {
      const { config, nodeEnv } = seedDbConfig();
      await new SeederRunner(config, SEEDS_DIR, nodeEnv).run();
      return;
    }
    default:
      throw new Error(`Unknown command "${command ?? ''}". Use: migrate | revert | status | seed`);
  }
}

main(process.argv[2]).catch((err: Error) => {
  // Messages never include passwords.
  console.error(`[db] ${err.message}`);
  process.exit(1);
});
