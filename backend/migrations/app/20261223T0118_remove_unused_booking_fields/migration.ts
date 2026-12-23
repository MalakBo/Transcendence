#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/cb0ad8d410edfd9e82e22dc33d1b7552b34b7e0144171dc3125a802c85168259/contract';
import startContract from '../../snapshots/cb0ad8d410edfd9e82e22dc33d1b7552b34b7e0144171dc3125a802c85168259/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/d4c36a774b0f2e20ca6e3af4d92909950a1ef70f5ad4c0acdf045a02b8f353fe/contract';
import endContract from '../../snapshots/d4c36a774b0f2e20ca6e3af4d92909950a1ef70f5ad4c0acdf045a02b8f353fe/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropCheckConstraint({
        schema: 'public',
        table: 'Booking',
        constraint: 'Booking_status_check_fcf883e8',
      }),
      this.dropColumn({ schema: 'public', table: 'Booking', column: 'agreedPrice' }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'Booking',
        constraint: 'Booking_status_check_904c6455',
        expression: "\"status\" IN ('PENDING', 'ACCEPTED', 'REJECTED')",
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
