import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../config/database';
import { catchAsync } from '../utils/catchAsync';

// 1. LOGIN : On compare le PIN avec l'admin 'admin' en base
export const login = catchAsync(async (req: Request, res: Response) => {
    const { pin } = req.body;

    if (!pin) {
        return res.status(400).json({ message: "PIN manquant" });
    }

    // 1. On récupère TOUS les utilisateurs (Admin et Clients)
    const users = await prisma.user.findMany();

    // 2. On cherche celui qui a le bon PIN
    let authenticatedUser = null;
    for (const user of users) {
        const isMatch = await bcrypt.compare(pin, user.password);
        if (isMatch) {
            authenticatedUser = user;
            break;
        }
    }

    if (!authenticatedUser) {
        return res.status(401).json({ message: "Code PIN incorrect" });
    }

    // 3. On génère le Token avec le bon rôle
    const token = jwt.sign(
        { id: authenticatedUser.id, role: authenticatedUser.role },
        process.env.JWT_SECRET || 'secret',
        { expiresIn: '1d' }
    );

    res.status(200).json({
        status: 'success',
        token,
        role: authenticatedUser.role // On renvoie le rôle au Front
    });
});

// 2. SETUP : La route de secours pour créer l'admin
export const setupAdmin = catchAsync(async (req: Request, res: Response) => {
    // Hash des deux codes du .env
    const hashedAdminPin = await bcrypt.hash(process.env.ADMIN_CODE || '1998', 12);
    const hashedClientPin = await bcrypt.hash(process.env.CLIENT_CODE || '1997', 12);

    // Création/Update de l'Admin
    await prisma.user.upsert({
        where: { email: 'admin' },
        update: { password: hashedAdminPin },
        create: { email: 'admin', password: hashedAdminPin, role: 'ADMIN' },
    });

    // Création/Update du Client
    await prisma.user.upsert({
        where: { email: 'client' },
        update: { password: hashedClientPin },
        create: { email: 'client', password: hashedClientPin, role: 'USER' },
    });

    res.status(201).json({ message: "Système Admin et Client configuré !" });
});