/*
  Warnings:

  - A unique constraint covering the columns `[transactionId]` on the table `sales` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `statements` ADD COLUMN `isDuplicate` BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE UNIQUE INDEX `sales_transactionId_key` ON `sales`(`transactionId`);
