import { CustomerSort, CustomerStatus, SortColumn, SortOrder, StatusFilter, StatusOption } from './customers.model';

export const SEARCH_DEBOUNCE_MS = 300;
export const SEARCH_MAX_LENGTH = 100;
export const NAME_MAX_LENGTH = 100;
export const EMAIL_MAX_LENGTH = 254;
export const EMAIL_PATTERN = /^(?!\.)(?!.*\.\.)([a-z0-9_'+\-.]*)[a-z0-9_+-]@([a-z0-9][a-z0-9-]*\.)+[a-z]{2,}$/i;

export const QUERY_PARAMS = { term: 'q', status: 'status', sort: 'sort', order: 'order' } as const;

export const DEFAULT_SORT: CustomerSort = { field: 'createdAt', order: 'desc' };

export const SORT_ORDERS: readonly SortOrder[] = ['asc', 'desc'];

export const SORT_COLUMNS: readonly SortColumn[] = [
  { field: 'name', header: 'Customer' },
  { field: 'email', header: 'Email' },
  { field: 'status', header: 'Status' },
  { field: 'createdAt', header: 'Created' },
];

export const STATUS_LABELS: Record<CustomerStatus, string> = {
  active: 'Active',
  pending: 'Pending',
  inactive: 'Inactive',
};

const CUSTOMER_STATUSES: readonly CustomerStatus[] = ['active', 'pending', 'inactive'];

export const STATUS_OPTIONS: readonly StatusOption[] = CUSTOMER_STATUSES.map((value) => ({
  value,
  label: STATUS_LABELS[value],
}));

export const STATUS_FILTERS: readonly StatusFilter[] = ['all', ...CUSTOMER_STATUSES];

export const VALIDATION_MESSAGES: Record<string, string> = {
  required: 'This field is required.',
  maxlength: 'This value is too long.',
  email: 'Enter a valid email address, like name@company.com',
  taken: 'A customer with this email already exists.',
};
