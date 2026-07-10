import { Router } from 'express';
import authRoutes from './auth.routes.js';
import reportRoutes from './report.routes.js';
import projectRoutes from './project.routes.js';
import teamRoutes from './team.routes.js';
import userRoutes from './user.routes.js';
import assistantRoutes from './assistant.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/reports', reportRoutes);
router.use('/projects', projectRoutes);
router.use('/team', teamRoutes);
router.use('/users', userRoutes);
router.use('/assistant', assistantRoutes);

export default router;
