export type FailureReason = 'not_found' | 'conflict';

export interface Failure {
  ok: false;
  reason: FailureReason;
  message: string;
}

export type Result<T> = { ok: true; value: T } | Failure;
