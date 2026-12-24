DROP PROCEDURE IF EXISTS `migrate_user_role`;
CREATE PROCEDURE `migrate_user_role`()
main: BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE()
            AND TABLE_NAME = 'user'
            AND COLUMN_NAME = 'role'
    ) THEN
        ALTER TABLE `user`
            ADD COLUMN `role` enum('user','developer') NOT NULL DEFAULT 'user' AFTER `emailVerified`;
    END IF;

    UPDATE `user`
    SET `role` = 'user'
    WHERE `role` IS NULL OR `role` = '';
END;
CALL migrate_user_role();
DROP PROCEDURE migrate_user_role;
