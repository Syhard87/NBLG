import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

// On crée le pool de connexion PostgreSQL
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

// On utilise l'adaptateur pour Prisma 7
const adapter = new PrismaPg(pool);

// On initialise le client avec l'adaptateur
const prisma = new PrismaClient({
    adapter,
    log: ['query', 'info', 'warn', 'error']
});

export default prisma;