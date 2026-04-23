ALTER TABLE `tax_adjustment`
ADD COLUMN `applies_to_federal` integer DEFAULT true NOT NULL;

ALTER TABLE `tax_adjustment`
ADD COLUMN `state_scope` text DEFAULT 'none' NOT NULL;

ALTER TABLE `tax_adjustment`
ADD COLUMN `state_code` text;
