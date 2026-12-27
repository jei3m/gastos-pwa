DROP PROCEDURE IF EXISTS `migrate_invitations_declined_status`;
CREATE PROCEDURE `migrate_invitations_declined_status`()
main: BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE()
            AND TABLE_NAME = 'invitations'
            AND COLUMN_NAME = 'status'
            AND COLUMN_TYPE LIKE '%declined%'
    ) THEN
        ALTER TABLE `invitations`
            MODIFY COLUMN `status` enum('pending','accepted','declined') DEFAULT 'pending';
    END IF;
END;
CALL migrate_invitations_declined_status();
DROP PROCEDURE migrate_invitations_declined_status;
