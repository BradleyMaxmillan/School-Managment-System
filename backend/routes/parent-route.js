import { createParent, editParent, deleteParent, getAllParents, getParentById, searchParents } from '../helpers/parent.helper.js';
import verifyToken  from '../middleware/verifyToken.js';
import { withRole } from '../middleware/authorize.js';
import { attachTenantClient } from '../middleware/tenantManager.js';
import express from 'express';

const router = express.Router();

router.use(attachTenantClient);
router.post('/new', verifyToken, withRole('admin', 'teacher'), createParent);
router.put('/edit/:id', verifyToken, withRole('admin', 'teacher'), editParent);
router.delete('/delete/:id', verifyToken, withRole('admin', 'teacher'), deleteParent);
router.get('/all', verifyToken, withRole('admin', 'teacher'), getAllParents);
router.get('/get/:id', verifyToken, withRole('admin', 'teacher'), getParentById);
router.get('/search', verifyToken, withRole('admin', 'teacher'), searchParents);


export default router;
