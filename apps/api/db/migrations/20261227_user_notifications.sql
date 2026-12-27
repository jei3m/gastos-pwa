DROP PROCEDURE IF EXISTS `migrate_user_notifications`;
CREATE PROCEDURE `migrate_user_notifications`()
main: BEGIN
    DECLARE v_user_charset VARCHAR(64);
    DECLARE v_user_collation VARCHAR(64);

    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.TABLES
        WHERE TABLE_SCHEMA = DATABASE()
            AND TABLE_NAME = 'user_notifications'
    ) THEN
        SELECT CHARACTER_SET_NAME, COLLATION_NAME
        INTO v_user_charset, v_user_collation
        FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE()
            AND TABLE_NAME = 'user'
            AND COLUMN_NAME = 'id';

        SET @create_user_notifications = CONCAT(
            'CREATE TABLE IF NOT EXISTS `user_notifications` (',
            '`id` char(36) NOT NULL,',
            '`title` varchar(100) NOT NULL,',
            '`content` text,',
            '`action_href` varchar(500) DEFAULT NULL,',
            '`icon` varchar(20) DEFAULT NULL,',
            '`created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,',
            '`is_read` TINYINT NOT NULL DEFAULT 0,',
            '`ref_user_id` varchar(36) NOT NULL,',
            'PRIMARY KEY (`id`),',
            'KEY `fk_user_id_user_notifications_idx` (`ref_user_id`),',
            'CONSTRAINT `fk_user_id_user_notifications` FOREIGN KEY (`ref_user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE',
            ') ENGINE=InnoDB DEFAULT CHARSET=', v_user_charset, ' COLLATE ', v_user_collation
        );

        PREPARE stmt FROM @create_user_notifications;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
    END IF;
END;
CALL migrate_user_notifications();
DROP PROCEDURE migrate_user_notifications;
