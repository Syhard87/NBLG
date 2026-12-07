import { Request, Response, NextFunction } from 'express';

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
    const statusCode = err.statusCode || 500;

    res.status(statusCode).json({
        status: 'error',
        message: err.message || 'Erreur interne du serveur',
        // On n'affiche la stack que si on est en développement
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    });
};