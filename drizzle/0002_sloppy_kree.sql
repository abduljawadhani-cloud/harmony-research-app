ALTER TABLE `cases` ADD `patientAge` int;--> statement-breakpoint
ALTER TABLE `cases` ADD `patientGender` enum('male','female');--> statement-breakpoint
ALTER TABLE `cases` ADD `notes` text;