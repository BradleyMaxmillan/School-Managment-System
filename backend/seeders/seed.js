import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  // 1. SuperUser
  await prisma.superUser.create({
    data: {
      email: 'superuser@example.com',
      code: '123456',
      verified: true,
    },
  });

  // 2. School
  await prisma.school.create({
    data: {
      email: 'school@example.com',
      password: 'securepass',
      dbFile: 'tenant_school_alpha.db',
    },
  });

  // 3. Streams
  const stream1 = await prisma.stream.create({
    data: {
      stream_identity: 'A',
    },
  });

  // 4. Actor & Privilege
  const actor = await prisma.actor.create({
    data: {
      actor_name: 'Admin',
    },
  });

  const privilege = await prisma.privilege.create({
    data: {
      privilege_name: 'Full Access',
      actor_id: actor.actor_id,
    },
  });

  // 5. Staff Category
  const category = await prisma.staffCategory.create({
    data: {
      category_name: 'Senior Teacher',
    },
  });

  // 6. Staff & Teacher
  const staff = await prisma.staff.create({
    data: {
      full_name: 'John Doe',
      email: 'john@school.com',
      password: 'john123',
      staff_category_id: category.staff_category_id,
      privilege_id: privilege.privilege_id,
    },
  });

  const teacher = await prisma.teacher.create({
    data: {
      staff_id: staff.staff_id,
      role: 'Class Teacher',
      subject_ids: '1,2',
    },
  });

  // 7. Subjects
  const math = await prisma.subject.create({
    data: {
      subject_id: 1,
      subject_code: 'MATH101',
      subject_name: 'Mathematics',
    },
  });

  const eng = await prisma.subject.create({
    data: {
      subject_id: 2,
      subject_code: 'ENG101',
      subject_name: 'English',
    },
  });

  // 8. Class
  const classA = await prisma.class.create({
    data: {
      class_id: 101,
      class_name: 'Grade 6',
      stream_id: stream1.stream_id,
      teacher_id: teacher.staff_id,
    },
  });

  // 9. Parent
  const parent = await prisma.parent.create({
    data: {
      parent_id: 1,
      full_name: 'Mary Jane',
      contact: '+254700000000',
      email: 'parent@example.com',
    },
  });

  // 10. Student
  const student = await prisma.student.create({
    data: {
      admission_number: 3001,
      full_name: 'Brian Ouko',
      class_id: classA.class_id,
      subject_id: math.subject_id,
      parent_id: parent.parent_id,
    },
  });

  // 11. Exam Category & Grading Preset
  const examCategory = await prisma.examCategory.create({
    data: {
      exam_category_id: 1,
      exam_category_name: 'Midterm',
    },
  });

  const gradingPreset = await prisma.gradingPreset.create({
    data: {
      grading_preset_id: 1,
      grading_preset_object: 'A:90-100,B:80-89,C:70-79,D:60-69,F:<60',
    },
  });

  // 12. Exam
  await prisma.exam.create({
    data: {
      subject_id: math.subject_id,
      class_id: classA.class_id,
      score_onject: '{"score": 85}',
      exam_category_id: examCategory.exam_category_id,
      grading_preset_id: gradingPreset.grading_preset_id,
    },
  });

  // 13. Student Academic
  await prisma.studentAcademic.create({
    data: {
      class_id: classA.class_id,
      admission_number: student.admission_number,
    },
  });

  // 14. Student Fee
  await prisma.studentFee.create({
    data: {
      admission_number: student.admission_number,
      staff_id: teacher.staff_id,
      total_amount: 5000,
      balance: 1500,
      perdon: false,
    },
  });

  // 15. Announcement + Timetable
  const announcement = await prisma.announcement.create({
    data: {
      event_id: 1,
      event_name: 'Sports Day',
      event_description: 'Annual inter-class sports competition.',
      event_participants: 'All students',
    },
  });

  await prisma.timetable.create({
    data: {
      schedule_id: 1,
      class_id: classA.class_id,
      event_id: announcement.event_id,
      time: new Date(Date.now() + 2 * 86400000),
      timetable_expiry: new Date(Date.now() + 7 * 86400000),
    },
  });

  console.log('✅ Seeded successfully');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
// This script seeds the database with initial data for testing and development purposes.