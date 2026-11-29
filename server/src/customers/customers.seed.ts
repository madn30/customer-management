import type { Customer } from './customers.schema.ts';

export const SEED_CUSTOMERS: readonly Customer[] = [
  {
    id: '3f2b8c1e-5a47-4d09-9b6e-1c2d3e4f5a01',
    name: 'Eitan Biton',
    email: 'eitan.biton@example.com',
    status: 'inactive',
    createdAt: '2026-08-29T09:30:00.000Z',
  },
  {
    id: '3f2b8c1e-5a47-4d09-9b6e-1c2d3e4f5a02',
    name: 'Shira Katz',
    email: 'shira.katz@example.com',
    status: 'active',
    createdAt: '2026-09-11T14:05:00.000Z',
  },
  {
    id: '3f2b8c1e-5a47-4d09-9b6e-1c2d3e4f5a03',
    name: 'Omer Peretz',
    email: 'omer.peretz@example.com',
    status: 'pending',
    createdAt: '2026-09-25T08:15:00.000Z',
  },
  {
    id: '3f2b8c1e-5a47-4d09-9b6e-1c2d3e4f5a04',
    name: 'Tamar Friedman',
    email: 'tamar.friedman@example.com',
    status: 'active',
    createdAt: '2026-10-07T11:45:00.000Z',
  },
  {
    id: '3f2b8c1e-5a47-4d09-9b6e-1c2d3e4f5a05',
    name: 'Yossi Mizrahi',
    email: 'yossi.mizrahi@example.com',
    status: 'inactive',
    createdAt: '2026-10-21T16:20:00.000Z',
  },
  {
    id: '3f2b8c1e-5a47-4d09-9b6e-1c2d3e4f5a06',
    name: 'Noa Shapiro',
    email: 'noa.shapiro@example.com',
    status: 'active',
    createdAt: '2026-10-30T10:00:00.000Z',
  },
  {
    id: '3f2b8c1e-5a47-4d09-9b6e-1c2d3e4f5a07',
    name: 'Daniel Cohen',
    email: 'daniel.cohen@example.com',
    status: 'pending',
    createdAt: '2026-11-12T13:10:00.000Z',
  },
  {
    id: '3f2b8c1e-5a47-4d09-9b6e-1c2d3e4f5a08',
    name: 'Maya Levi',
    email: 'maya.levi@example.com',
    status: 'active',
    createdAt: '2026-11-18T07:55:00.000Z',
  },
];
