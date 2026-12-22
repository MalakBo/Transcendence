#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/33192917920e56c29774e82c78b3254dbd62cb7d0eedc05abf471daeb48a4141/contract';
import startContract from '../../snapshots/33192917920e56c29774e82c78b3254dbd62cb7d0eedc05abf471daeb48a4141/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/d729690486f2dd5bf41ebbc99c18edc17d5af55bd2d9fb5b145bbcf3a262a06a/contract';
import endContract from '../../snapshots/d729690486f2dd5bf41ebbc99c18edc17d5af55bd2d9fb5b145bbcf3a262a06a/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropCheckConstraint({
        schema: 'public',
        table: 'Event',
        constraint: 'Event_status_check_072898d6',
      }),
      this.dropColumn({ schema: 'public', table: 'Event', column: 'status' }),
      this.dropTable({ schema: 'public', table: 'EventRequiredService' }),
      this.dropTable({ schema: 'public', table: 'ProviderAvailability' }),
      this.dropTable({ schema: 'public', table: 'Review' }),
      this.dropConstraint({ schema: 'public', table: 'User', constraint: 'User_googleId_key' }),
      this.dropColumn({ schema: 'public', table: 'User', column: 'googleId' }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
