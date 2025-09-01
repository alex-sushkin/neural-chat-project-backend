import { Router } from 'express';
import { authMiddleware } from '../utils/jwt';
import { askAIStandalone } from '../controllers/ai.controller';

const router = Router();

router.use(authMiddleware);
router.post('/ask', askAIStandalone);

export default router;
