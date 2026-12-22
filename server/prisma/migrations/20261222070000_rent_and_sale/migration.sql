-- Existing rows were priced for sale; new rows are given 'rent' by the schema default.
ALTER TABLE "Property" ADD COLUMN "listingType" TEXT NOT NULL DEFAULT 'rent';
ALTER TABLE "Property" ADD COLUMN "deposit" REAL;
ALTER TABLE "Property" ADD COLUMN "maintenance" REAL;
ALTER TABLE "Property" ADD COLUMN "furnishing" TEXT;
ALTER TABLE "Property" ADD COLUMN "availableFrom" TEXT;
UPDATE "Property" SET "listingType" = 'sale';
