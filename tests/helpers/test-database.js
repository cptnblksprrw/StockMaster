const PRODUCTION_DATABASE_NAMES = new Set(["admin", "local", "production", "stockmaster", "warehouse"]);

function assertSafeTestDatabase(env = process.env) {
  const databaseName = env.DB_NAME;

  if (env.NODE_ENV !== "test") {
    throw new Error("Test database access requires NODE_ENV=test");
  }

  if (!databaseName || !/(^test[_-]|[_-]test$)/i.test(databaseName)) {
    throw new Error("DB_NAME must be clearly identified as a test database");
  }

  if (PRODUCTION_DATABASE_NAMES.has(databaseName.toLowerCase())) {
    throw new Error("Refusing to use a production database for tests");
  }

  return databaseName;
}

module.exports = { assertSafeTestDatabase };
