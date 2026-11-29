import { randomUUID } from 'node:crypto';

import type { Failure, Result } from '../shared/result.ts';
import type { Customer, CustomerInput, CustomerList, ListCustomersQuery } from './customers.schema.ts';
import { SEED_CUSTOMERS } from './customers.seed.ts';

export interface CustomersService {
  list(query: ListCustomersQuery): CustomerList;
  create(input: CustomerInput): Result<Customer>;
  update(id: string, input: CustomerInput): Result<Customer>;
}

export const CUSTOMER_NOT_FOUND: Failure = {
  ok: false,
  reason: 'not_found',
  message: 'Customer not found',
};

const EMAIL_TAKEN: Failure = {
  ok: false,
  reason: 'conflict',
  message: 'A customer with this email already exists',
};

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
        return EMAIL_TAKEN;
      }

      const customer: Customer = {
        ...input,
        id: randomUUID(),
        createdAt: new Date().toISOString(),
      };
      customers.push(customer);
      return { ok: true, value: customer };
    },

    update(id, input) {
      const index = customers.findIndex((customer) => customer.id === id);
      const existing = customers[index];

      if (existing === undefined) {
        return CUSTOMER_NOT_FOUND;
      }
      if (emailTaken(input.email, id)) {
        return EMAIL_TAKEN;
      }

      const updated: Customer = { ...existing, ...input };
      customers[index] = updated;
      return { ok: true, value: updated };
    },
  };
}
