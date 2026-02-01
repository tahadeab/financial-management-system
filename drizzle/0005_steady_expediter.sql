ALTER TABLE `invoices` MODIFY COLUMN `invoiceDate` timestamp NOT NULL;--> statement-breakpoint
ALTER TABLE `invoices` MODIFY COLUMN `dueDate` timestamp;--> statement-breakpoint
ALTER TABLE `invoices` MODIFY COLUMN `fileUrl` varchar(2048) NOT NULL;