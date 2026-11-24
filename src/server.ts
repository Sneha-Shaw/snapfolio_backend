import { createApp } from './app';
import { connectDB } from './config/db';
import { env } from './config/env';
import { migrateOwnership } from './migrations/ownership';
import { migrateUsernames } from './migrations/usernames';
import { migratePlans } from './migrations/plans';

async function bootstrap() {
  await connectDB();
  await migrateOwnership();
  await migrateUsernames();
  await migratePlans();

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.log(`🚀 API listening on http://localhost:${env.PORT} [${env.NODE_ENV}]`);
    console.log(`   storage driver: ${env.STORAGE_DRIVER}`);
  });

  const shutdown = (signal: string) => {
    console.log(`\n${signal} received — shutting down gracefully...`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('unhandledRejection', (reason) => {
    console.error('Unhandled promise rejection:', reason);
  });
}

bootstrap().catch((err) => {
  console.error('❌ Failed to start server:', err);
  process.exit(1);
});
