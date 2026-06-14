import { Router } from 'express';
import { register, login } from '../controllers/authController';

const router = Router();

// Route pour l'inscription
router.post('/register', register);
router.post('/login', login);

export default router;