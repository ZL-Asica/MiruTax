CREATE TABLE `tax_profile` (
	`user_id` text PRIMARY KEY NOT NULL,
	`filing_status` text,
	`federal_tax_residence` text,
	`visa_category` text,
	`home_state` text,
	`work_state` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `tax_profile_user_id_idx` ON `tax_profile` (`user_id`);