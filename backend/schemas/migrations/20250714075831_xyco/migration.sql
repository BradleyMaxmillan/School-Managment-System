-- CreateTable
CREATE TABLE "PaymentModel" (
    "paymentMID" TEXT NOT NULL PRIMARY KEY,
    "paymentOption" TEXT NOT NULL,
    "paymentAccount" TEXT NOT NULL,
    "schoolId" INTEGER NOT NULL,
    CONSTRAINT "PaymentModel_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
