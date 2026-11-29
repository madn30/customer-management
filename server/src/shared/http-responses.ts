import type { Response } from 'express';
import { z } from 'zod';

export function sendInvalid(res: Response, error: z.ZodError): void {
  res.status(400).json({ message: 'Invalid request', ...z.flattenError(error) });
}
