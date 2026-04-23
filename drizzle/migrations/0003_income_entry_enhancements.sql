ALTER TABLE `income_event` ADD `acquired_date` integer;
--> statement-breakpoint
ALTER TABLE `income_event` ADD `qualified_dividend_amount_cents` integer;
--> statement-breakpoint
ALTER TABLE `income_event` ADD `federal_withholding_cents` integer;
--> statement-breakpoint
ALTER TABLE `income_event` ADD `state_withholding_cents` integer;
--> statement-breakpoint
ALTER TABLE `income_event` ADD `social_security_tax_cents` integer;
--> statement-breakpoint
ALTER TABLE `income_event` ADD `medicare_tax_cents` integer;
--> statement-breakpoint
ALTER TABLE `income_event` ADD `is_fica_exempt` integer DEFAULT false NOT NULL;
