CREATE TABLE `course` (
	`id` text PRIMARY KEY NOT NULL,
	`owner_user_id` text NOT NULL,
	`title` text NOT NULL,
	`subject` text NOT NULL,
	`grade` integer NOT NULL,
	`medium` text NOT NULL,
	`term` integer DEFAULT 1 NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`is_free` integer DEFAULT true NOT NULL,
	`price_lkr` integer,
	`status` text DEFAULT 'draft' NOT NULL,
	`visibility` text DEFAULT 'public' NOT NULL,
	`audience` text DEFAULT 'student' NOT NULL,
	`release_at` text,
	`teacher_name` text,
	`cover_image_url` text,
	`syllabus_ref` text,
	`hours_label` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`owner_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `course_owner_updated_id_idx` ON `course` (`owner_user_id`,`updated_at`,`id`);--> statement-breakpoint
CREATE INDEX `course_catalog_idx` ON `course` (`status`,`visibility`,`updated_at`,`id`);--> statement-breakpoint
CREATE TABLE `course_lesson` (
	`id` text PRIMARY KEY NOT NULL,
	`course_id` text NOT NULL,
	`unit_id` text NOT NULL,
	`title` text NOT NULL,
	`kind` text DEFAULT 'reading' NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`duration_min` integer,
	`release_at` text,
	`due_at` text,
	`is_free_preview` integer DEFAULT false NOT NULL,
	`items_json` text DEFAULT '[]' NOT NULL,
	`quiz_id` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`course_id`) REFERENCES `course`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`unit_id`) REFERENCES `course_unit`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `course_lesson_unit_order_idx` ON `course_lesson` (`unit_id`,`sort_order`);--> statement-breakpoint
CREATE INDEX `course_lesson_course_idx` ON `course_lesson` (`course_id`,`id`);--> statement-breakpoint
CREATE TABLE `course_question` (
	`id` text PRIMARY KEY NOT NULL,
	`owner_user_id` text NOT NULL,
	`quiz_id` text,
	`prompt` text NOT NULL,
	`options_json` text NOT NULL,
	`correct_index` integer NOT NULL,
	`explanation` text DEFAULT '' NOT NULL,
	`subject` text NOT NULL,
	`grade` integer NOT NULL,
	`nie_unit_id` text,
	`source` text,
	`source_ref` text,
	`difficulty` integer,
	`image_url` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`owner_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`quiz_id`) REFERENCES `course_quiz`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `course_question_owner_idx` ON `course_question` (`owner_user_id`,`id`);--> statement-breakpoint
CREATE INDEX `course_question_quiz_idx` ON `course_question` (`quiz_id`,`id`);--> statement-breakpoint
CREATE TABLE `course_quiz` (
	`id` text PRIMARY KEY NOT NULL,
	`owner_user_id` text NOT NULL,
	`course_id` text,
	`unit_id` text,
	`title` text NOT NULL,
	`subject` text,
	`grade` integer,
	`pass_mark` integer DEFAULT 50 NOT NULL,
	`time_limit_min` integer,
	`retries_allowed` text DEFAULT 'unlimited' NOT NULL,
	`due_at` text,
	`status` text DEFAULT 'draft' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`owner_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`course_id`) REFERENCES `course`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `course_quiz_owner_updated_idx` ON `course_quiz` (`owner_user_id`,`updated_at`,`id`);--> statement-breakpoint
CREATE INDEX `course_quiz_course_idx` ON `course_quiz` (`course_id`,`id`);--> statement-breakpoint
CREATE TABLE `course_unit` (
	`id` text PRIMARY KEY NOT NULL,
	`course_id` text NOT NULL,
	`title` text NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`release_at` text,
	`nie_unit_id` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`course_id`) REFERENCES `course`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `course_unit_course_order_idx` ON `course_unit` (`course_id`,`sort_order`);--> statement-breakpoint
CREATE TABLE `course_access_request` (
	`id` text PRIMARY KEY NOT NULL,
	`course_id` text NOT NULL,
	`student_user_id` text NOT NULL,
	`student_name` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`requested_at` text NOT NULL,
	`decided_at` text,
	FOREIGN KEY (`course_id`) REFERENCES `course`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`student_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `course_access_request_course_status_idx` ON `course_access_request` (`course_id`,`status`,`requested_at`);--> statement-breakpoint
CREATE TABLE `course_announcement` (
	`id` text PRIMARY KEY NOT NULL,
	`owner_user_id` text NOT NULL,
	`class_id` text,
	`course_id` text,
	`message` text NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`owner_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`course_id`) REFERENCES `course`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `course_announcement_course_idx` ON `course_announcement` (`course_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `course_announcement_owner_idx` ON `course_announcement` (`owner_user_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `course_assignment_submission` (
	`id` text PRIMARY KEY NOT NULL,
	`course_id` text NOT NULL,
	`lesson_id` text NOT NULL,
	`student_user_id` text NOT NULL,
	`student_name` text NOT NULL,
	`text_body` text DEFAULT '' NOT NULL,
	`file_id` text,
	`photo_label` text,
	`submitted_at` text NOT NULL,
	`score` integer,
	`max_score` integer DEFAULT 100 NOT NULL,
	`teacher_comment` text,
	`graded_at` text,
	FOREIGN KEY (`course_id`) REFERENCES `course`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`lesson_id`) REFERENCES `course_lesson`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`student_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `course_submission_lesson_student_uidx` ON `course_assignment_submission` (`lesson_id`,`student_user_id`);--> statement-breakpoint
CREATE INDEX `course_submission_course_idx` ON `course_assignment_submission` (`course_id`,`submitted_at`);--> statement-breakpoint
CREATE TABLE `course_class` (
	`id` text PRIMARY KEY NOT NULL,
	`owner_user_id` text NOT NULL,
	`name` text NOT NULL,
	`grade` integer NOT NULL,
	`medium` text NOT NULL,
	`year` integer NOT NULL,
	`invite_code` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`owner_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `course_class_owner_updated_idx` ON `course_class` (`owner_user_id`,`updated_at`,`id`);--> statement-breakpoint
CREATE TABLE `course_class_assignment` (
	`id` text PRIMARY KEY NOT NULL,
	`course_id` text NOT NULL,
	`class_id` text NOT NULL,
	`start_at` text,
	`due_at` text,
	`unit_due_dates_json` text DEFAULT '{}' NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`course_id`) REFERENCES `course`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`class_id`) REFERENCES `course_class`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `course_class_assignment_uidx` ON `course_class_assignment` (`course_id`,`class_id`);--> statement-breakpoint
CREATE TABLE `course_class_member` (
	`id` text PRIMARY KEY NOT NULL,
	`class_id` text NOT NULL,
	`student_user_id` text NOT NULL,
	`added_at` text NOT NULL,
	FOREIGN KEY (`class_id`) REFERENCES `course_class`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`student_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `course_class_member_uidx` ON `course_class_member` (`class_id`,`student_user_id`);--> statement-breakpoint
CREATE TABLE `course_doubt` (
	`id` text PRIMARY KEY NOT NULL,
	`course_id` text NOT NULL,
	`author_user_id` text NOT NULL,
	`author_name` text NOT NULL,
	`body` text NOT NULL,
	`upvotes` integer DEFAULT 0 NOT NULL,
	`reply_body` text,
	`reply_author_user_id` text,
	`reply_at` text,
	`created_at` text NOT NULL,
	FOREIGN KEY (`course_id`) REFERENCES `course`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`author_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `course_doubt_course_created_idx` ON `course_doubt` (`course_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `course_enrollment` (
	`id` text PRIMARY KEY NOT NULL,
	`course_id` text NOT NULL,
	`student_user_id` text NOT NULL,
	`class_id` text,
	`source` text NOT NULL,
	`enrolled_at` text NOT NULL,
	FOREIGN KEY (`course_id`) REFERENCES `course`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`student_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `course_enrollment_course_student_uidx` ON `course_enrollment` (`course_id`,`student_user_id`);--> statement-breakpoint
CREATE INDEX `course_enrollment_student_idx` ON `course_enrollment` (`student_user_id`,`enrolled_at`);--> statement-breakpoint
CREATE TABLE `course_live_session` (
	`id` text PRIMARY KEY NOT NULL,
	`owner_user_id` text NOT NULL,
	`course_id` text,
	`title` text NOT NULL,
	`starts_at` text NOT NULL,
	`ends_at` text,
	`meeting_url` text,
	`notes` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`owner_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`course_id`) REFERENCES `course`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `course_live_session_owner_starts_idx` ON `course_live_session` (`owner_user_id`,`starts_at`);--> statement-breakpoint
CREATE TABLE `course_progress` (
	`id` text PRIMARY KEY NOT NULL,
	`student_user_id` text NOT NULL,
	`course_id` text NOT NULL,
	`lesson_id` text NOT NULL,
	`status` text DEFAULT 'not-started' NOT NULL,
	`watched_sec` integer,
	`completed_at` text,
	`quiz_attempts_json` text DEFAULT '[]' NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`student_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`course_id`) REFERENCES `course`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`lesson_id`) REFERENCES `course_lesson`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `course_progress_student_lesson_uidx` ON `course_progress` (`student_user_id`,`lesson_id`);--> statement-breakpoint
CREATE INDEX `course_progress_course_idx` ON `course_progress` (`course_id`,`student_user_id`);--> statement-breakpoint
INSERT OR IGNORE INTO `role_permission` (`role_id`, `permission`) VALUES
	('00000000-0000-4000-8000-00000000a004', 'course:create'),
	('00000000-0000-4000-8000-00000000a004', 'course:list-own'),
	('00000000-0000-4000-8000-00000000a004', 'course:get'),
	('00000000-0000-4000-8000-00000000a004', 'course:update-own'),
	('00000000-0000-4000-8000-00000000a004', 'course:delete-own'),
	('00000000-0000-4000-8000-00000000a004', 'course:publish-own'),
	('00000000-0000-4000-8000-00000000a004', 'enrollment:list-own-course'),
	('00000000-0000-4000-8000-00000000a004', 'enrollment:grant'),
	('00000000-0000-4000-8000-00000000a004', 'enrollment:revoke'),
	('00000000-0000-4000-8000-00000000a004', 'access-request:list-own-course'),
	('00000000-0000-4000-8000-00000000a004', 'access-request:decide'),
	('00000000-0000-4000-8000-00000000a004', 'submission:list-own-course'),
	('00000000-0000-4000-8000-00000000a004', 'submission:grade'),
	('00000000-0000-4000-8000-00000000a004', 'progress:list-own-course'),
	('00000000-0000-4000-8000-00000000a004', 'class:create'),
	('00000000-0000-4000-8000-00000000a004', 'class:list-own'),
	('00000000-0000-4000-8000-00000000a004', 'class:update-own'),
	('00000000-0000-4000-8000-00000000a004', 'class:delete-own'),
	('00000000-0000-4000-8000-00000000a004', 'announcement:create-own'),
	('00000000-0000-4000-8000-00000000a004', 'announcement:list'),
	('00000000-0000-4000-8000-00000000a004', 'live-session:create-own'),
	('00000000-0000-4000-8000-00000000a004', 'live-session:list'),
	('00000000-0000-4000-8000-00000000a004', 'live-session:update-own'),
	('00000000-0000-4000-8000-00000000a004', 'live-session:delete-own'),
	('00000000-0000-4000-8000-00000000a004', 'doubt:list'),
	('00000000-0000-4000-8000-00000000a004', 'doubt:reply-own-course'),
	('00000000-0000-4000-8000-00000000a004', 'quiz:create-own'),
	('00000000-0000-4000-8000-00000000a004', 'quiz:list-own'),
	('00000000-0000-4000-8000-00000000a004', 'quiz:update-own'),
	('00000000-0000-4000-8000-00000000a004', 'quiz:delete-own'),
	('00000000-0000-4000-8000-00000000a004', 'teacher-profile:get-own'),
	('00000000-0000-4000-8000-00000000a004', 'teacher-profile:update-own');
--> statement-breakpoint
INSERT OR IGNORE INTO `role_permission` (`role_id`, `permission`) VALUES
	('00000000-0000-4000-8000-00000000a002', 'course:list-catalog'),
	('00000000-0000-4000-8000-00000000a002', 'course:get'),
	('00000000-0000-4000-8000-00000000a002', 'enrollment:create-self'),
	('00000000-0000-4000-8000-00000000a002', 'access-request:create'),
	('00000000-0000-4000-8000-00000000a002', 'submission:create-own'),
	('00000000-0000-4000-8000-00000000a002', 'progress:upsert-own'),
	('00000000-0000-4000-8000-00000000a002', 'announcement:list'),
	('00000000-0000-4000-8000-00000000a002', 'live-session:list'),
	('00000000-0000-4000-8000-00000000a002', 'doubt:create'),
	('00000000-0000-4000-8000-00000000a002', 'doubt:list'),
	('00000000-0000-4000-8000-00000000a002', 'doubt:upvote');
