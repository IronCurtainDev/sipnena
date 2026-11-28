ALTER TABLE `aiyo_quiz` ADD `join_code` text;--> statement-breakpoint
UPDATE `aiyo_quiz` SET `join_code` = upper(substr(replace(`id`, '-', ''), 1, 6)) WHERE `join_code` IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `aiyo_quiz_join_code_uidx` ON `aiyo_quiz` (`join_code`);
