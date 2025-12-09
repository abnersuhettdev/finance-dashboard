-- CreateTable
CREATE TABLE `users` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NULL,
    `password` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `overview` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `totalCash` DOUBLE NOT NULL,
    `expenses` DOUBLE NOT NULL,
    `retainedBalance` DOUBLE NOT NULL,
    `availableBalance` DOUBLE NOT NULL,
    `month` INTEGER NOT NULL,
    `year` INTEGER NOT NULL,

    UNIQUE INDEX `overview_id_key`(`id`),
    UNIQUE INDEX `overview_month_year_key`(`month`, `year`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `statements` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `date` DATETIME(3) NOT NULL,
    `value` DOUBLE NOT NULL,
    `description` VARCHAR(191) NOT NULL,
    `bankAccount` ENUM('SIMPLE_ACCOUNT', 'PORTAO3') NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `sections` JSON NULL,
    `categories` JSON NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sales` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `transactionId` VARCHAR(191) NOT NULL,
    `saleValue` DOUBLE NOT NULL,
    `feesValue` DOUBLE NOT NULL,
    `producerComission` DOUBLE NOT NULL,
    `coProducerComission` DOUBLE NOT NULL,
    `affiliatedComission` DOUBLE NOT NULL,
    `netValue` DOUBLE NOT NULL,
    `status` ENUM('PAID', 'REIMBURSED', 'CHARGEBACK') NOT NULL,
    `returnedValue` DOUBLE NOT NULL DEFAULT 0,
    `platformId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `sales_id_key`(`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `categories` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `type` ENUM('ALL', 'GREATER_THAN', 'LESS_THAN', 'EQUAL') NOT NULL,
    `value` DOUBLE NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `category_patterns` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `categoryId` INTEGER NOT NULL,
    `pattern` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `platforms` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `key` VARCHAR(191) NOT NULL,
    `label` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `fees` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `type` ENUM('FIXED', 'PERCENTAGE') NOT NULL,
    `value` DOUBLE NOT NULL,
    `offer` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sections` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `dre` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `managementRoas` DOUBLE NOT NULL,
    `totalMonthlyRevenue` DOUBLE NULL,
    `servicesRevenue` DOUBLE NULL,
    `productsRevenue` DOUBLE NULL,
    `membershipsRevenue` DOUBLE NULL,
    `deductions` DOUBLE NULL,
    `totalReimbursements` DOUBLE NULL,
    `reimbursementsByPlatform` JSON NULL,
    `totalChargebacks` DOUBLE NULL,
    `chargebacksByPlatform` JSON NULL,
    `totalCommissions` DOUBLE NULL,
    `coProducerCommissions` DOUBLE NULL,
    `affiliatedCommissions` DOUBLE NULL,
    `totalGatewayFee` DOUBLE NULL,
    `gatewayFeesByPlatform` JSON NULL,
    `comissions` DOUBLE NULL,
    `cmv` DOUBLE NULL,
    `netRevenue` DOUBLE NULL,
    `totalCosts` DOUBLE NULL,
    `costsByCategory` JSON NULL,
    `categoryExpenses` DOUBLE NULL,
    `expensesByCategory` JSON NULL,
    `grossProfit` DOUBLE NULL,
    `grossProfitMargin` DOUBLE NULL,
    `ebit` DOUBLE NULL,
    `ebitMargin` DOUBLE NULL,
    `revenueAndFinancialExpense` DOUBLE NULL,
    `financialRevenue` DOUBLE NULL,
    `reversal` DOUBLE NULL,
    `financialExpense` DOUBLE NULL,
    `netProfit` DOUBLE NULL,
    `netProfitMargin` DOUBLE NULL,
    `profitSharing` DOUBLE NULL,
    `netProfitAfterSharing` DOUBLE NULL,
    `netProfitAfterSharingMargin` DOUBLE NULL,
    `month` INTEGER NOT NULL,
    `year` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `_SectionsCategories` (
    `A` INTEGER NOT NULL,
    `B` INTEGER NOT NULL,

    UNIQUE INDEX `_SectionsCategories_AB_unique`(`A`, `B`),
    INDEX `_SectionsCategories_B_index`(`B`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `_PlatformFees` (
    `A` INTEGER NOT NULL,
    `B` INTEGER NOT NULL,

    UNIQUE INDEX `_PlatformFees_AB_unique`(`A`, `B`),
    INDEX `_PlatformFees_B_index`(`B`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `sales` ADD CONSTRAINT `sales_platformId_fkey` FOREIGN KEY (`platformId`) REFERENCES `platforms`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `category_patterns` ADD CONSTRAINT `category_patterns_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `categories`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_SectionsCategories` ADD CONSTRAINT `_SectionsCategories_A_fkey` FOREIGN KEY (`A`) REFERENCES `categories`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_SectionsCategories` ADD CONSTRAINT `_SectionsCategories_B_fkey` FOREIGN KEY (`B`) REFERENCES `sections`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_PlatformFees` ADD CONSTRAINT `_PlatformFees_A_fkey` FOREIGN KEY (`A`) REFERENCES `fees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_PlatformFees` ADD CONSTRAINT `_PlatformFees_B_fkey` FOREIGN KEY (`B`) REFERENCES `platforms`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
