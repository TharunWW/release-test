// Jest setup file — provides default env vars so unit/integration tests never depend on a
// real .env file or a real database connection string being present in the test environment.
process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgresql://test:test@localhost:5432/test_db?schema=public';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret-key';
process.env.PORT = process.env.PORT || '4001';
process.env.CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:3000';
process.env.ADMIN_SEED_EMAIL = process.env.ADMIN_SEED_EMAIL || 'admin@test.com';
process.env.ADMIN_SEED_PASSWORD = process.env.ADMIN_SEED_PASSWORD || 'Test-Admin-Pw1';
