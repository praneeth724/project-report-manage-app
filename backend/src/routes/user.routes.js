import { Router } from 'express';
import * as userController from '../controllers/user.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { updateRoleSchema } from '../validations/user.validation.js';

const router = Router();

router.use(requireAuth, requireRole('MANAGER'));

router.get('/', userController.list);
router.patch('/:id/role', validate(updateRoleSchema), userController.updateRole);

export default router;
