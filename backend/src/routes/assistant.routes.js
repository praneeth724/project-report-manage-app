import { Router } from 'express';
import * as assistantController from '../controllers/assistant.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { chatSchema } from '../validations/assistant.validation.js';

const router = Router();

router.use(requireAuth, requireRole('MANAGER'));

router.get('/status', assistantController.status);
router.post('/chat', validate(chatSchema), assistantController.chat);

export default router;
