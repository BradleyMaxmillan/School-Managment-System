-- CreateTable
CREATE TABLE "School" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "dbFile" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "SuperUser" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "email" TEXT NOT NULL,
    "code" TEXT,
    "verified" BOOLEAN NOT NULL DEFAULT false
);

-- CreateTable
CREATE TABLE "Announcement" (
    "event_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "event_name" TEXT NOT NULL,
    "event_description" TEXT NOT NULL,
    "event_participants" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Actor" (
    "actor_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "actor_name" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Parent" (
    "parent_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "full_name" TEXT NOT NULL,
    "contact" TEXT NOT NULL,
    "email" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Class" (
    "class_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "class_name" TEXT NOT NULL,
    "stream_id" INTEGER NOT NULL,
    "teacher_id" INTEGER NOT NULL,
    CONSTRAINT "Class_stream_id_fkey" FOREIGN KEY ("stream_id") REFERENCES "Stream" ("stream_id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Class_teacher_id_fkey" FOREIGN KEY ("teacher_id") REFERENCES "Teacher" ("staff_id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Stream" (
    "stream_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "stream_identity" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Timetable" (
    "schedule_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "class_id" INTEGER NOT NULL,
    "event_id" INTEGER NOT NULL,
    "time" DATETIME NOT NULL,
    "timetable_expiry" DATETIME NOT NULL,
    CONSTRAINT "Timetable_class_id_fkey" FOREIGN KEY ("class_id") REFERENCES "Class" ("class_id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Timetable_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "Announcement" ("event_id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Staff" (
    "staff_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "full_name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "staff_category_id" INTEGER NOT NULL,
    "privilege_id" INTEGER NOT NULL,
    CONSTRAINT "Staff_staff_category_id_fkey" FOREIGN KEY ("staff_category_id") REFERENCES "StaffCategory" ("staff_category_id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Staff_privilege_id_fkey" FOREIGN KEY ("privilege_id") REFERENCES "Privilege" ("privilege_id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Privilege" (
    "privilege_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "privilege_name" TEXT NOT NULL,
    "actor_id" INTEGER NOT NULL,
    CONSTRAINT "Privilege_actor_id_fkey" FOREIGN KEY ("actor_id") REFERENCES "Actor" ("actor_id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "StaffCategory" (
    "staff_category_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "category_name" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Teacher" (
    "staff_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "role" TEXT NOT NULL,
    "subject_ids" TEXT NOT NULL,
    CONSTRAINT "Teacher_staff_id_fkey" FOREIGN KEY ("staff_id") REFERENCES "Staff" ("staff_id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Student" (
    "admission_number" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "clerk_user_id" TEXT,
    "full_name" TEXT NOT NULL,
    "class_id" INTEGER NOT NULL,
    "subject_id" INTEGER NOT NULL,
    "parent_id" INTEGER NOT NULL,
    CONSTRAINT "Student_class_id_fkey" FOREIGN KEY ("class_id") REFERENCES "Class" ("class_id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Student_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "Subject" ("subject_id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Student_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "Parent" ("parent_id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "StudentFee" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "admission_number" INTEGER NOT NULL,
    "staff_id" INTEGER NOT NULL,
    "total_amount" DECIMAL NOT NULL,
    "balance" DECIMAL NOT NULL,
    "perdon" BOOLEAN NOT NULL,
    CONSTRAINT "StudentFee_admission_number_fkey" FOREIGN KEY ("admission_number") REFERENCES "Student" ("admission_number") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "StudentFee_staff_id_fkey" FOREIGN KEY ("staff_id") REFERENCES "Teacher" ("staff_id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "StudentAcademic" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "class_id" INTEGER NOT NULL,
    "admission_number" INTEGER NOT NULL,
    CONSTRAINT "StudentAcademic_admission_number_fkey" FOREIGN KEY ("admission_number") REFERENCES "Student" ("admission_number") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "StudentAcademic_class_id_fkey" FOREIGN KEY ("class_id") REFERENCES "Class" ("class_id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Subject" (
    "subject_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "subject_code" TEXT NOT NULL,
    "subject_name" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Exam" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "subject_id" INTEGER NOT NULL,
    "class_id" INTEGER NOT NULL,
    "score_onject" TEXT NOT NULL,
    "exam_category_id" INTEGER NOT NULL,
    "grading_preset_id" INTEGER NOT NULL,
    CONSTRAINT "Exam_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "Subject" ("subject_id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Exam_class_id_fkey" FOREIGN KEY ("class_id") REFERENCES "Class" ("class_id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Exam_exam_category_id_fkey" FOREIGN KEY ("exam_category_id") REFERENCES "ExamCategory" ("exam_category_id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Exam_grading_preset_id_fkey" FOREIGN KEY ("grading_preset_id") REFERENCES "GradingPreset" ("grading_preset_id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ExamCategory" (
    "exam_category_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "exam_category_name" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "GradingPreset" (
    "grading_preset_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "grading_preset_object" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "School_email_key" ON "School"("email");

-- CreateIndex
CREATE UNIQUE INDEX "School_dbFile_key" ON "School"("dbFile");

-- CreateIndex
CREATE UNIQUE INDEX "SuperUser_email_key" ON "SuperUser"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Staff_email_key" ON "Staff"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Student_clerk_user_id_key" ON "Student"("clerk_user_id");
