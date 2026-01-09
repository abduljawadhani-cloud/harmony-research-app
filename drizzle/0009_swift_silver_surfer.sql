CREATE TABLE `educationalVideos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(500) NOT NULL,
	`description` text NOT NULL,
	`youtubeUrl` text NOT NULL,
	`category` enum('basics','diagnosis','treatment','research') NOT NULL,
	`uploadedBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `educationalVideos_id` PRIMARY KEY(`id`)
);
