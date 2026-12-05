CREATE TABLE `parent_guardian_report` (
	`id` text PRIMARY KEY NOT NULL,
	`reporter_guardian_user_id` text NOT NULL,
	`student_user_id` text NOT NULL,
	`target_guardian_user_id` text,
	`target_guardian_name` text DEFAULT '' NOT NULL,
	`reason` text NOT NULL,
	`details` text NOT NULL,
	`status` text DEFAULT 'open' NOT NULL,
	`resolution_note` text,
	`resolved_by_user_id` text,
	`created_at` text NOT NULL,
	`resolved_at` text,
	FOREIGN KEY (`reporter_guardian_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`student_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`target_guardian_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`resolved_by_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `parent_guardian_report_status_created_idx` ON `parent_guardian_report` (`status`,`created_at`,`id`);--> statement-breakpoint
CREATE TABLE `parent_link_request` (
	`id` text PRIMARY KEY NOT NULL,
	`guardian_user_id` text NOT NULL,
	`student_user_id` text,
	`child_name` text NOT NULL,
	`child_email` text,
	`child_grade` integer,
	`child_medium` text,
	`contact_phone` text,
	`relationship` text NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`rejection_reason` text,
	`resolved_by_user_id` text,
	`created_at` text NOT NULL,
	`resolved_at` text,
	FOREIGN KEY (`guardian_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`student_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`resolved_by_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `parent_link_request_status_created_idx` ON `parent_link_request` (`status`,`created_at`,`id`);--> statement-breakpoint
CREATE TABLE `parent_student_link` (
	`id` text PRIMARY KEY NOT NULL,
	`guardian_user_id` text NOT NULL,
	`student_user_id` text NOT NULL,
	`relationship` text NOT NULL,
	`created_by_user_id` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`guardian_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`student_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`created_by_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `parent_student_link_guardian_student_uidx` ON `parent_student_link` (`guardian_user_id`,`student_user_id`);--> statement-breakpoint
CREATE INDEX `parent_student_link_student_idx` ON `parent_student_link` (`student_user_id`);--> statement-breakpoint
CREATE INDEX `parent_student_link_created_id_idx` ON `parent_student_link` (`created_at`,`id`);--> statement-breakpoint
CREATE TABLE `student_profile` (
	`user_id` text PRIMARY KEY NOT NULL,
	`grade` integer NOT NULL,
	`medium` text NOT NULL,
	`avatar_initials` text DEFAULT '' NOT NULL,
	`phone` text,
	`notes` text,
	`status` text DEFAULT 'active' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `student_profile_created_id_idx` ON `student_profile` (`created_at`,`user_id`);--> statement-breakpoint
CREATE TABLE `teacher_profile` (
	`user_id` text PRIMARY KEY NOT NULL,
	`subjects_json` text DEFAULT '[]' NOT NULL,
	`bio` text,
	`phone` text,
	`avatar_initials` text DEFAULT '' NOT NULL,
	`avatar_url` text,
	`status` text DEFAULT 'active' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `teacher_profile_created_id_idx` ON `teacher_profile` (`created_at`,`user_id`);--> statement-breakpoint
INSERT OR IGNORE INTO `role` (`id`, `name`, `description`, `is_system`, `created_at`, `updated_at`) VALUES
	('00000000-0000-4000-8000-00000000a005', 'student', 'Student learner account.', true, '2026-12-05T00:00:00.000Z', '2026-12-05T00:00:00.000Z'),
	('00000000-0000-4000-8000-00000000a006', 'parent', 'Parent or guardian account.', true, '2026-12-05T00:00:00.000Z', '2026-12-05T00:00:00.000Z');
