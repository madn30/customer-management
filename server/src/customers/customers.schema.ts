import { z } from 'zod';

const customerStatusSchema = z.enum(['active', 'pending', 'inactive']);

export const customerInputSchema = z.strictObject({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  status: customerStatusSchema,
});

export const customerIdSchema = z.uuid();

export const listCustomersQuerySchema = z.strictObject({
  q: z.string().trim().max(100).default(''),
  status: customerStatusSchema.optional(),
  sort: z.enum(['name', 'email', 'status', 'createdAt']).default('createdAt'),
  order: z.enum(['asc', 'desc']).default('desc'),
});

export type CustomerStatus = z.infer<typeof customerStatusSchema>;
export type CustomerInput = z.infer<typeof customerInputSchema>;
export type ListCustomersQuery = z.infer<typeof listCustomersQuerySchema>;

export interface Customer extends CustomerInput {
  id: string;
  createdAt: string;
}

export interface CustomerList {
  items: Customer[];
  counts: Record<'all' | CustomerStatus, number>;
  total: number;
}
