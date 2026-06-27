import express from 'express';
import cors from 'cors';
import path from 'path';
import { env } from './config/env';
import { errorHandler } from './middleware/error.middleware';

import authRouter from './modules/auth/auth.router';
import usersRouter from './modules/users/users.router';
import projectsRouter from './modules/projects/projects.router';
import blogRouter from './modules/blog/blog.router';
import connectionsRouter from './modules/connections/connections.router';
import notificationsRouter from './modules/notifications/notifications.router';

const app = express();

app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve local upload files statically
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes mapping
app.use('/api/auth', authRouter);
app.use('/api/users', usersRouter);
app.use('/api/projects', projectsRouter);
app.use('/api/blog', blogRouter);
app.use('/api/connections', connectionsRouter);
app.use('/api/notifications', notificationsRouter);

// Global Error Handler
app.use(errorHandler);

export default app;
