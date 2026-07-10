import { Router } from 'express';
import * as reportController from '../controllers/report.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createReportSchema,
  updateReportSchema,
  reportIdSchema,
} from '../validations/report.validation.js';

const router = Router();

router.use(requireAuth);

router.get('/my', reportController.listMine);
router.post('/', validate(createReportSchema), reportController.create);
router.get('/:id', validate(reportIdSchema), reportController.getOne);
router.put('/:id', validate(updateReportSchema), reportController.update);
router.post('/:id/submit', validate(reportIdSchema), reportController.submit);
router.delete('/:id', validate(reportIdSchema), reportController.remove);

export default router;
