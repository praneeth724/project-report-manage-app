import { Router } from 'express';
import * as projectController from '../controllers/project.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createProjectSchema,
  updateProjectSchema,
  projectIdSchema,
  assignMembersSchema,
} from '../validations/project.validation.js';

const router = Router();

router.use(requireAuth);

// Everyone needs the list to tag their reports; management is manager-only.
router.get('/', projectController.list);
router.post('/', requireRole('MANAGER'), validate(createProjectSchema), projectController.create);
router.put('/:id', requireRole('MANAGER'), validate(updateProjectSchema), projectController.update);
router.delete('/:id', requireRole('MANAGER'), validate(projectIdSchema), projectController.remove);
router.put(
  '/:id/members',
  requireRole('MANAGER'),
  validate(assignMembersSchema),
  projectController.assignMembers
);

export default router;
