import bcrypt from 'bcryptjs';

const parseIntField = (value) => Number.parseInt(value, 10);

export const createStaff = async (req, res) => {
  const db = req.db;
  const fullName = String(req.body.full_name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const role = String(req.body.role || 'admin').trim().toLowerCase();
  const staffCategoryId = parseIntField(req.body.staff_category_id);
  const privilegeId = parseIntField(req.body.privilege_id);
  const subjectIds = String(req.body.subject_ids || '');

  if (!fullName || !email || !password || !staffCategoryId || !privilegeId) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const existing = await db.staff.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'Staff with this email already exists' });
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

    return res.status(201).json({ message: 'Staff created', staff });
  } catch (error) {
    console.error('Create staff error:', error);
    return res.status(500).json({ error: 'Server error while creating staff' });
  }
};

export const editStaff = async (req, res) => {
  const db = req.db;
  const staffId = parseIntField(req.params.id);
  if (!staffId) {
    return res.status(400).json({ error: 'Invalid staff ID' });
  }

  const updates = {};
  if (req.body.full_name !== undefined) updates.full_name = String(req.body.full_name).trim();
  if (req.body.email !== undefined) updates.email = String(req.body.email).trim().toLowerCase();
  if (req.body.staff_category_id !== undefined) updates.staff_category_id = parseIntField(req.body.staff_category_id);
  if (req.body.privilege_id !== undefined) updates.privilege_id = parseIntField(req.body.privilege_id);
  if (req.body.password) {
    updates.password = await bcrypt.hash(String(req.body.password), 10);
  }

  try {
    const existing = await db.staff.findUnique({ where: { staff_id: staffId }, include: { teacher: true } });
    if (!existing) {
      return res.status(404).json({ error: 'Staff not found' });
    }

    const updated = await db.staff.update({
      where: { staff_id: staffId },
      data: updates,
      include: { teacher: true, staff_category: true, privilege: true },
    });

    const requestedRole = String(req.body.role || '').trim().toLowerCase();
    if (requestedRole === 'teacher' && !existing.teacher) {
      await db.teacher.create({
        data: {
          staff_id: staffId,
          role: 'teacher',
          subject_ids: String(req.body.subject_ids || ''),
        },
      });
    }

    if (requestedRole === 'admin' && existing.teacher) {
      await db.teacher.delete({ where: { staff_id: staffId } });
    }

    if (existing.teacher && req.body.subject_ids !== undefined) {
      await db.teacher.update({
        where: { staff_id: staffId },
        data: { subject_ids: String(req.body.subject_ids || '') },
      });
    }

    return res.json({ message: 'Staff updated', staff: updated });
  } catch (error) {
    console.error('Edit staff error:', error);
    return res.status(500).json({ error: 'Server error while editing staff' });
  }
};

export const deleteStaff = async (req, res) => {
  const db = req.db;
  const staffId = parseIntField(req.params.id);
  if (!staffId) {
    return res.status(400).json({ error: 'Invalid staff ID' });
  }

  try {
    await db.$transaction(async (transaction) => {
      const teacher = await transaction.teacher.findUnique({ where: { staff_id: staffId } });
      if (teacher) {
        await transaction.teacher.delete({ where: { staff_id: staffId } });
      }
      await transaction.staff.delete({ where: { staff_id: staffId } });
    });

    return res.json({ message: 'Staff deleted' });
  } catch (error) {
    console.error('Delete staff error:', error);
    return res.status(500).json({ error: 'Server error while deleting staff' });
  }
};

export const getAllStaff = async (req, res) => {
  const db = req.db;
  try {
    const staffList = await db.staff.findMany({
      include: { teacher: true, staff_category: true, privilege: true },
      orderBy: { full_name: 'asc' },
    });
    return res.json(staffList);
  } catch (error) {
    console.error('Get all staff error:', error);
    return res.status(500).json({ error: 'Server error while fetching staff' });
  }
};

export const getStaffById = async (req, res) => {
  const db = req.db;
  const staffId = parseIntField(req.params.id);
  if (!staffId) {
    return res.status(400).json({ error: 'Invalid staff ID' });
  }

  try {
    const staff = await db.staff.findUnique({
      where: { staff_id: staffId },
      include: { teacher: true, staff_category: true, privilege: true },
    });
    if (!staff) {
      return res.status(404).json({ error: 'Staff not found' });
    }
    return res.json(staff);
  } catch (error) {
    console.error('Get staff by id error:', error);
    return res.status(500).json({ error: 'Server error while fetching staff' });
  }
};

export const searchStaff = async (req, res) => {
  const db = req.db;
  const name = String(req.query.name || '').trim();
  const email = String(req.query.email || '').trim();
  const role = String(req.query.role || '').trim().toLowerCase();

  const where = {};
  if (name) where.full_name = { contains: name };
  if (email) where.email = { contains: email };
  if (role === 'teacher') where.teacher = { isNot: null };
  if (role === 'admin') where.teacher = { is: null };

  try {
    const staffList = await db.staff.findMany({
      where,
      include: { teacher: true, staff_category: true, privilege: true },
      orderBy: { full_name: 'asc' },
    });
    return res.json(staffList);
  } catch (error) {
    console.error('Search staff error:', error);
    return res.status(500).json({ error: 'Server error while searching staff' });
  }
};
