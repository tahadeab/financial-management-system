CREATE TABLE `securityEvents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`eventType` enum('login_success','login_failed','login_2fa_failed','device_added','device_removed','device_trusted','device_untrusted','session_terminated','suspicious_activity','password_changed','2fa_enabled','2fa_disabled') NOT NULL,
	`severity` enum('low','medium','high','critical') NOT NULL DEFAULT 'low',
	`description` text,
	`ipAddress` varchar(45),
	`userAgent` text,
	`deviceName` varchar(255),
	`isResolved` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `securityEvents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sessionManagement` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`sessionId` varchar(255) NOT NULL,
	`deviceId` int,
	`ipAddress` varchar(45) NOT NULL,
	`userAgent` text,
	`browser` varchar(100),
	`operatingSystem` varchar(100),
	`location` varchar(255),
	`latitude` decimal(10,8),
	`longitude` decimal(11,8),
	`isActive` boolean NOT NULL DEFAULT true,
	`lastActivityAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`expiresAt` timestamp,
	CONSTRAINT `sessionManagement_id` PRIMARY KEY(`id`),
	CONSTRAINT `sessionManagement_sessionId_unique` UNIQUE(`sessionId`)
);
--> statement-breakpoint
CREATE TABLE `trustedDevices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`deviceName` varchar(255) NOT NULL,
	`deviceType` enum('desktop','mobile','tablet','other') NOT NULL DEFAULT 'desktop',
	`fingerprint` varchar(255) NOT NULL,
	`ipAddress` varchar(45) NOT NULL,
	`userAgent` text,
	`browser` varchar(100),
	`operatingSystem` varchar(100),
	`lastUsedAt` timestamp NOT NULL DEFAULT (now()),
	`isTrusted` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `trustedDevices_id` PRIMARY KEY(`id`),
	CONSTRAINT `trustedDevices_fingerprint_unique` UNIQUE(`fingerprint`)
);
