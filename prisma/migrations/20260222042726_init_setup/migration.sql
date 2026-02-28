-- CreateTable
CREATE TABLE `User` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `role` ENUM('ADMIN', 'USER') NOT NULL DEFAULT 'USER',
    `householdId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `User_email_key`(`email`),
    UNIQUE INDEX `User_householdId_key`(`householdId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Household` (
    `id` VARCHAR(191) NOT NULL,
    `fullName` VARCHAR(191) NOT NULL,
    `nik` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(191) NOT NULL,
    `dateOfBirth` DATETIME(3) NOT NULL,
    `religion` ENUM('ISLAM', 'KRISTEN', 'HINDU', 'BUDHA') NOT NULL DEFAULT 'ISLAM',
    `occupation` ENUM('PNS', 'PENS_PNS', 'SWASTA', 'PENS_SWASTA', 'GURU', 'PELAJAR', 'POLISI', 'TENTARA', 'TIDAK_BEKERJA') NOT NULL DEFAULT 'TIDAK_BEKERJA',
    `bloodType` ENUM('AB', 'A', 'B', 'O') NOT NULL DEFAULT 'A',
    `maritalStatus` ENUM('MENIKAH', 'BELUM_MENIKAH', 'JANDA', 'DUDA') NOT NULL DEFAULT 'BELUM_MENIKAH',
    `street` VARCHAR(191) NOT NULL,
    `block` VARCHAR(191) NOT NULL,
    `houseNumber` VARCHAR(191) NOT NULL,
    `isAddressSameAsKTP` BOOLEAN NOT NULL DEFAULT true,
    `ktpAddress` VARCHAR(191) NULL,
    `houseOwnershipStatus` ENUM('MILIK_SENDIRI', 'SEWA', 'KONTRAK') NOT NULL DEFAULT 'MILIK_SENDIRI',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Household_nik_key`(`nik`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `FamilyMember` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `nik` VARCHAR(191) NOT NULL,
    `relation` ENUM('KEPALA_KELUARGA', 'SUAMI', 'ISTRI', 'ANAK', 'ORANG_TUA', 'MERTUA', 'SAUDARA', 'CUCU', 'FAMILI_LAIN') NOT NULL,
    `dateOfBirth` DATETIME(3) NOT NULL,
    `dateOfDeath` DATETIME(3) NULL,
    `religion` ENUM('ISLAM', 'KRISTEN', 'HINDU', 'BUDHA') NOT NULL DEFAULT 'ISLAM',
    `occupation` ENUM('PNS', 'PENS_PNS', 'SWASTA', 'PENS_SWASTA', 'GURU', 'PELAJAR', 'POLISI', 'TENTARA', 'TIDAK_BEKERJA') NOT NULL DEFAULT 'TIDAK_BEKERJA',
    `bloodType` ENUM('AB', 'A', 'B', 'O') NOT NULL DEFAULT 'A',
    `maritalStatus` ENUM('MENIKAH', 'BELUM_MENIKAH', 'JANDA', 'DUDA') NOT NULL DEFAULT 'BELUM_MENIKAH',
    `isInKK` BOOLEAN NOT NULL DEFAULT true,
    `householdId` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `NumpangKK` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `nik` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(191) NOT NULL,
    `dateOfBirth` DATETIME(3) NOT NULL,
    `religion` ENUM('ISLAM', 'KRISTEN', 'HINDU', 'BUDHA') NOT NULL DEFAULT 'ISLAM',
    `occupation` ENUM('PNS', 'PENS_PNS', 'SWASTA', 'PENS_SWASTA', 'GURU', 'PELAJAR', 'POLISI', 'TENTARA', 'TIDAK_BEKERJA') NOT NULL DEFAULT 'TIDAK_BEKERJA',
    `bloodType` ENUM('AB', 'A', 'B', 'O') NOT NULL DEFAULT 'A',
    `maritalStatus` ENUM('MENIKAH', 'BELUM_MENIKAH', 'JANDA', 'DUDA') NOT NULL DEFAULT 'BELUM_MENIKAH',
    `householdId` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `User` ADD CONSTRAINT `User_householdId_fkey` FOREIGN KEY (`householdId`) REFERENCES `Household`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `FamilyMember` ADD CONSTRAINT `FamilyMember_householdId_fkey` FOREIGN KEY (`householdId`) REFERENCES `Household`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `NumpangKK` ADD CONSTRAINT `NumpangKK_householdId_fkey` FOREIGN KEY (`householdId`) REFERENCES `Household`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
