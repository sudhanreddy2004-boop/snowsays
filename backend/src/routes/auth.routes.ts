import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';
import { registerSchema, loginSchema } from '../validators/auth.validator';
import rateLimit from 'express-rate-limit';
import { config } from '../config/env';

const router = Router();

// Rate limit authentication endpoints to prevent brute-force attacks.
// Allow 10 requests per 15 minutes per IP (skipped in automated test runs).
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  skip: () => config.isTest,
  message: { success: false, error: 'Too many requests. Please try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/register', authLimiter, validate(registerSchema), authController.register);
router.post('/login',    authLimiter, validate(loginSchema),    authController.login);
router.get('/me',        authenticate,                          authController.me);

export default router;
