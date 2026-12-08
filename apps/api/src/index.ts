import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { initDatabase, pool } from './db/pool.js';
import { errorHandler } from './utils/errors.js';
import { authRouter } from './routes/auth.js';
import { profileRouter } from './routes/profile.js';
import { listsRouter } from './routes/lists.js';
import { publicTestsRouter } from './routes/publicTests.js';
import { historyRouter } from './routes/history.js';
import { statsRouter } from './routes/stats.js';
import { masteryRouter } from './routes/mastery.js';
import { leaderboardRouter } from './routes/leaderboard.js';

const app = express();

app.use(
  cors({
    origin: env.corsOrigin === '*' ? true : env.corsOrigin.split(',').map((o) => o.trim()),
  }),
);
app.use(express.json());

app.get('/api/v1/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/v1/auth', authRouter);
app.use('/api/v1', profileRouter);
app.use('/api/v1', listsRouter);
app.use('/api/v1', publicTestsRouter);
app.use('/api/v1', historyRouter);
app.use('/api/v1', statsRouter);
app.use('/api/v1', masteryRouter);
app.use('/api/v1', leaderboardRouter);

app.use(errorHandler);

process.on('uncaughtException', (err) => {
  console.error('CRITICAL: Uncaught Exception:', err);
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  console.error('CRITICAL: Unhandled Rejection:', reason);
});

initDatabase()
  .then(() => {
    const server = app.listen(env.port, () => {
      console.log(`Voclang API running on http://localhost:${env.port}/api/v1`);
    });

    const shutdown = () => {
      server.close(async () => {
        await pool.end();
        process.exit(0);
      });
    };
    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  })
  .catch((err) => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });
