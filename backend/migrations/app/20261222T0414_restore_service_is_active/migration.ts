#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/6778313ff560cd389654db39664004cd961f785e4a2960d2848c164296aa298d/contract';
import endContract from '../../snapshots/6778313ff560cd389654db39664004cd961f785e4a2960d2848c164296aa298d/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/9046d6ceeb430304b36dc2e5ad9052568ab4a576a25ac848c09341dd1ffb919a/contract';
import startContract from '../../snapshots/9046d6ceeb430304b36dc2e5ad9052568ab4a576a25ac848c09341dd1ffb919a/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'ProviderService',
        column: col('isActive', 'bool', {
          notNull: true,
          default: lit(true),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
