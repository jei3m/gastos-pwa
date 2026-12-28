import type { RowDataPacket } from 'mysql2';
import { db } from '../../lib/db.ts';
import { success, fail } from '../../utils/response.ts';
import type { Request, Response } from 'express';
import {
  getNotificationsAndInvitationsQuery,
  getNotificationByID,
  markUserNotificationQuery,
  getNotifsAndInvsCountQuery,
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
    const limit = 10;
    const page = parseInt(
      (req.query.page as string) || '1',
      10
    );
    const offset = (page - 1) * limit;

    if (!userID) {
      return fail(res, 400, 'User ID is required');
    }

    const [notificationsCount] = await db.query<
      RowDataPacket[]
    >(getNotifsAndInvsCountQuery(), {
      userID,
      isRead: null,
    });

    const [rows] = await db.query<RowDataPacket[]>(
      id
        ? getNotificationByID()
        : getNotificationsAndInvitationsQuery(),
      {
        userID,
        id,
        limit,
        offset,
      }
    );

    const hasMore =
      offset + limit < notificationsCount[0].count;

    return success(res, {
      ...(!id && {
        hasMore: hasMore,
        currentPage: page,
      }),
      data: rows,
    });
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

export const getNotificationsAndInvitationsCount = async (
  req: Request,
  res: Response
) => {
  try {
    const userID = req.userID;
    const { isRead } = req.query;

    console.log(isRead);

    if (!userID) {
      return fail(res, 400, 'User ID is required');
    }

    const [unreadCount] = await db.query<RowDataPacket[]>(
      getNotifsAndInvsCountQuery(),
      {
        userID,
        isRead: isRead === 'true' ? 1 : 0,
      }
    );

    return success(res, {
      data: unreadCount,
    });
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
