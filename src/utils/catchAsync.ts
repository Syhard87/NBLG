import { Request, Response, NextFunction } from 'express';

// Cette fonction "enveloppe" tes fonctions asynchrones 
// et renvoie automatiquement les erreurs vers ton middleware global.
export const catchAsync = (fn: Function) => {
    return (req: Request, res: Response, next: NextFunction) => {
        fn(req, res, next).catch(next);
    };
};