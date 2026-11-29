import { Tab } from '../../../shared/components/tabs/tabs.component';
import {
  CustomerList,
  CustomerSort,
  CustomerSortField,
  CustomersQuery,
  ListParams,
  ListView,
  StatusCounts,
  StatusFilter,
} from './customers.model';
import {
  DEFAULT_SORT,
  QUERY_PARAMS,
  SEARCH_MAX_LENGTH,
  SORT_COLUMNS,
  SORT_ORDERS,
  STATUS_FILTERS,
  STATUS_LABELS,
  VALIDATION_MESSAGES,
} from './customers.config';

export function nextSort(current: CustomerSort, field: CustomerSortField): CustomerSort {
  if (current.field !== field) {
    return { field, order: 'asc' };
  }
  return { field, order: current.order === 'asc' ? 'desc' : 'asc' };
}

export function toFilterTabs(counts: StatusCounts | undefined, selected: StatusFilter): Tab<StatusFilter>[] {
  return STATUS_FILTERS.map((value) => ({
    value,
    label: value === 'all' ? 'All' : STATUS_LABELS[value],
    count: counts?.[value],
    selected: value === selected,
  }));
}

export function toListParams(params: { get(name: string): string | null }): ListParams {
  const field = SORT_COLUMNS.find((column) => column.field === params.get(QUERY_PARAMS.sort))?.field;
  const order = SORT_ORDERS.find((sortOrder) => sortOrder === params.get(QUERY_PARAMS.order));

  return {
    term: (params.get(QUERY_PARAMS.term) ?? '').trim().slice(0, SEARCH_MAX_LENGTH),
    statusFilter: STATUS_FILTERS.find((statusFilter) => statusFilter === params.get(QUERY_PARAMS.status)) ?? 'all',
    sort: field && order ? { field, order } : DEFAULT_SORT,
  };
}

export function toCustomersQuery({ term, statusFilter, sort }: ListParams): CustomersQuery {
  return {
    q: term,
    sort: sort.field,
    order: sort.order,
    ...(statusFilter === 'all' ? {} : { status: statusFilter }),
  };
}

export function toListView(list: CustomerList | undefined): ListView {
  if (!list) {
    return 'pending';
  }
  if (list.items.length > 0) {
    return 'list';
  }
  return list.total === 0 ? 'empty' : 'no-results';
}

export function firstValidationMessage(errors: Record<string, unknown> | null): string | null {
  const key = Object.keys(errors ?? {})[0];
  if (key === undefined) {
    return null;
  }
  return VALIDATION_MESSAGES[key] ?? 'This value is not valid.';
}
