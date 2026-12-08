CREATE TABLE `course_learning_event` (
	`id` text PRIMARY KEY NOT NULL,
	`student_user_id` text NOT NULL,
	`course_id` text NOT NULL,
	`lesson_id` text,
	`event_type` text NOT NULL,
	`summary` text NOT NULL,
	`metadata_json` text DEFAULT '{}' NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`student_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`course_id`) REFERENCES `course`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`lesson_id`) REFERENCES `course_lesson`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `course_learning_event_student_created_idx` ON `course_learning_event` (`student_user_id`,`created_at`,`id`);--> statement-breakpoint
CREATE INDEX `course_learning_event_course_student_created_idx` ON `course_learning_event` (`course_id`,`student_user_id`,`created_at`,`id`);--> statement-breakpoint
ALTER TABLE `course_progress` ADD `last_position_sec` integer;--> statement-breakpoint
ALTER TABLE `course_progress` ADD `view_count` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `course_progress` ADD `first_started_at` text;--> statement-breakpoint
ALTER TABLE `course_progress` ADD `student_notes` text;