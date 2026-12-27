import type { RowDataPacket } from 'mysql2';
import { db } from '../../lib/db.ts';
import { success, fail } from '../../utils/response.ts';
import type { Request, Response } from 'express';
import {
  getNotificationsAndInvitationsQuery,
  getNotificationByID,
  markUserNotificationQuery,
} from './notifications.sql.ts';
import type { responseRow } from '../../lib/types.ts';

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
        ? getNotificationByID()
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

// Mark notification as read or unread
export const markNotification = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const userID = req.userID;

    const [resultCreate] = await db.query<responseRow[]>(
      markUserNotificationQuery(),
      {
        status,
        id,
        userID,
      }
    );

    const parsedData = JSON.parse(
      resultCreate[1][0].response
    );

    if (parsedData.responseCode !== 200) {
      return fail(
        res,
        parsedData.responseCode,
        parsedData.responseMessage
      );
    }

    return success(res, {
      data: parsedData,
    });
  } catch (error) {
    return fail(
      res,
      500,
      error instanceof Error
        ? error.message
        : 'Failed to Mark Notification'
    );
  }
};
