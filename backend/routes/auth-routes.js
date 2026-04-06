import express from 'express';
import { register, login, registerSuperUser, verifySuperUserCode, getSession } from '../helpers/auth.helper.js';
import { withRole } from '../middleware/authorize.js';
import verifyToken from '../middleware/verifyToken.js';
import { attachTenantClient } from '../middleware/tenantManager.js';

const router = express.Router();

router.post('/login', login);
router.get('/me', verifyToken, getSession);
router.post('/register', verifyToken, withRole('admin', 'super'), attachTenantClient, register);
router.post('/rec-super', registerSuperUser);
router.post('/super/verify-code', verifySuperUserCode);

export default router;
