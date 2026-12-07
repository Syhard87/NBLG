import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv'; // On ajoute ça

// On charge les variables d'environnement manuellement
dotenv.config();

const prisma = new PrismaClient();

async function main() {
    const monCodePIN = "1998";
    const hashedPin = await bcrypt.hash(monCodePIN, 12);

    const user = await prisma.user.upsert({
        where: { email: 'admin' },
        update: { password: hashedPin },
        create: {
            email: 'admin',
            password: hashedPin,
            role: 'ADMIN',
        },
    });

    console.log('✅ Admin configuré avec le PIN !');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });