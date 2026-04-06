const parseAdmissionNumber = (value) => Number.parseInt(String(value || '').replace(/[^\d]/g, ''), 10);

export const getStudent = async (req, res) => {
  const db = req.db;
  const admissionNumber = parseAdmissionNumber(req.params.admno);
  if (!admissionNumber) {
    return res.status(400).json({ error: 'Admission number is required' });
  }

  try {
    const student = await db.student.findUnique({
      where: { admission_number: admissionNumber },
      include: { class: true, subject: true, parent: true },
    });

    if (!student) {
      return res.status(404).json({ error: `No student found with ADM ${req.params.admno}` });
    }

    return res.json({ student });
  } catch (error) {
    console.error('Failed to get student:', error);
    return res.status(500).json({ error: 'Server error while fetching student' });
  }
};

export const getAllStudents = async (req, res) => {
  const db = req.db;
  try {
    const students = await db.student.findMany({
      include: { class: true, subject: true, parent: true },
      orderBy: { admission_number: 'asc' },
    });
    return res.json(students);
  } catch (error) {
    console.error('Failed to fetch students:', error);
    return res.status(500).json({ error: 'Failed to fetch students' });
  }
};

export const addStudent = async (req, res) => {
  const db = req.db;
  const admissionNumber = parseAdmissionNumber(req.body.admno);
  const fullName = String(req.body.full_name || '').trim();
  const classId = Number.parseInt(req.body.class_id, 10);
  const subjectId = Number.parseInt(req.body.subject_id, 10);
  const parentId = Number.parseInt(req.body.parent_id, 10);

  if (!admissionNumber || !fullName || !classId || !subjectId || !parentId) {
    return res.status(400).json({ error: 'Admission number, name, class, subject and parent are required.' });
  }

  try {
    const existingStudent = await db.student.findUnique({
      where: { admission_number: admissionNumber },
    });
    if (existingStudent) {
      return res.status(409).json({ error: `Student with ADM ${admissionNumber} already exists.` });
    }

    const student = await db.student.create({
      data: {
        admission_number: admissionNumber,
        full_name: fullName,
        class_id: classId,
        subject_id: subjectId,
        parent_id: parentId,
      },
    });

    return res.status(201).json({ message: 'Student created', student });
  } catch (error) {
    console.error('Error creating student:', error);
    return res.status(500).json({ error: 'Failed to add student' });
  }
};

export const updateStudent = async (req, res) => {
  const db = req.db;
  const admissionNumber = parseAdmissionNumber(req.params.admno);
  if (!admissionNumber) {
    return res.status(400).json({ error: 'Admission number is required' });
  }

  const updates = {};
  if (req.body.full_name !== undefined) updates.full_name = String(req.body.full_name).trim();
  if (req.body.class_id !== undefined) updates.class_id = Number.parseInt(req.body.class_id, 10);
  if (req.body.subject_id !== undefined) updates.subject_id = Number.parseInt(req.body.subject_id, 10);
  if (req.body.parent_id !== undefined) updates.parent_id = Number.parseInt(req.body.parent_id, 10);

  try {
    const existing = await db.student.findUnique({ where: { admission_number: admissionNumber } });
    if (!existing) {
      return res.status(404).json({ error: `Student with ADM ${req.params.admno} not found` });
    }

    const updatedStudent = await db.student.update({
      where: { admission_number: admissionNumber },
      data: updates,
    });

    return res.json({ message: 'Student updated successfully', student: updatedStudent });
  } catch (error) {
    console.error('Error updating student:', error);
    return res.status(500).json({ error: 'Server error while updating student' });
  }
};

export const removeStudent = async (req, res) => {
  const db = req.db;
  const admissionNumber = parseAdmissionNumber(req.params.admno);
  if (!admissionNumber) {
    return res.status(400).json({ error: 'Admission number is required' });
  }

  try {
    const existing = await db.student.findUnique({ where: { admission_number: admissionNumber } });
    if (!existing) {
      return res.status(404).json({ error: `No student found with ADM ${req.params.admno}` });
    }

    await db.student.delete({ where: { admission_number: admissionNumber } });
    return res.json({ message: `Student ADM ${admissionNumber} removed successfully` });
  } catch (error) {
    console.error('Error removing student:', error);
    return res.status(500).json({ error: 'Server error while removing student' });
  }
};

export const fetchFeePaymentInfo = async (req, res) => {
  return res.status(501).json({ error: 'Not implemented yet' });
};

export const getStudentOptions = async (req, res) => {
  const db = req.db;
  try {
    const [classes, subjects, parents] = await Promise.all([
      db.class.findMany({
        select: { class_id: true, class_name: true },
        orderBy: { class_name: 'asc' },
      }),
      db.subject.findMany({
        select: { subject_id: true, subject_name: true, subject_code: true },
        orderBy: { subject_name: 'asc' },
      }),
      db.parent.findMany({
        select: { parent_id: true, full_name: true, contact: true },
        orderBy: { full_name: 'asc' },
      }),
    ]);

    return res.json({ classes, subjects, parents });
  } catch (error) {
    console.error('Failed to fetch student options:', error);
    return res.status(500).json({ error: 'Failed to fetch options' });
  }
};
