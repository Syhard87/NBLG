import { z } from 'zod';

export const createProductSchema = z.object({
    body: z.object({
        name: z.string().min(3, "Le nom doit contenir au moins 3 caractères"),
        description: z.string().min(10, "La description est trop courte"),
        price: z.number().positive("Le prix doit être supérieur à 0"),
        stock: z.number().int().nonnegative("Le stock ne peut pas être négatif"),
    }),
});

export const updateProductSchema = z.object({
    body: z.object({
        name: z.string().min(3).optional(),
        description: z.string().min(10).optional(),
        price: z.number().positive().optional(),
        stock: z.number().int().nonnegative().optional(),
    }),
});