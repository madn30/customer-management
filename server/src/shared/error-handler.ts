import { STATUS_CODES } from 'node:http';

import type { ErrorRequestHandler } from 'express';
import { z } from 'zod';

const clientErrorSchema = z.object({
  status: z.number().int().min(400).max(499),
});

export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
  const clientError = clientErrorSchema.safeParse(error);

  if (clientError.success) {
    const { status } = clientError.data;
    res.status(status).json({ message: STATUS_CODES[status] ?? 'Bad Request' });
    return;
  }

  console.error(error);
  res.status(500).json({ message: 'Internal Server Error' });
};
