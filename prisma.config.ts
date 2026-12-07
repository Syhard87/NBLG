import { defineConfig } from '@prisma/config';
import * as dotenv from 'dotenv';

dotenv.config();

export default defineConfig({
  schema: './prisma/schema.prisma',
  datasource: {
    url: process.env.DATABASE_URL,
  },
  // --- ON AJOUTE ÇA ---
  migrations: {
    seed: 'ts-node ./prisma/seed.ts',
  },
});