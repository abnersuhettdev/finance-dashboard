-- AlterTable
ALTER TABLE `overview` ADD COLUMN `expectedBalance` DOUBLE NULL;

-- AlterTable
ALTER TABLE `platforms` ADD COLUMN `daysAmount` INTEGER NULL,
    ADD COLUMN `onlyBusinessDays` BOOLEAN NULL,
    ADD COLUMN `retentionActive` BOOLEAN NULL,
    ADD COLUMN `updatedAt` DATETIME(3) NULL;

-- AlterTable
ALTER TABLE `sales` ADD COLUMN `releaseAt` DATETIME(3) NULL,
    ADD COLUMN `retentionActiveAtSale` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `retentionBusinessDaysAtSale` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `retentionDaysAtSale` INTEGER NOT NULL DEFAULT 0;

-- CreateIndex
CREATE INDEX `sales_retentionActiveAtSale_status_createdAt_idx` ON `sales`(`retentionActiveAtSale`, `status`, `createdAt`);

-- CreateIndex
CREATE INDEX `sales_retentionActiveAtSale_status_releaseAt_idx` ON `sales`(`retentionActiveAtSale`, `status`, `releaseAt`);
