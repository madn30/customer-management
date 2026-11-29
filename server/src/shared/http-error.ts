import { STATUS_CODES } from 'node:http';

export class HttpError extends Error {
  readonly status: number;

  constructor(status: number) {
    super(STATUS_CODES[status]);
    this.status = status;
  }
}
