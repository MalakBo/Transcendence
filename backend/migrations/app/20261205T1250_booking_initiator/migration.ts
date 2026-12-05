#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/a08811b65621df06e7cd5dbee2ad5342835c6e0a0b40755e98836e9ad4480538/contract';
import endContract from '../../snapshots/a08811b65621df06e7cd5dbee2ad5342835c6e0a0b40755e98836e9ad4480538/contract.json' with { type: 'json' };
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
        table: 'Booking',
        column: col('initiatedBy', 'text', {
          notNull: true,
          default: lit('PROVIDER'),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'Booking',
        constraint: 'Booking_initiatedBy_check_9a881d16',
        expression: "\"initiatedBy\" IN ('ORGANIZER', 'PROVIDER')",
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
