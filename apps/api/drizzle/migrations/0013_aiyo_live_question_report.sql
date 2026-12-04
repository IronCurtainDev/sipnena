CREATE TABLE `aiyo_live_question` (
	`id` text PRIMARY KEY NOT NULL,
	`session_id` text NOT NULL,
	`question_index` integer NOT NULL,
	`kind` text NOT NULL,
	`prompt` text NOT NULL,
	`options_json` text NOT NULL,
	`correct_index` integer NOT NULL,
	`explanation` text,
	`answered` integer NOT NULL,
	`players` integer NOT NULL,
	`counts_json` text NOT NULL,
	`words_json` text NOT NULL,
	FOREIGN KEY (`session_id`) REFERENCES `aiyo_live_session`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `aiyo_live_question_session_index_uidx` ON `aiyo_live_question` (`session_id`,`question_index`);