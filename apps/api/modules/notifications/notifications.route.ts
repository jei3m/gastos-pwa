import { Router } from 'express';
import { getInvitationsAndNotifications } from './notifications.controller';

const notificationsRouter = Router();

// Get all notifications and invitations combined
notificationsRouter.get(
  '/',
  getInvitationsAndNotifications
);

// Get 1 specific notification by ID
notificationsRouter.get(
  '/:id',
  getInvitationsAndNotifications
);

export default notificationsRouter;
