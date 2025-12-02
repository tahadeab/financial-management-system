CREATE TABLE `accounts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`nameAr` varchar(255) NOT NULL,
	`nameEn` varchar(255) NOT NULL,
	`type` enum('bank','cash','credit_card','wallet','other') NOT NULL,
	`initialBalance` int NOT NULL DEFAULT 0,
	`currentBalance` int NOT NULL DEFAULT 0,
	`currency` varchar(3) NOT NULL DEFAULT 'SAR',
	`isActive` boolean NOT NULL DEFAULT true,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `accounts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `auditLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`action` varchar(100) NOT NULL,
	`entityType` varchar(50) NOT NULL,
	`entityId` int,
	`oldValues` text,
	`newValues` text,
	`ipAddress` varchar(45),
	`userAgent` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `auditLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `budgets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`categoryId` int NOT NULL,
	`amount` int NOT NULL,
	`period` enum('monthly','quarterly','yearly') NOT NULL DEFAULT 'monthly',
	`startDate` datetime NOT NULL,
	`endDate` datetime,
	`alertThreshold` int DEFAULT 80,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `budgets_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `categories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`nameAr` varchar(255) NOT NULL,
	`nameEn` varchar(255) NOT NULL,
	`type` enum('expense','income') NOT NULL,
	`colorCode` varchar(7) NOT NULL DEFAULT '#3B82F6',
	`icon` varchar(50) NOT NULL DEFAULT 'folder',
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `categories_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `debtPayments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`debtId` int NOT NULL,
	`userId` int NOT NULL,
	`amount` int NOT NULL,
	`paymentDate` datetime NOT NULL,
	`paymentMethod` enum('cash','card','bank_transfer','check','other') NOT NULL,
	`referenceNumber` varchar(100),
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `debtPayments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `debts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`creditorNameAr` varchar(255) NOT NULL,
	`creditorNameEn` varchar(255) NOT NULL,
	`type` enum('payable','receivable') NOT NULL,
	`totalAmount` int NOT NULL,
	`paidAmount` int NOT NULL DEFAULT 0,
	`remainingAmount` int NOT NULL,
	`dueDate` datetime,
	`interestRate` int DEFAULT 0,
	`status` enum('pending','partial','paid','overdue','cancelled') NOT NULL DEFAULT 'pending',
	`description` text,
	`descriptionAr` text,
	`contactInfo` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `debts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `invoices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`invoiceNumber` varchar(100) NOT NULL,
	`vendorNameAr` varchar(255) NOT NULL,
	`vendorNameEn` varchar(255) NOT NULL,
	`invoiceDate` datetime NOT NULL,
	`dueDate` datetime,
	`totalAmount` int NOT NULL,
	`taxAmount` int DEFAULT 0,
	`discountAmount` int DEFAULT 0,
	`status` enum('draft','pending','approved','paid','rejected') NOT NULL DEFAULT 'pending',
	`fileUrl` text NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`fileType` varchar(20) NOT NULL,
	`description` text,
	`descriptionAr` text,
	`linkedTransactionId` int,
	`linkedDebtId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `invoices_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`language` enum('ar','en') NOT NULL DEFAULT 'ar',
	`theme` enum('light','dark','auto') NOT NULL DEFAULT 'auto',
	`currency` varchar(3) NOT NULL DEFAULT 'SAR',
	`dateFormat` varchar(20) NOT NULL DEFAULT 'DD/MM/YYYY',
	`timeFormat` varchar(20) NOT NULL DEFAULT 'HH:mm',
	`decimalPlaces` int NOT NULL DEFAULT 2,
	`notificationsEnabled` boolean NOT NULL DEFAULT true,
	`autoBackup` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `settings_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `transactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`accountId` int NOT NULL,
	`categoryId` int NOT NULL,
	`type` enum('expense','income','transfer') NOT NULL,
	`amount` int NOT NULL,
	`description` text,
	`descriptionAr` text,
	`transactionDate` datetime NOT NULL,
	`paymentMethod` enum('cash','card','bank_transfer','check','other') NOT NULL,
	`referenceNumber` varchar(100),
	`attachmentUrl` text,
	`notes` text,
	`isReconciled` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `transactions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `language` enum('ar','en') DEFAULT 'ar' NOT NULL;