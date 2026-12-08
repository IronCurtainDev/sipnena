ALTER TABLE `course_progress` ADD `video_duration_sec` integer;--> statement-breakpoint
ALTER TABLE `course_progress` ADD `watched_ranges_json` text DEFAULT '[]' NOT NULL;