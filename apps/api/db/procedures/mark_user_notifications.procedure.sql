-- Gastos stored procedure: mark_user_notifications
-- Applied by db/migrate.ts. DELIMITER directives are intentionally omitted; the
-- server parses the compound BEGIN ... END body when the file is executed as a batch.

DROP PROCEDURE IF EXISTS `mark_user_notifications`;
CREATE PROCEDURE `mark_user_notifications`(

    IN p_status ENUM(
        'read',
        'unread'
    ),
    IN p_user_notifications_id CHAR(36),
    IN p_user_id CHAR(36),
    IN p_is_internal BOOLEAN,

    OUT p_response JSON
)
BEGIN
    DECLARE v_user_notifications_id CHAR(36) DEFAULT NULL;
	DECLARE v_is_read TINYINT;
	DECLARE v_ref_user_id CHAR(36);
    DECLARE v_should_commit BOOLEAN DEFAULT FALSE;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        IF NOT p_is_internal THEN
            ROLLBACK;
        END IF;
        RESIGNAL;
    END;

    IF NOT p_is_internal THEN
        START TRANSACTION;
    END IF;

    main: BEGIN
        -- Get notification details
        SELECT 
			id,
			is_read,
			ref_user_id
		INTO
			v_user_notifications_id,
			v_is_read,
			v_ref_user_id
		FROM user_notifications
		WHERE id = p_user_notifications_id
			AND ref_user_id = p_user_id
		LIMIT 1;

        -- Validate notification if existing
        IF v_user_notifications_id IS NULL THEN
            SET p_response = JSON_OBJECT(
                'responseCode', 404,
                'responseMessage', 'Notification not found'
            );
            LEAVE main;
        END IF;

        -- Validate p_status with current status of the notification
        IF (p_status = 'read' AND v_is_read = 1) OR (p_status = 'unread' AND v_is_read = 0) THEN
            SET p_response = JSON_OBJECT(
                'responseCode', 409,
                'responseMessage', IF(
                    p_status = 'read',
                    'Notification is already marked as read',
                    'Notification is already marked as unread'
                )
            );
            LEAVE main;
        END IF;

        -- No validations triggered, UPDATE row
        UPDATE user_notifications
        SET is_read = CASE p_status
            WHEN 'read' THEN 1
            WHEN 'unread' THEN 0
        END
        WHERE id = p_user_notifications_id
            AND ref_user_id = p_user_id
        LIMIT 1;

        -- Proceed to commit, return success
        SET v_should_commit = TRUE;
        SET p_response = JSON_OBJECT(
            'responseCode', 200,
            'responseMessage', IF(
                p_status = 'read',
                'Notification Marked as Read Successfully',
                'Notification Marked as Unread Successfully'
            )
        );
    END main;

    IF NOT p_is_internal THEN
        IF v_should_commit THEN
            COMMIT;
        ELSE
            ROLLBACK;
        END IF;
    END IF;
END;
