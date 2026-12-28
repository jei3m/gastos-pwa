// Get Notifications and Invitations by userID
export const getNotificationsAndInvitationsQuery = () => {
  return `
    WITH invitations_cte AS (
      SELECT
        i.id,
        'Account Invitation' AS title,
        CONCAT(COALESCE(u.name, 'Someone'), ' has invited you to join ', a.name) AS content,
        CONCAT('/invitations/accept?token=', i.token) AS actionHref,
        'user' AS icon,
        i.status <> 'pending' AS isRead,
        i.created_at AS createdAt
      FROM invitations i
        JOIN accounts a ON i.ref_accounts_id = a.id
        JOIN user u ON i.invited_by = u.id
      WHERE i.ref_user_id = :userID
    ),
    user_notifications_cte AS (
      SELECT
        id,
        title,
        content,
        action_href AS actionHref,
        icon,
        created_at AS createdAt,
        is_read AS isRead,
        ref_user_id AS refUserID
      FROM user_notifications
      WHERE ref_user_id = :userID
    )
    SELECT
      DATE(createdAt) AS date,
      JSON_ARRAYAGG(
        JSON_OBJECT(
          'id', id,
          'title', title,
          'content', content,
          'actionHref', actionHref,
          'icon', icon,
          'isRead', isRead
        )
      ) AS details
    FROM (
      SELECT
        id,
        title,
        content,
        actionHref,
        icon,
        isRead,
        createdAt
      FROM invitations_cte

      UNION ALL

      SELECT
        id,
        title,
        content,
        actionHref,
        icon,
        isRead,
        createdAt
      FROM user_notifications_cte
    ) AS invitations_and_notifications_union
    GROUP BY DATE(createdAt)
    ORDER BY DATE(createdAt) DESC
    LIMIT :limit
		OFFSET :offset;
  `;
};

// Get Notifications and Invitations count by userID or isRead
export const getNotifsAndInvsCountQuery = () => {
  return `
    WITH invitations_cte AS (
      SELECT i.id AS id
      FROM invitations i
      WHERE i.ref_user_id = :userID
        AND (
          :isRead IS NULL
          OR (:isRead = 1 AND i.status = 'pending')
          OR (:isRead = 0 AND i.status <> 'pending')
        )
    ),
    user_notifications_cte AS (
      SELECT id
      FROM user_notifications
      WHERE ref_user_id = :userID
        AND (:isRead IS NULL OR is_read = :isRead)
    )
    SELECT
      COUNT (id) AS count
    FROM (
      SELECT id
      FROM invitations_cte

      UNION ALL

      SELECT id
      FROM user_notifications_cte
    ) AS invitations_and_notifications_union
  `;
};

// Get user notifications by ID
export const getNotificationByID = () => {
  return `
    SELECT
      id,
      title,
      content,
      action_href AS actionHref,
      icon,
      created_at AS createdAt,
      is_read AS isRead,
      ref_user_id AS refUserID
    FROM user_notifications
    WHERE id = :id
      AND ref_user_id = :userID
    LIMIT 1;
  `;
};

export const markUserNotificationQuery = () => {
  return `
    CALL mark_user_notifications(
      :status,
      :id,
      :userID,
      FALSE,
      @response
    );
		SELECT @response AS response;
  `;
};
