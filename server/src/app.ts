import express, { type Express } from 'express';

import { createCustomersRouter } from './customers/customers.routes.ts';
import { createCustomersService, type CustomersService } from './customers/customers.service.ts';
import { createHealthRouter } from './health/health.routes.ts';
import { errorHandler } from './shared/error-handler.ts';

export function createApp(customers: CustomersService = createCustomersService()): Express {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.use('/api/health', createHealthRouter());
  app.use('/api/customers', createCustomersRouter(customers));

  app.use('/api', (_req, res) => {
    res.status(404).json({ message: 'Not Found' });
  });

  app.use(errorHandler);

  return app;
}
