import { Router } from 'express';
import authRoutes from './auth.route';
import conversationRoutes from './conversation.route';
import searchRoutes from './search.route';

const router = Router();

router.use('/auth', authRoutes);
router.use('/conversations', conversationRoutes);
router.use('/search', searchRoutes);

export default router;


