import express from 'express';
import verifyToken from '../middleware/verifyToken.js';
import { withRole } from '../middleware/authorize.js';
import { attachTenantClient } from '../middleware/tenantManager.js';
import { getStudentOptions } from '../helpers/student.helper.js';

const router = express.Router();

router.use(attachTenantClient);
router.get('/options', verifyToken, withRole('admin', 'teacher'), getStudentOptions);

export default router;
