-- Voclang Database Schema (MySQL / MariaDB)

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET time_zone = "+00:00";

CREATE TABLE IF NOT EXISTS `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nickname` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `join_date` timestamp NOT NULL DEFAULT current_timestamp(),
  `hours_spent` int(11) DEFAULT 0,
  `xp_points` int(11) DEFAULT 0,
  `learned_words` int(11) DEFAULT 0,
  `streak` int(11) DEFAULT 0,
  `last_activity` date DEFAULT NULL,
  `user_language` varchar(10) DEFAULT 'en',
  `total_time_seconds` int(11) DEFAULT 0,
  `theme_color` varchar(10) DEFAULT '#00da50',
  PRIMARY KEY (`id`),
  UNIQUE KEY `nickname` (`nickname`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `activity_logs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `activity_date` date NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `time_spent_seconds` int(11) DEFAULT 0,
  `xp_gained` int(11) DEFAULT 0,
  `words_learned` int(11) DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_daily_activity` (`user_id`, `activity_date`),
  CONSTRAINT `activity_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `hourly_logs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `log_date` date NOT NULL,
  `log_hour` tinyint(4) NOT NULL,
  `xp_gained` int(11) DEFAULT 0,
  `time_spent_seconds` int(11) DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_hour` (`user_id`, `log_date`, `log_hour`),
  CONSTRAINT `hourly_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `friends` (
  `user_id` int(11) NOT NULL,
  `friend_id` int(11) NOT NULL,
  `status` enum('pending','accepted') DEFAULT 'pending',
  PRIMARY KEY (`user_id`, `friend_id`),
  KEY `friend_id` (`friend_id`),
  CONSTRAINT `friends_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `friends_ibfk_2` FOREIGN KEY (`friend_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `public_word_lists` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `list_name` varchar(100) NOT NULL,
  `lang_from` varchar(10) NOT NULL DEFAULT 'pl',
  `lang_to` varchar(10) NOT NULL DEFAULT 'en',
  `level` enum('A1','A2','B1','B2','C1','C2','mixed') DEFAULT 'mixed',
  `word_type` enum('noun','verb','adjective','other','mixed') DEFAULT 'mixed',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `public_words` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `list_id` int(11) NOT NULL,
  `word_1` varchar(255) NOT NULL,
  `word_2` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `list_id` (`list_id`),
  CONSTRAINT `public_words_ibfk_1` FOREIGN KEY (`list_id`) REFERENCES `public_word_lists` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `word_lists` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) DEFAULT NULL,
  `list_name` varchar(100) NOT NULL,
  `lang_from` varchar(10) NOT NULL DEFAULT 'pl',
  `lang_to` varchar(10) NOT NULL DEFAULT 'en',
  `status` enum('editing','ready') DEFAULT 'editing',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `level` enum('A1','A2','B1','B2','C1','C2','mixed') DEFAULT 'mixed',
  `word_type` enum('noun','verb','adjective','other','mixed') DEFAULT 'mixed',
  PRIMARY KEY (`id`),
  KEY `word_lists_ibfk_1` (`user_id`),
  CONSTRAINT `word_lists_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `user_words` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `list_id` int(11) NOT NULL,
  `word_1` varchar(255) NOT NULL,
  `word_2` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `list_id` (`list_id`),
  CONSTRAINT `user_words_ibfk_1` FOREIGN KEY (`list_id`) REFERENCES `word_lists` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `test_history` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `test_type` enum('builtin','custom') NOT NULL,
  `test_reference_id` int(11) NOT NULL,
  `test_name` varchar(255) NOT NULL,
  `last_played` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `lang_from` varchar(10) NOT NULL DEFAULT 'pl',
  `lang_to` varchar(10) NOT NULL DEFAULT 'en',
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_history` (`user_id`, `test_type`, `test_reference_id`),
  CONSTRAINT `test_history_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `user_achievements` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) DEFAULT NULL,
  `achievement_id` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `user_achievements_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `user_test_streaks` (
  `user_id` int(11) NOT NULL,
  `test_type` enum('builtin','custom') NOT NULL,
  `test_id` int(11) NOT NULL,
  `streak` int(11) DEFAULT 0,
  `is_learned` tinyint(1) DEFAULT 0,
  PRIMARY KEY (`user_id`, `test_type`, `test_id`),
  CONSTRAINT `user_test_streaks_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `user_word_streaks` (
  `user_id` int(11) NOT NULL,
  `word_string` varchar(255) NOT NULL,
  `streak` int(11) DEFAULT 0,
  `is_learned` tinyint(1) DEFAULT 0,
  PRIMARY KEY (`user_id`, `word_string`),
  CONSTRAINT `user_word_streaks_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
