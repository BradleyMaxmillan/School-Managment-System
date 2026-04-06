import { createStaff, editStaff, deleteStaff, getAllStaff, getStaffById, searchStaff } from '../helpers/staff.helper.js';
import verifyToken from '../middleware/verifyToken.js';
import { withRole } from '../middleware/authorize.js';
import { attachTenantClient } from '../middleware/tenantManager.js';
import express from 'express';


const router = express.Router();

router.use(attachTenantClient);
router.post('/new', verifyToken, withRole('admin', 'teacher'), createStaff);
router.put('/edit/:id', verifyToken, withRole('admin', 'teacher'), editStaff);
router.delete('/delete/:id', verifyToken, withRole('admin', 'teacher'), deleteStaff);
router.get('/all', verifyToken, withRole('admin', 'teacher'), getAllStaff);
router.get('/get/:id', verifyToken, withRole('admin', 'teacher'), getStaffById);
router.get('/search', verifyToken, withRole('admin', 'teacher'), searchStaff);

export default router;
