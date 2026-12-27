CREATE TABLE IF NOT EXISTS `user_notifications` (
  `id` char(36) NOT NULL,
  `title` varchar(100) NOT NULL,
  `content` text,
  `action_href` varchar(500) DEFAULT NULL,
  `icon` varchar(20) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `is_read` TINYINT NOT NULL DEFAULT 0,
  `ref_user_id` varchar(36) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_user_id_user_notifications_idx` (`ref_user_id`),
  CONSTRAINT `fk_user_id_user_notifications` FOREIGN KEY (`ref_user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

