const { PrismaClient } = require('@prisma/client');

// Single shared PrismaClient instance for the whole process (singleton), per app-architecture.md.
const prisma = new PrismaClient();

module.exports = prisma;
