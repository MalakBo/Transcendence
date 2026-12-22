#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/9046d6ceeb430304b36dc2e5ad9052568ab4a576a25ac848c09341dd1ffb919a/contract';
import endContract from '../../snapshots/9046d6ceeb430304b36dc2e5ad9052568ab4a576a25ac848c09341dd1ffb919a/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/d729690486f2dd5bf41ebbc99c18edc17d5af55bd2d9fb5b145bbcf3a262a06a/contract';
import startContract from '../../snapshots/d729690486f2dd5bf41ebbc99c18edc17d5af55bd2d9fb5b145bbcf3a262a06a/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropTable({ schema: 'public', table: 'ProviderPortfolioPhoto' }),
      this.dropColumn({ schema: 'public', table: 'ProviderProfile', column: 'verified' }),
      this.dropColumn({ schema: 'public', table: 'ProviderService', column: 'isActive' }),
      this.dropCheckConstraint({
        schema: 'public',
        table: 'ServiceCategory',
        constraint: 'ServiceCategory_name_check_a7c52071',
      }),
      this.dropColumn({ schema: 'public', table: 'ServiceCategory', column: 'iconUrl' }),
      this.dropColumn({ schema: 'public', table: 'User', column: 'phone' }),
      this.setNotNull({ schema: 'public', table: 'User', column: 'password' }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
