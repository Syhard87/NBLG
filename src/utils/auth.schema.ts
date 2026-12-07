import { z } from 'zod'; // Ou Joi selon ce que tu utilises

export const loginWithCodeSchema = z.object({
    body: z.object({
        // On valide que c'est bien un texte de 4 chiffres
        pin: z.string().length(4, "Le code doit faire 4 chiffres"),
    }),
});