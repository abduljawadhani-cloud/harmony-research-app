CREATE TABLE `researchPapers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(500) NOT NULL,
	`description` text NOT NULL,
	`specialty` varchar(255) NOT NULL,
	`pdfUrl` text NOT NULL,
	`fileKey` varchar(500) NOT NULL,
	`uploadedBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `researchPapers_id` PRIMARY KEY(`id`)
);
