import { Router } from 'express';
import {
  getInvitationsAndNotifications,
  getNotificationsAndInvitationsCount,
  markNotification,
} from './notifications.controller';

const notificationsRouter = Router();

// Get all notifications and invitations combined
notificationsRouter.get(
  '/',
  getInvitationsAndNotifications
);

notificationsRouter.get(
  '/count',
  getNotificationsAndInvitationsCount
);

// Get 1 specific notification by ID
notificationsRouter.get(
  '/:id',
  getInvitationsAndNotifications
);

// Mark notification as read or unread
notificationsRouter.put('/:id/mark', markNotification);

export default notificationsRouter;
