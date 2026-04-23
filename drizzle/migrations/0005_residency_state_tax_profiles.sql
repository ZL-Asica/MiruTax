ALTER TABLE `residency_period` ADD `source_state_code` text;
--> statement-breakpoint
ALTER TABLE `residency_period` ADD `state_tax_treatment` text;
--> statement-breakpoint
ALTER TABLE `residency_period` ADD `state_standard_deduction_cents` integer;
--> statement-breakpoint
ALTER TABLE `residency_period` ADD `state_flat_rate_basis_points` integer;
--> statement-breakpoint
ALTER TABLE `residency_period` ADD `state_capital_gains_rate_basis_points` integer;
