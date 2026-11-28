CREATE TABLE `aiyo_quiz` (
	`id` text PRIMARY KEY NOT NULL,
	`owner_user_id` text NOT NULL,
	`title` text NOT NULL,
	`grade` integer NOT NULL,
	`subject` text NOT NULL,
	`status` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`owner_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `aiyo_quiz_owner_updated_id_idx` ON `aiyo_quiz` (`owner_user_id`,`updated_at`,`id`);--> statement-breakpoint
CREATE TABLE `aiyo_question` (
	`id` text PRIMARY KEY NOT NULL,
	`quiz_id` text NOT NULL,
	`sort_order` integer NOT NULL,
	`prompt` text NOT NULL,
	`options_json` text NOT NULL,
	`correct_index` integer NOT NULL,
	`explanation` text,
	FOREIGN KEY (`quiz_id`) REFERENCES `aiyo_quiz`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `aiyo_question_quiz_sort_idx` ON `aiyo_question` (`quiz_id`,`sort_order`);--> statement-breakpoint
CREATE TABLE `aiyo_live_session` (
	`id` text PRIMARY KEY NOT NULL,
	`quiz_id` text NOT NULL,
	`host_user_id` text NOT NULL,
	`join_code` text NOT NULL,
	`status` text NOT NULL,
	`started_at` text,
	`ended_at` text,
	`created_at` text NOT NULL,
	FOREIGN KEY (`quiz_id`) REFERENCES `aiyo_quiz`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`host_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `aiyo_live_session_join_code_uidx` ON `aiyo_live_session` (`join_code`);--> statement-breakpoint
CREATE INDEX `aiyo_live_session_host_created_idx` ON `aiyo_live_session` (`host_user_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `aiyo_live_result` (
	`id` text PRIMARY KEY NOT NULL,
	`session_id` text NOT NULL,
	`user_id` text NOT NULL,
	`display_name` text NOT NULL,
	`score` integer NOT NULL,
	`correct_count` integer NOT NULL,
	`answer_ms_total` integer NOT NULL,
	FOREIGN KEY (`session_id`) REFERENCES `aiyo_live_session`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `aiyo_live_result_session_user_uidx` ON `aiyo_live_result` (`session_id`,`user_id`);--> statement-breakpoint
CREATE INDEX `aiyo_live_result_session_score_idx` ON `aiyo_live_result` (`session_id`,`score`);--> statement-breakpoint
INSERT INTO `role` (`id`, `name`, `description`, `is_system`, `created_at`, `updated_at`) VALUES
	('00000000-0000-4000-8000-00000000a004', 'teacher', 'Hosts AiyoQuiz live sessions and manages own quizzes.', true, '2026-11-28T00:00:00.000Z', '2026-11-28T00:00:00.000Z');
--> statement-breakpoint
INSERT INTO `role_permission` (`role_id`, `permission`) VALUES
	('00000000-0000-4000-8000-00000000a004', 'aiyoquiz:create'),
	('00000000-0000-4000-8000-00000000a004', 'aiyoquiz:update-own'),
	('00000000-0000-4000-8000-00000000a004', 'aiyoquiz:list-own'),
	('00000000-0000-4000-8000-00000000a004', 'aiyoquiz:delete-own'),
	('00000000-0000-4000-8000-00000000a004', 'aiyoquiz:host'),
	('00000000-0000-4000-8000-00000000a004', 'aiyoquiz:view-results-own');
--> statement-breakpoint
-- Default user can join. Host/create also granted on user for MVP testing
-- (teacher portal + Better Auth). Tighten later by relying on teacher role only.
INSERT OR IGNORE INTO `role_permission` (`role_id`, `permission`) VALUES
	('00000000-0000-4000-8000-00000000a002', 'aiyoquiz:join'),
	('00000000-0000-4000-8000-00000000a002', 'aiyoquiz:create'),
	('00000000-0000-4000-8000-00000000a002', 'aiyoquiz:update-own'),
	('00000000-0000-4000-8000-00000000a002', 'aiyoquiz:list-own'),
	('00000000-0000-4000-8000-00000000a002', 'aiyoquiz:delete-own'),
	('00000000-0000-4000-8000-00000000a002', 'aiyoquiz:host'),
	('00000000-0000-4000-8000-00000000a002', 'aiyoquiz:view-results-own');
