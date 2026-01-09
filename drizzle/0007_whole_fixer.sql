CREATE TABLE `successStories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`caseId` int NOT NULL,
	`doctorId` int NOT NULL,
	`followUpMonths` int NOT NULL,
	`improvementStatus` enum('significant','moderate','minimal','none') NOT NULL,
	`homocysteineAfter` varchar(100),
	`symptomsImprovement` text NOT NULL,
	`treatmentAdjustments` text,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `successStories_id` PRIMARY KEY(`id`)
);
