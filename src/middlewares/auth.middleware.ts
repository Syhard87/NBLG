import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-change-me';

export const protect = (req: Request, res: Response, next: NextFunction) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: "Accès refusé" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { role: string };
        (req as any).user = decoded;
        next();
    } catch (error) {
        res.status(401).json({ message: "Session expirée ou code invalide" });
    }
};

// Middleware pour restreindre l'accès aux admins uniquement
export const restrictTo = (...roles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const user = (req as any).user;
        if (!roles.includes(user.role)) {
            return res.status(403).json({ message: "Vous n'avez pas la permission" });
        }
        next();
    };
};