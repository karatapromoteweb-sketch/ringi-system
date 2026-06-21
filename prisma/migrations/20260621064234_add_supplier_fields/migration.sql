-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Ringi" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "no" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "purpose" TEXT NOT NULL DEFAULT '',
    "supplier" TEXT NOT NULL DEFAULT '',
    "supplierUrl" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'draft',
    "totalAmount" INTEGER NOT NULL DEFAULT 0,
    "purchaseAmount" INTEGER NOT NULL DEFAULT 0,
    "billingAmount" INTEGER NOT NULL DEFAULT 0,
    "grossMargin" REAL NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "applicantId" TEXT NOT NULL,
    CONSTRAINT "Ringi_applicantId_fkey" FOREIGN KEY ("applicantId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Ringi" ("applicantId", "billingAmount", "createdAt", "grossMargin", "id", "no", "purchaseAmount", "purpose", "status", "title", "totalAmount", "updatedAt") SELECT "applicantId", "billingAmount", "createdAt", "grossMargin", "id", "no", "purchaseAmount", "purpose", "status", "title", "totalAmount", "updatedAt" FROM "Ringi";
DROP TABLE "Ringi";
ALTER TABLE "new_Ringi" RENAME TO "Ringi";
CREATE UNIQUE INDEX "Ringi_no_key" ON "Ringi"("no");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
