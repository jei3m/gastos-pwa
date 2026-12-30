import { Router } from 'express';
import {
  getInvitation,
  respondToInvitation,
} from './invitations.controller.ts';

const invitationsRouter = Router();

// Fetch invitation details
invitationsRouter.get('/:token', getInvitation);

// Accept or decline an invitation
invitationsRouter.post('/:token', respondToInvitation);

export default invitationsRouter;
