import { Router } from 'express';
import { authMiddleware } from '../utils/jwt';
import {
    createDirect,
    getMessages,
    getMyConversations,
    postMessage,
    askAiForConversation,
    deleteConversationById,
} from '../controllers/conversation.controller';
import {
    createMessage,
    deleteMessage,
    updateMessage,
} from '../controllers/message.controller';

const router = Router();

router.use(authMiddleware);
router.get('/', getMyConversations);
router.post('/direct', createDirect);
router.delete('/:id', deleteConversationById);
router.get('/:id/messages', getMessages);
router.post('/:id/messages', postMessage);
router.post('/:id/ai', askAiForConversation);
router.put('/:id/messages/:messageId', updateMessage);
router.delete('/:id/messages/:messageId', deleteMessage);

export default router;
