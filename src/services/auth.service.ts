import prisma from '../config/database'; // Importation de Prisma
import bcrypt from 'bcryptjs';           // Importation de bcrypt
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

export const loginWithCode = async (pin: string) => {
    // 1. Chercher l'admin
    const user = await prisma.user.findUnique({
        where: { email: 'admin' }
    });

    // Si l'admin n'existe pas, on renvoie une erreur propre
    if (!user) {
        throw new Error("Compte admin non configuré. Relance le setup.");
    }

    // 2. Comparer le PIN
    const isMatch = await bcrypt.compare(pin, user.password);
    if (!isMatch) {
        throw new Error("Code PIN incorrect.");
    }

    // 3. Générer le Token (vérifie bien le JWT_SECRET)
    const token = jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET || 'fallback_secret_provisoire', // Évite le crash si .env est mal lu
        { expiresIn: '24h' }
    );

    return { token, user: { id: user.id, email: user.email, role: user.role } };
};