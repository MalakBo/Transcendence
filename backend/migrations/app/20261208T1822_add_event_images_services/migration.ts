#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/3c3e247aa237f84c41ab1dd20381167212cb4a12c31a0b294636d8171cd5f888/contract';
import endContract from '../../snapshots/3c3e247aa237f84c41ab1dd20381167212cb4a12c31a0b294636d8171cd5f888/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/e5b5d21f475017d01c752a0a1a8efac468f790c09a754f0cc5fb2baf4249b752/contract';
import startContract from '../../snapshots/e5b5d21f475017d01c752a0a1a8efac468f790c09a754f0cc5fb2baf4249b752/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'Event',
        column: col('images', 'text[]', {
          notNull: true,
          default: lit([]),
          codecRef: { codecId: 'pg/text@1', many: true },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Event',
        column: col('services', 'text[]', {
          notNull: true,
          default: lit([]),
          codecRef: { codecId: 'pg/text@1', many: true },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('coverImageUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('location', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'Event',
        constraint: 'Event_images_elem_not_null_2f12556f',
        expression: 'array_position("images", NULL) IS NULL',
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'Event',
        constraint: 'Event_services_elem_not_null_4d2c6c0f',
        expression: 'array_position("services", NULL) IS NULL',
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
