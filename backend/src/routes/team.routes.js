import { Router } from 'express';
import * as teamController from '../controllers/team.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { teamReportsSchema } from '../validations/report.validation.js';
import { overviewSchema, trendSchema } from '../validations/dashboard.validation.js';

const router = Router();

// Everything here is manager-only (role-based access control).
router.use(requireAuth, requireRole('MANAGER'));

router.get('/reports', validate(teamReportsSchema), teamController.reports);
router.get('/status', validate(overviewSchema), teamController.status);
router.get('/dashboard/overview', validate(overviewSchema), teamController.overview);
router.get('/dashboard/trend', validate(trendSchema), teamController.trend);

export default router;
