CREATE TABLE `tax_year_profile` (
	`tax_year_id` text PRIMARY KEY NOT NULL,
	`filing_status` text,
	`federal_tax_residence` text,
	`visa_category` text,
	`home_state` text,
	`work_state` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`tax_year_id`) REFERENCES `tax_year`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `tax_year_profile`(
	"tax_year_id",
	"filing_status",
	"federal_tax_residence",
	"visa_category",
	"home_state",
	"work_state",
	"created_at",
	"updated_at"
)
SELECT
	`tax_year`.`id`,
	`tax_profile`.`filing_status`,
	`tax_profile`.`federal_tax_residence`,
	`tax_profile`.`visa_category`,
	`tax_profile`.`home_state`,
	`tax_profile`.`work_state`,
	COALESCE(`tax_profile`.`created_at`, (unixepoch() * 1000)),
	COALESCE(`tax_profile`.`updated_at`, (unixepoch() * 1000))
FROM `tax_year`
LEFT JOIN `tax_profile`
	ON `tax_profile`.`user_id` = `tax_year`.`user_id`;--> statement-breakpoint
DROP TABLE `tax_profile`;--> statement-breakpoint
CREATE INDEX `tax_year_profile_tax_year_id_idx` ON `tax_year_profile` (`tax_year_id`);--> statement-breakpoint
CREATE TABLE `income_event` (
	`id` text PRIMARY KEY NOT NULL,
	`tax_year_id` text NOT NULL,
	`category` text NOT NULL,
	`amount_cents` integer NOT NULL,
	`event_date` integer NOT NULL,
	`source_state` text,
	`description` text,
	`notes` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`tax_year_id`) REFERENCES `tax_year`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `income_event_tax_year_id_idx` ON `income_event` (`tax_year_id`);--> statement-breakpoint
CREATE INDEX `income_event_tax_year_date_idx` ON `income_event` (`tax_year_id`,`event_date`);--> statement-breakpoint
CREATE TABLE `residency_period` (
	`id` text PRIMARY KEY NOT NULL,
	`tax_year_id` text NOT NULL,
	`jurisdiction` text NOT NULL,
	`status` text NOT NULL,
	`state_code` text,
	`start_date` integer NOT NULL,
	`end_date` integer NOT NULL,
	`notes` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`tax_year_id`) REFERENCES `tax_year`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `residency_period_tax_year_id_idx` ON `residency_period` (`tax_year_id`);--> statement-breakpoint
CREATE INDEX `residency_period_tax_year_start_idx` ON `residency_period` (`tax_year_id`,`start_date`);--> statement-breakpoint
CREATE TABLE `tax_adjustment` (
	`id` text PRIMARY KEY NOT NULL,
	`tax_year_id` text NOT NULL,
	`kind` text NOT NULL,
	`amount_cents` integer NOT NULL,
	`event_date` integer NOT NULL,
	`label` text NOT NULL,
	`notes` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`tax_year_id`) REFERENCES `tax_year`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `tax_adjustment_tax_year_id_idx` ON `tax_adjustment` (`tax_year_id`);--> statement-breakpoint
CREATE INDEX `tax_adjustment_tax_year_date_idx` ON `tax_adjustment` (`tax_year_id`,`event_date`);--> statement-breakpoint
CREATE TABLE `tax_payment` (
	`id` text PRIMARY KEY NOT NULL,
	`tax_year_id` text NOT NULL,
	`type` text NOT NULL,
	`jurisdiction` text NOT NULL,
	`amount_cents` integer NOT NULL,
	`event_date` integer NOT NULL,
	`state_code` text,
	`label` text,
	`notes` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`tax_year_id`) REFERENCES `tax_year`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `tax_payment_tax_year_id_idx` ON `tax_payment` (`tax_year_id`);--> statement-breakpoint
CREATE INDEX `tax_payment_tax_year_date_idx` ON `tax_payment` (`tax_year_id`,`event_date`);--> statement-breakpoint
