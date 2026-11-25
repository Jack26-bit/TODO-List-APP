import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { pathToFileURL } from 'node:url';
import taskRoutes from './routes/taskRoutes.js';
import { checkConnection } from './config/database.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';

function buildCorsOptions() {
  const allowedOrigins = [];

  if (process.env.APP_URL) {
    allowedOrigins.push(process.env.APP_URL.trim());
  }

  return {
    origin(origin, callback) {
      // Allow same-origin / server-to-server / curl requests without an Origin header
      if (!origin) {
        return callback(null, true);
      }

      if (
        allowedOrigins.length === 0 ||
        allowedOrigins.includes(origin) ||
        origin.startsWith('http://localhost:') ||
        origin.startsWith('http://127.0.0.1:')
      ) {
        return callback(null, true);
      }

      return callback(new Error('Origin not allowed by CORS policy.'));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  };
}

export function createApiApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('etag', false);
  app.use(cors(buildCorsOptions()));
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));
  app.use('/api', (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    next();
  });

  app.get('/api/health', async (req, res) => {
    const dbStatus = await checkConnection();
    res.status(dbStatus.connected ? 200 : 503).json({
      success: dbStatus.connected,
      service: 'cadence-tasks-api',
      database: dbStatus,
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/tasks', taskRoutes);

  app.use('/api', notFoundHandler);
  app.use(errorHandler);

  return app;
}

const isDirectExecution =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectExecution) {
  const PORT = Number(process.env.PORT) || 5000;
  const app = createApiApp();

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Express MVC backend listening on http://0.0.0.0:${PORT}`);
  });
}
