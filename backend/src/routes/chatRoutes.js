import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { chatWithSupport } from '../controllers/chatController.js';

const router = Router();

const chatLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many chat messages. Please wait a moment and try again.',
  },
});

router.post('/', chatLimiter, chatWithSupport);

export default router;
