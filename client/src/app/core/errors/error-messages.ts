const UNEXPECTED_ERROR_MESSAGE = 'Something went wrong on our side. Your data is safe — try again in a moment.';

const UNREACHABLE_MESSAGE = 'We couldn’t reach the server. Check your connection and try again.';

export function toGlobalErrorMessage(httpStatus: number | undefined): string {
  return httpStatus === 0 ? UNREACHABLE_MESSAGE : UNEXPECTED_ERROR_MESSAGE;
}
