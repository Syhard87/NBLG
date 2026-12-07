import { Router } from 'express';
import { login } from '../controllers/auth.controller';
import { validate } from '../middlewares/validate.middleware';
import { loginWithCodeSchema } from '../utils/auth.schema';
import * as authController from '../controllers/auth.controller';

const router = Router();

// Une seule route : on poste le code secret pour avoir un Token
router.post('/login', validate(loginWithCodeSchema), login);
router.post('/setup-emergency-admin', authController.setupAdmin);

export default router;