import express from 'express';
import { createTenant, getAllTenant, getTenant, syncData } from '../helpers/tenant.helper.js';
import verifyToken from '../middleware/verifyToken.js';
import { withRole } from '../middleware/authorize.js';

const router = express.Router();

router.post('/new', verifyToken, withRole('super', 'admin'), createTenant);

router.get('/all', verifyToken, getAllTenant);

router.get('/:id', verifyToken, getTenant);

router.post('/sync', verifyToken, withRole('super', 'admin'), syncData);


export default router;
