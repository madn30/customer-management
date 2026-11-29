import { Router } from 'express';

import { sendFailure, sendInvalid } from '../shared/http-responses.ts';
import { customerIdSchema, customerInputSchema, listCustomersQuerySchema } from './customers.schema.ts';
import { CUSTOMER_NOT_FOUND, type CustomersService } from './customers.service.ts';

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

    const result = customers.create(body.data);
    if (!result.ok) {
      sendFailure(res, result);
      return;
    }

    res.status(201).json(result.value);
  });

  router.put('/:id', (req, res) => {
    const id = customerIdSchema.safeParse(req.params.id);
    if (!id.success) {
      sendFailure(res, CUSTOMER_NOT_FOUND);
      return;
    }

    const body = customerInputSchema.safeParse(req.body);
    if (!body.success) {
      sendInvalid(res, body.error);
      return;
    }

    const result = customers.update(id.data, body.data);
    if (!result.ok) {
      sendFailure(res, result);
      return;
    }

    res.json(result.value);
  });

  return router;
}
