import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { sendEmail } from '../utils/mailer.js';
import { getTenantClient } from '../utils/tenant.db.js';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';

function sanitizeRole(value) {
  return String(value || '').trim().toLowerCase();
}

function setAuthCookie(res, payload) {
  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  res.cookie('accessToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60,
  });
}

function getTenantDb(req, role) {
  if (role === 'super') {
    return null;
  }

  if (req.db) {
    return req.db;
  }

  const tenantName = req.headers.tenant;
  if (!tenantName) {
    return null;
  }

  return getTenantClient(tenantName);
}

export const login = async (req, res) => {
  const role = sanitizeRole(req.body.role);

  if (!role) {
    return res.status(400).json({ error: 'Role is required' });
  }

  if (role === 'super') {
    const email = String(req.body.email || '').trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    try {
      const superUser = await prisma.superUser.findUnique({ where: { email } });
      if (!superUser) {
        return res.status(404).json({ error: 'Super user not found' });
      }

      const code = Math.floor(100000 + Math.random() * 900000).toString();
      await prisma.superUser.update({
        where: { email },
        data: {
          code,
          codeIssuedAt: new Date(),
        },
      });

      await sendEmail({
        to: email,
        subject: 'Your login verification code',
        text: `Your verification code is ${code}. It expires in 5 minutes.`,
      });

      return res.json({ message: 'Verification code sent', requiresCode: true });
    } catch (error) {
      console.error('Super login error:', error);
      return res.status(500).json({ error: 'Server error during super login' });
    }
  }

  const db = getTenantDb(req, role);
  if (!db) {
    return res.status(400).json({ error: 'Missing tenant name in headers' });
  }

  try {
    if (role === 'student') {
      const admissionNumber = Number.parseInt(String(req.body.admno || '').replace(/[^\d]/g, ''), 10);
      if (!admissionNumber) {
        return res.status(400).json({ error: 'Valid admission number is required' });
      }

      const student = await db.student.findUnique({ where: { admission_number: admissionNumber } });
      if (!student) {
        return res.status(401).json({ error: 'Invalid admission number' });
      }

      setAuthCookie(res, {
        id: student.admission_number,
        name: student.full_name,
        email: null,
        role: 'student',
      });

      return res.json({
        message: 'Login successful',
        role: 'student',
        user: { id: student.admission_number, full_name: student.full_name, email: null },
      });
    }

    if (role === 'teacher' || role === 'admin') {
      const email = String(req.body.email || '').trim().toLowerCase();
      const password = String(req.body.password || '');

      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
      }

      const staff = await db.staff.findUnique({
        where: { email },
        include: { teacher: true },
      });

      if (!staff) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const passwordMatches = await bcrypt.compare(password, staff.password);
      if (!passwordMatches) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const resolvedRole = staff.teacher ? 'teacher' : 'admin';
      if (role !== resolvedRole) {
        return res.status(403).json({ error: `Account is ${resolvedRole}, not ${role}` });
      }

      setAuthCookie(res, {
        id: staff.staff_id,
        name: staff.full_name,
        email: staff.email,
        role: resolvedRole,
      });

      return res.json({
        message: 'Login successful',
        role: resolvedRole,
        user: { id: staff.staff_id, full_name: staff.full_name, email: staff.email },
      });
    }

    return res.status(400).json({ error: 'Unsupported role' });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Server error during login' });
  }
};

export const verifySuperUserCode = async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const code = String(req.body.code || '').trim();

  if (!email || !code) {
    return res.status(400).json({ error: 'Email and code are required' });
  }

  try {
    const superUser = await prisma.superUser.findUnique({ where: { email } });
    if (!superUser || superUser.code !== code || !superUser.codeIssuedAt) {
      return res.status(401).json({ error: 'Invalid verification code' });
    }

    const ageMs = Date.now() - new Date(superUser.codeIssuedAt).getTime();
    if (ageMs > 1000 * 60 * 5) {
      return res.status(401).json({ error: 'Verification code expired' });
    }

    await prisma.superUser.update({
      where: { email },
      data: { verified: true, code: null, codeIssuedAt: null },
    });

    setAuthCookie(res, {
      id: superUser.id,
      name: superUser.email,
      email: superUser.email,
      role: 'super',
    });

    return res.json({ message: 'Login successful', role: 'super', user: { id: superUser.id, email: superUser.email } });
  } catch (error) {
    console.error('Super verify error:', error);
    return res.status(500).json({ error: 'Server error during verification' });
  }
};

export const registerSuperUser = async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  try {
    const existing = await prisma.superUser.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'Email already registered as super user' });
    }

    const superUser = await prisma.superUser.create({
      data: { email, verified: false },
    });

    return res.status(201).json({ message: 'Super user registered', user: superUser });
  } catch (error) {
    console.error('Super user registration error:', error);
    return res.status(500).json({ error: 'Server error during registration' });
  }
};

export const register = async (req, res) => {
  const db = req.db;
  if (!db) {
    return res.status(400).json({ error: 'Missing tenant database' });
  }

  const role = sanitizeRole(req.body.role);
  const fullName = String(req.body.full_name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const staffCategoryId = Number.parseInt(req.body.staff_category_id, 10);
  const privilegeId = Number.parseInt(req.body.privilege_id, 10);
  const subjectIds = String(req.body.subject_ids || '');

  if (!fullName || !email || !password || !staffCategoryId || !privilegeId || !role) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  if (role !== 'admin' && role !== 'teacher') {
    return res.status(400).json({ error: 'Role must be admin or teacher' });
  }

  try {
    const existing = await db.staff.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'A user with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const staff = await db.staff.create({
      data: {
        full_name: fullName,
        email,
        password: hashedPassword,
        staff_category_id: staffCategoryId,
        privilege_id: privilegeId,
      },
    });

    if (role === 'teacher') {
      await db.teacher.create({
        data: {
          staff_id: staff.staff_id,
          role: 'teacher',
          subject_ids: subjectIds,
        },
      });
    }

    return res.status(201).json({
      message: `${role} registered successfully`,
      staff: { id: staff.staff_id, full_name: staff.full_name, email: staff.email },
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ error: 'Server error during registration' });
  }
};

export const getSession = (req, res) => {
  return res.json({
    user: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email || null,
      role: req.user.role,
    },
  });
};
