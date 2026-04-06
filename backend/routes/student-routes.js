import express from 'express';
import {
  getStudent,
  removeStudent,
  getAllStudents,
  updateStudent,
  addStudent,
  fetchFeePaymentInfo,
  getStudentOptions
} from '../helpers/student.helper.js';

import verifyToken from '../middleware/verifyToken.js';
import { withRole } from '../middleware/authorize.js';
import { attachTenantClient } from '../middleware/tenantManager.js';

const router = express.Router();


router.use(attachTenantClient)

router.get('/get/:admno',  verifyToken,  withRole('admin', 'teacher'),  getStudent);

router.get('/get/allStudents',  verifyToken,  withRole('admin', 'teacher'),  getAllStudents);

router.get('/meta/options', verifyToken, withRole('admin', 'teacher'), getStudentOptions);

router.post('/new/student',  verifyToken,  withRole('admin'),  addStudent);

router.put('/update/:admno',  verifyToken,  withRole('admin', 'teacher'),  updateStudent);

router.put('/delete-student/:admno', verifyToken, withRole('admin'), removeStudent);

// TODO: routes for student fees etc.
router.get('/students/fees', verifyToken, withRole('admin'), fetchFeePaymentInfo);

export default router;
