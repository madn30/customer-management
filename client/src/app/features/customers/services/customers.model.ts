export type CustomerStatus = 'active' | 'pending' | 'inactive';

export interface Customer {
  id: string;
  name: string;
  email: string;
  status: CustomerStatus;
  createdAt: string;
}

export type CustomerInput = Pick<Customer, 'name' | 'email' | 'status'>;

export type CustomerSortField = 'name' | 'email' | 'status' | 'createdAt';

export type SortOrder = 'asc' | 'desc';

export type StatusCounts = Record<'all' | CustomerStatus, number>;

export interface CustomerList {
  items: Customer[];
  counts: StatusCounts;
  total: number;
}

export interface CustomersQuery {
  q: string;
  status?: CustomerStatus;
  sort: CustomerSortField;
  order: SortOrder;
}

export type ListView = 'pending' | 'empty' | 'no-results' | 'list';

export interface CustomerSort {
  field: CustomerSortField;
  order: SortOrder;
}

export interface SortColumn {
  field: CustomerSortField;
  header: string;
}

export interface StatusOption {
  value: CustomerStatus;
  label: string;
}

export type StatusFilter = 'all' | CustomerStatus;

export interface ListParams {
  term: string;
  statusFilter: StatusFilter;
  sort: CustomerSort;
}

export interface CustomerFormModalState {
  customer?: Customer;
}

export type CustomerFormField = 'name' | 'email';

export interface SubmitResult {
  ok: boolean;
  invalidField?: CustomerFormField;
}
