import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { toNodeHandler } from 'better-auth/node';
import { auth } from './lib/auth.ts';
import { requireAuth } from './middleware/auth.middleware.ts';
import { rateLimit } from './middleware/rate-limit.middleware.ts';
import {
  notFound,
  errorHandler,
} from './middleware/error.middleware.ts';
import accountsRouter from './modules/accounts/accounts.route.ts';
import categoriesRouter from './modules/categories/categories.route.ts';
import transactionsRouter from './modules/transactions/transactions.route.ts';
import invitationsRouter from './modules/invitations/invitations.route.ts';
import exportRouter from './modules/export/export.route.ts';
import insightsRouter from './modules/insights/insights.route.ts';
import usersRouter from './modules/users/user.route.ts';
import notificationsRouter from './modules/notifications/notifications.route.ts';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.ORIGIN_URL,
    credentials: true,
  })
);

// Better Auth must receive the raw request body, so it is mounted
// before express.json().
app.use((req, res, next) => {
  if (req.path.startsWith('/api/auth')) {
    return toNodeHandler(auth)(req, res);
  }
  next();
});

app.use(express.json());

app.get('/', (_req, res) => {
  res.send('API is Running! 🎉');
});

app.use(
  '/api/accounts',
  requireAuth,
  rateLimit,
  accountsRouter
);

app.use(
  '/api/categories',
  requireAuth,
  rateLimit,
  categoriesRouter
);

app.use(
  '/api/transactions',
  requireAuth,
  rateLimit,
  transactionsRouter
);

app.use(
  '/api/invitations',
  requireAuth,
  rateLimit,
  invitationsRouter
);

app.use(
  '/api/export',
  requireAuth,
  rateLimit,
  exportRouter
);

app.use(
  '/api/insights',
  requireAuth,
  rateLimit,
  insightsRouter
);

app.use('/api/users', requireAuth, rateLimit, usersRouter);

app.use(
  '/api/notifications',
  requireAuth,
  rateLimit,
  notificationsRouter
);

app.use(notFound);
app.use(errorHandler);

if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`Server is running on PORT: ${PORT}`);
  });
}

export default app;
