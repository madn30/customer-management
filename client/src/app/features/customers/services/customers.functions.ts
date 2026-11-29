import { Tab } from '../../../shared/components/tabs/tabs.component';
import { CustomerSort, CustomerSortField, ListView, StatusCounts, StatusFilter } from './customers.model';
import { STATUS_FILTERS, STATUS_LABELS, VALIDATION_MESSAGES } from './customers.config';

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

export function toListView(loaded: boolean, count: number, total: number): ListView {
  if (count > 0) {
    return 'list';
  }
  if (!loaded) {
    return 'pending';
  }
  return total === 0 ? 'empty' : 'no-results';
}

export function firstValidationMessage(errors: Record<string, unknown> | null): string | null {
  const key = Object.keys(errors ?? {})[0];
  if (key === undefined) {
    return null;
  }
  return VALIDATION_MESSAGES[key] ?? 'This value is not valid.';
}
