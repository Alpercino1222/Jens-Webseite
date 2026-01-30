ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','editor','viewer') NOT NULL DEFAULT 'user';--> statement-breakpoint
ALTER TABLE `users` ADD `invitedBy` int;--> statement-breakpoint
ALTER TABLE `users` ADD `invitationStatus` enum('pending','accepted','rejected') DEFAULT 'accepted' NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `invitationToken` varchar(255);--> statement-breakpoint
ALTER TABLE `users` ADD `invitationExpiry` timestamp;