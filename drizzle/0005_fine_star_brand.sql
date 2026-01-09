CREATE TABLE `approvedDoctors` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`specialty` varchar(255) NOT NULL,
	`licenseNumber` varchar(100) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `approvedDoctors_id` PRIMARY KEY(`id`),
	CONSTRAINT `approvedDoctors_licenseNumber_unique` UNIQUE(`licenseNumber`)
);
--> statement-breakpoint
ALTER TABLE `doctors` ADD `status` enum('pending','approved','rejected') DEFAULT 'pending' NOT NULL;