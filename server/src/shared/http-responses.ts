import type { Response } from 'express';
import { z } from 'zod';

import type { Failure, FailureReason } from './result.ts';

const STATUS_BY_REASON: Record<FailureReason, number> = {
  not_found: 404,
  conflict: 409,
};

export function sendInvalid(res: Response, error: z.ZodError): void {
  res.status(400).json({ message: 'Invalid request', ...z.flattenError(error) });
}

export function sendFailure(res: Response, failure: Failure): void {
  res.status(STATUS_BY_REASON[failure.reason]).json({ message: failure.message });
}
