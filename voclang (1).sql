-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Apr 10, 2026 at 05:53 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `voclang`
--

-- --------------------------------------------------------

--
-- Table structure for table `activity_logs`
--

CREATE TABLE `activity_logs` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `activity_date` date NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `time_spent_seconds` int(11) DEFAULT 0,
  `xp_gained` int(11) DEFAULT 0,
  `words_learned` int(11) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `activity_logs`
--

INSERT INTO `activity_logs` (`id`, `user_id`, `activity_date`, `created_at`, `time_spent_seconds`, `xp_gained`, `words_learned`) VALUES
(1, 3, '2026-03-03', '2026-03-03 08:08:38', 0, 0, 0),
(2, 4, '2026-03-03', '2026-03-03 08:10:49', 10, 0, 0),
(5, 4, '2026-03-20', '2026-03-20 14:17:14', 29, 0, 0),
(13, 4, '2026-03-21', '2026-03-21 14:33:56', 165, 0, 0);

-- --------------------------------------------------------

--
-- Table structure for table `friends`
--

CREATE TABLE `friends` (
  `user_id` int(11) NOT NULL,
  `friend_id` int(11) NOT NULL,
  `status` enum('pending','accepted') DEFAULT 'pending'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `hourly_logs`
--

CREATE TABLE `hourly_logs` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `log_date` date NOT NULL,
  `log_hour` tinyint(4) NOT NULL,
  `xp_gained` int(11) DEFAULT 0,
  `time_spent_seconds` int(11) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `public_words`
--

CREATE TABLE `public_words` (
  `id` int(11) NOT NULL,
  `list_id` int(11) NOT NULL,
  `word_1` varchar(255) NOT NULL,
  `word_2` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `public_words`
--

INSERT INTO `public_words` (`id`, `list_id`, `word_1`, `word_2`) VALUES
(1, 1, 'cześć', 'hello'),
(2, 1, 'dziękuję', 'thank you'),
(3, 1, 'proszę', 'please'),
(4, 1, 'do widzenia', 'goodbye'),
(5, 1, 'przepraszam', 'sorry'),
(6, 2, 'czerwony', 'red'),
(7, 2, 'niebieski', 'blue'),
(8, 2, 'zielony', 'green'),
(9, 2, 'żółty', 'yellow'),
(10, 2, 'czarny', 'black'),
(11, 3, 'pies', 'dog'),
(12, 3, 'kot', 'cat'),
(13, 3, 'ptak', 'bird'),
(14, 3, 'ryba', 'fish'),
(15, 3, 'koń', 'horse');

-- --------------------------------------------------------

--
-- Table structure for table `public_word_lists`
--

CREATE TABLE `public_word_lists` (
  `id` int(11) NOT NULL,
  `list_name` varchar(100) NOT NULL,
  `lang_from` varchar(10) NOT NULL DEFAULT 'pl',
  `lang_to` varchar(10) NOT NULL DEFAULT 'en',
  `level` enum('A1','A2','B1','B2','C1','C2','mixed') DEFAULT 'mixed',
  `word_type` enum('noun','verb','adjective','other','mixed') DEFAULT 'mixed',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `public_word_lists`
--

INSERT INTO `public_word_lists` (`id`, `list_name`, `lang_from`, `lang_to`, `level`, `word_type`, `created_at`) VALUES
(1, 'Basic Greetings', 'pl', 'en', 'A1', 'mixed', '2026-03-21 13:51:47'),
(2, 'Colors', 'pl', 'en', 'A1', 'noun', '2026-03-21 13:51:47'),
(3, 'Animals', 'pl', 'en', 'A1', 'noun', '2026-03-21 13:51:47');

-- --------------------------------------------------------

--
-- Table structure for table `test_history`
--

CREATE TABLE `test_history` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `test_type` enum('builtin','custom') NOT NULL,
  `test_reference_id` int(11) NOT NULL,
  `test_name` varchar(255) NOT NULL,
  `last_played` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `lang_from` varchar(10) NOT NULL DEFAULT 'pl',
  `lang_to` varchar(10) NOT NULL DEFAULT 'en'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `test_history`
--

INSERT INTO `test_history` (`id`, `user_id`, `test_type`, `test_reference_id`, `test_name`, `last_played`, `lang_from`, `lang_to`) VALUES
(1, 3, 'builtin', 0, 'english test 1', '2026-03-03 07:47:09', 'pl', 'en'),
(2, 3, 'builtin', 2, 'english test 2134', '2026-02-11 21:18:24', 'pl', 'en'),
(3, 3, 'custom', 5, 'efn67', '2026-02-11 21:19:58', 'pl', 'en'),
(4, 3, 'custom', 8, 'epstein fuck niggers', '2026-02-12 19:30:44', 'pl', 'en'),
(5, 3, 'custom', 9, '676767', '2026-02-12 19:29:29', 'pl', 'en'),
(6, 3, 'custom', 1, 'nigers', '2026-02-12 19:30:13', 'pl', 'en'),
(9, 3, 'builtin', 1, 'english test 2', '2026-03-02 22:00:31', 'pl', 'en'),
(12, 3, 'custom', 10, 'skibidi', '2026-02-14 20:06:51', 'pl', 'en'),
(14, 3, 'custom', 13, 'niger', '2026-02-19 09:32:57', 'pl', 'en'),
(15, 3, 'custom', 14, 'niger_efn', '2026-03-02 21:59:11', 'pl', 'de'),
(20, 3, 'custom', 16, '123', '2026-03-03 08:08:34', 'pl', 'en'),
(23, 4, 'builtin', 0, 'english test 1', '2026-03-20 14:16:56', 'pl', 'en'),
(28, 4, 'custom', 17, '123', '2026-03-21 15:01:16', 'pl', 'de'),
(30, 4, 'builtin', 19, 'english test 1', '2026-03-20 17:23:51', 'en', 'pl'),
(35, 4, 'builtin', 20, 'english test 2', '2026-03-20 17:12:17', 'en', 'pl'),
(43, 4, 'builtin', 29, 'everyday use vegetables', '2026-03-20 22:58:18', 'en', 'pl'),
(77, 4, 'builtin', 28, 'english test 24b1234bt', '2026-03-20 22:58:27', 'en', 'pl'),
(79, 4, 'builtin', 2, 'Colors', '2026-03-22 13:02:25', 'pl', 'en'),
(80, 4, 'builtin', 3, 'Animals', '2026-03-22 13:02:21', 'pl', 'en'),
(83, 4, 'custom', 30, '3v3v4f', '2026-03-21 21:40:41', 'pl', 'fr'),
(86, 4, 'builtin', 1, 'Basic Greetings', '2026-03-21 15:03:49', 'pl', 'en'),
(117, 6, 'builtin', 3, 'Animals', '2026-04-09 13:35:34', 'pl', 'en');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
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
  `theme_color` varchar(10) DEFAULT '#00da50'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `nickname`, `email`, `password`, `join_date`, `hours_spent`, `xp_points`, `learned_words`, `streak`, `last_activity`, `user_language`, `total_time_seconds`, `theme_color`) VALUES
(1, 'nicepolarbear', 'nicepolarbear@gmail.com', 'qwerty', '2026-01-18 17:45:55', 0, 45, NULL, 1, '2026-01-18', 'en', 0, '#00da50'),
(3, 'niger', 'niger@gmail.com', 'niger', '2026-01-18 18:11:26', 0, 300, NULL, 2, '2026-03-03', 'pl', 0, '#ff0000'),
(4, 'hanczon', 'hanczon@gmail.com', 'hanczon', '2026-03-03 08:10:20', 0, 585, 2, 2, '2026-03-21', 'pl', 204, '#00FFFF'),
(6, 'efn', 'niger2@gmail.com', 'niger2', '2026-03-03 08:34:05', 0, 0, 0, 0, NULL, 'en', 0, '#00da50');

-- --------------------------------------------------------

--
-- Table structure for table `user_achievements`
--

CREATE TABLE `user_achievements` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `achievement_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `user_test_streaks`
--

CREATE TABLE `user_test_streaks` (
  `user_id` int(11) NOT NULL,
  `test_type` enum('builtin','custom') NOT NULL,
  `test_id` int(11) NOT NULL,
  `streak` int(11) DEFAULT 0,
  `is_learned` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user_test_streaks`
--

INSERT INTO `user_test_streaks` (`user_id`, `test_type`, `test_id`, `streak`, `is_learned`) VALUES
(4, 'builtin', 2, 1, 0),
(4, 'builtin', 3, 3, 0);

-- --------------------------------------------------------

--
-- Table structure for table `user_words`
--

CREATE TABLE `user_words` (
  `id` int(11) NOT NULL,
  `list_id` int(11) NOT NULL,
  `word_1` varchar(255) NOT NULL,
  `word_2` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user_words`
--

INSERT INTO `user_words` (`id`, `list_id`, `word_1`, `word_2`) VALUES
(9, 1, '314f3f34f', '134f314f1'),
(10, 1, '123', '321'),
(11, 1, '213', '123'),
(12, 1, '123222', '12311'),
(15, 4, 'apple', 'jabłko'),
(17, 5, 'apple', 'jabłko'),
(18, 5, 'banana', 'banan'),
(19, 5, 'mango', 'mango'),
(23, 8, 'mango', 'mango'),
(24, 9, 'apyl', 'jabyłko'),
(26, 13, 'apple', 'jabłki'),
(27, 13, '21r3f', '123f3f34'),
(28, 13, '3f34f3', '34v34v'),
(30, 16, 'jabłko', 'apple'),
(190, 17, 'jabłko', 'apfel'),
(191, 30, 'dzień dobry', 'bonjour');

-- --------------------------------------------------------

--
-- Table structure for table `user_word_streaks`
--

CREATE TABLE `user_word_streaks` (
  `user_id` int(11) NOT NULL,
  `word_string` varchar(255) NOT NULL,
  `streak` int(11) DEFAULT 0,
  `is_learned` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user_word_streaks`
--

INSERT INTO `user_word_streaks` (`user_id`, `word_string`, `streak`, `is_learned`) VALUES
(4, 'bird', 3, 1),
(4, 'black', 1, 0),
(4, 'blue', 2, 0),
(4, 'cat', 0, 0),
(4, 'dog', 0, 0),
(4, 'fish', 0, 0),
(4, 'green', 3, 1),
(4, 'horse', 0, 0),
(4, 'red', 1, 0),
(4, 'yellow', 1, 0);

-- --------------------------------------------------------

--
-- Table structure for table `word_lists`
--

CREATE TABLE `word_lists` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `list_name` varchar(100) NOT NULL,
  `lang_from` varchar(10) NOT NULL DEFAULT 'pl',
  `lang_to` varchar(10) NOT NULL DEFAULT 'en',
  `status` enum('editing','ready') DEFAULT 'editing',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `level` enum('A1','A2','B1','B2','C1','C2','mixed') DEFAULT 'mixed',
  `word_type` enum('noun','verb','adjective','other','mixed') DEFAULT 'mixed'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `word_lists`
--

INSERT INTO `word_lists` (`id`, `user_id`, `list_name`, `lang_from`, `lang_to`, `status`, `created_at`, `level`, `word_type`) VALUES
(1, 3, 'nigers', 'pl', 'en', 'ready', '2026-02-10 14:02:09', 'mixed', 'mixed'),
(4, 3, '123333', 'pl', 'en', 'ready', '2026-02-10 22:05:40', 'mixed', 'mixed'),
(5, 3, 'efn67', 'pl', 'en', 'ready', '2026-02-10 22:22:44', 'mixed', 'mixed'),
(8, 3, 'epstein fuck niggers', 'pl', 'en', 'ready', '2026-02-11 22:18:48', 'mixed', 'mixed'),
(9, 3, '676767', 'pl', 'en', 'ready', '2026-02-12 19:29:07', 'mixed', 'mixed'),
(13, 3, 'niger', 'pl', 'en', 'ready', '2026-02-19 09:32:43', 'mixed', 'mixed'),
(16, 3, '123', 'pl', 'en', 'ready', '2026-03-03 07:46:31', 'mixed', 'mixed'),
(17, 4, '123', 'pl', 'de', 'ready', '2026-03-03 16:06:53', 'mixed', 'mixed'),
(30, 4, '3v3v4f23 3oivuber erwioercvb euievbeivu', 'pl', 'fr', 'ready', '2026-03-21 15:01:31', 'mixed', 'mixed');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `activity_logs`
--
ALTER TABLE `activity_logs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_daily_activity` (`user_id`,`activity_date`);

--
-- Indexes for table `friends`
--
ALTER TABLE `friends`
  ADD PRIMARY KEY (`user_id`,`friend_id`),
  ADD KEY `friend_id` (`friend_id`);

--
-- Indexes for table `hourly_logs`
--
ALTER TABLE `hourly_logs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_user_hour` (`user_id`,`log_date`,`log_hour`);

--
-- Indexes for table `public_words`
--
ALTER TABLE `public_words`
  ADD PRIMARY KEY (`id`),
  ADD KEY `list_id` (`list_id`);

--
-- Indexes for table `public_word_lists`
--
ALTER TABLE `public_word_lists`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `test_history`
--
ALTER TABLE `test_history`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_history` (`user_id`,`test_type`,`test_reference_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `nickname` (`nickname`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `user_achievements`
--
ALTER TABLE `user_achievements`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `user_test_streaks`
--
ALTER TABLE `user_test_streaks`
  ADD PRIMARY KEY (`user_id`,`test_type`,`test_id`);

--
-- Indexes for table `user_words`
--
ALTER TABLE `user_words`
  ADD PRIMARY KEY (`id`),
  ADD KEY `list_id` (`list_id`);

--
-- Indexes for table `user_word_streaks`
--
ALTER TABLE `user_word_streaks`
  ADD PRIMARY KEY (`user_id`,`word_string`);

--
-- Indexes for table `word_lists`
--
ALTER TABLE `word_lists`
  ADD PRIMARY KEY (`id`),
  ADD KEY `word_lists_ibfk_1` (`user_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `activity_logs`
--
ALTER TABLE `activity_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=59;

--
-- AUTO_INCREMENT for table `hourly_logs`
--
ALTER TABLE `hourly_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `public_words`
--
ALTER TABLE `public_words`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT for table `public_word_lists`
--
ALTER TABLE `public_word_lists`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `test_history`
--
ALTER TABLE `test_history`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=119;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `user_achievements`
--
ALTER TABLE `user_achievements`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `user_words`
--
ALTER TABLE `user_words`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=193;

--
-- AUTO_INCREMENT for table `word_lists`
--
ALTER TABLE `word_lists`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=33;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `activity_logs`
--
ALTER TABLE `activity_logs`
  ADD CONSTRAINT `activity_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `friends`
--
ALTER TABLE `friends`
  ADD CONSTRAINT `friends_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `friends_ibfk_2` FOREIGN KEY (`friend_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `public_words`
--
ALTER TABLE `public_words`
  ADD CONSTRAINT `public_words_ibfk_1` FOREIGN KEY (`list_id`) REFERENCES `public_word_lists` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `test_history`
--
ALTER TABLE `test_history`
  ADD CONSTRAINT `test_history_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_achievements`
--
ALTER TABLE `user_achievements`
  ADD CONSTRAINT `user_achievements_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_words`
--
ALTER TABLE `user_words`
  ADD CONSTRAINT `user_words_ibfk_1` FOREIGN KEY (`list_id`) REFERENCES `word_lists` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `word_lists`
--
ALTER TABLE `word_lists`
  ADD CONSTRAINT `word_lists_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
