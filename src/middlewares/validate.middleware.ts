import { Request, Response, NextFunction } from 'express';
import { ZodError, ZodIssue, ZodSchema } from 'zod';

// On utilise ZodSchema qui est le type de base pour tous les schémas Zod
export const validate = (schema: ZodSchema) =>
    (req: Request, res: Response, next: NextFunction) => {
        try {
            schema.parse({
                body: req.body,
                query: req.query,
                params: req.params,
            });
            next();
        } catch (error) {
            if (error instanceof ZodError) {
                return res.status(400).json({
                    message: "Validation échouée",
                    errors: error.issues.map((err: ZodIssue) => ({
                        // On nettoie le chemin pour ne pas afficher "body.name" mais juste "name"
                        path: err.path.length > 1 ? err.path.slice(1).join('.') : err.path.join('.'),
                        message: err.message
                    }))
                });
            }
            return res.status(500).json({ message: "Erreur interne du serveur" });
        }
    };