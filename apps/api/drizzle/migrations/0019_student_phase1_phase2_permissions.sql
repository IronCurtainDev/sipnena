INSERT OR IGNORE INTO role_permission (role_id, permission) VALUES
	('00000000-0000-4000-8000-00000000a005', 'quiz:get-enrolled'),
	('00000000-0000-4000-8000-00000000a002', 'quiz:get-enrolled'),
	('00000000-0000-4000-8000-00000000a005', 'student-profile:get-own'),
	('00000000-0000-4000-8000-00000000a002', 'student-profile:get-own'),
	('00000000-0000-4000-8000-00000000a005', 'student-profile:update-own'),
	('00000000-0000-4000-8000-00000000a002', 'student-profile:update-own'),
	('00000000-0000-4000-8000-00000000a005', 'teacher:list-directory'),
	('00000000-0000-4000-8000-00000000a002', 'teacher:list-directory'),
	('00000000-0000-4000-8000-00000000a005', 'teacher:get-directory'),
	('00000000-0000-4000-8000-00000000a002', 'teacher:get-directory');
