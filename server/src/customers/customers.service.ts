import { randomUUID } from 'node:crypto';

import { HttpError } from '../shared/http-error.ts';
import type { Customer, CustomerInput, CustomerList, ListCustomersQuery } from './customers.schema.ts';
import { SEED_CUSTOMERS } from './customers.seed.ts';

export interface CustomersService {
  list(query: ListCustomersQuery): CustomerList;
  create(input: CustomerInput): Customer;
  update(id: string, input: CustomerInput): Customer;
}

export function createCustomersService(seed: readonly Customer[] = SEED_CUSTOMERS): CustomersService {
  const customers = seed.map((customer) => ({ ...customer }));

  const emailTaken = (email: string, exceptId?: string): boolean =>
    customers.some((customer) => customer.email === email && customer.id !== exceptId);

  return {
    list({ q, status, sort, order }) {
      const term = q.toLowerCase();
      const direction = order === 'asc' ? 1 : -1;
      const matching = customers.filter(
        (customer) => customer.name.toLowerCase().includes(term) || customer.email.includes(term),
      );

      const counts: CustomerList['counts'] = { all: matching.length, active: 0, pending: 0, inactive: 0 };
      for (const customer of matching) {
        counts[customer.status] += 1;
      }

      const items = matching
        .filter((customer) => status === undefined || customer.status === status)
        .sort((a, b) => direction * a[sort].localeCompare(b[sort], 'en', { sensitivity: 'base' }));

      return { items, counts, total: customers.length };
    },

    create(input) {
      if (emailTaken(input.email)) {
        throw new HttpError(409);
      }

      const customer: Customer = {
        ...input,
        id: randomUUID(),
        createdAt: new Date().toISOString(),
      };
      customers.push(customer);
      return customer;
    },

    update(id, input) {
      const index = customers.findIndex((customer) => customer.id === id);
      const existing = customers[index];

      if (existing === undefined) {
        throw new HttpError(404);
      }
      if (emailTaken(input.email, id)) {
        throw new HttpError(409);
      }

      const updated: Customer = { ...existing, ...input };
      customers[index] = updated;
      return updated;
    },
  };
}
