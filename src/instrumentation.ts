/** Runs once when the server starts. In Docker, applies migrations so the container is self-contained. */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.MIGRATE_ON_START === "1") {
    const { join } = await import("node:path");
    const { migrate } = await import("drizzle-orm/libsql/migrator");
    const { db } = await import("./db");
    const { seedQuotes } = await import("./db/quotes");
    await migrate(db, { migrationsFolder: join(process.cwd(), "drizzle") });
    await seedQuotes(db);
    console.log("Database ready");
  }
}
