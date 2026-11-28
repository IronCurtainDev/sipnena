CREATE TABLE `aiyo_live_score` (
	`id` text PRIMARY KEY NOT NULL,
	`session_id` text NOT NULL,
	`player_key` text NOT NULL,
	`display_name` text NOT NULL,
	`score` integer NOT NULL,
	`correct_count` integer NOT NULL,
	`answer_ms_total` integer NOT NULL,
	FOREIGN KEY (`session_id`) REFERENCES `aiyo_live_session`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `aiyo_live_score_session_player_uidx` ON `aiyo_live_score` (`session_id`,`player_key`);--> statement-breakpoint
CREATE INDEX `aiyo_live_score_session_score_idx` ON `aiyo_live_score` (`session_id`,`score`);--> statement-breakpoint
ALTER TABLE `aiyo_question` ADD `kind` text DEFAULT 'mcq' NOT NULL;