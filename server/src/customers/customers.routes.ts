import { Router } from 'express';

import { HttpError } from '../shared/http-error.ts';
import { sendInvalid } from '../shared/http-responses.ts';
import { customerIdSchema, customerInputSchema, listCustomersQuerySchema } from './customers.schema.ts';
import type { CustomersService } from './customers.service.ts';

export function createCustomersRouter(customers: CustomersService): Router {
  const router = Router();

  router.get('/', (req, res) => {
    const query = listCustomersQuerySchema.safeParse(req.query);
    if (!query.success) {
      sendInvalid(res, query.error);
      return;
    }

    res.json(customers.list(query.data));
  });

  router.post('/', (req, res) => {
    const body = customerInputSchema.safeParse(req.body);
    if (!body.success) {
      sendInvalid(res, body.error);
      return;
    }

    res.status(201).json(customers.create(body.data));
  });

  router.put('/:id', (req, res) => {
    const id = customerIdSchema.safeParse(req.params.id);
    if (!id.success) {
      throw new HttpError(404);
    }

    const body = customerInputSchema.safeParse(req.body);
    if (!body.success) {
      sendInvalid(res, body.error);
      return;
    }

    res.json(customers.update(id.data, body.data));
  });

  return router;
}
