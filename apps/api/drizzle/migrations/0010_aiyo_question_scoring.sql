ALTER TABLE `aiyo_question` ADD `time_limit_seconds` integer DEFAULT 30 NOT NULL;--> statement-breakpoint
ALTER TABLE `aiyo_question` ADD `max_points` integer DEFAULT 100 NOT NULL;--> statement-breakpoint
ALTER TABLE `aiyo_question` ADD `min_points` integer DEFAULT 50 NOT NULL;--> statement-breakpoint
ALTER TABLE `aiyo_question` ADD `faster_answers` integer DEFAULT true NOT NULL;