import type { RowDataPacket } from 'mysql2';
import { db } from '../../lib/db.ts';
import { success, fail } from '../../utils/response.ts';
import type { Request, Response } from 'express';
import {
  getNotificationsAndInvitationsQuery,
  getNotificationsByID,
} from './notifications.sql.ts';

// Fetch invitations and notifications
export const getInvitationsAndNotifications = async (
  req: Request,
  res: Response
) => {
  try {
    const userID = req.userID;
    const { id } = req.params;

    if (!userID) {
      return fail(res, 400, 'User ID is required');
    }

    const [rows] = await db.query<RowDataPacket[]>(
      id
        ? getNotificationsByID()
        : getNotificationsAndInvitationsQuery(),
      { userID, id }
    );

    return success(res, { data: rows });
  } catch (error) {
    return fail(
      res,
      500,
      error instanceof Error
        ? error.message
        : 'Failed to fetch notifications'
    );
  }
};
