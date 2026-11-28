#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/6bab69799970fc25c23dcb74c424ad3d9958b9bfd3d2c9db1dbad00e3f1732ea/contract';
import endContract from '../../snapshots/6bab69799970fc25c23dcb74c424ad3d9958b9bfd3d2c9db1dbad00e3f1732ea/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/f406e2ea6dfb8debc580a339c44ed8c035226311d27cb7b9c10ceb9bd0ae74d7/contract';
import startContract from '../../snapshots/f406e2ea6dfb8debc580a339c44ed8c035226311d27cb7b9c10ceb9bd0ae74d7/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropConstraint({
        schema: 'public',
        table: 'Conversation',
        constraint: 'Conversation_bookingId_fkey',
        kind: 'foreignKey',
      }),
      this.dropConstraint({
        schema: 'public',
        table: 'Conversation',
        constraint: 'Conversation_bookingId_key',
      }),
      this.dropColumn({ schema: 'public', table: 'Conversation', column: 'bookingId' }),
      this.addColumn({
        schema: 'public',
        table: 'Conversation',
        column: col('userHighId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.setNotNull({ schema: 'public', table: 'Conversation', column: 'userHighId' }),
      this.addColumn({
        schema: 'public',
        table: 'Conversation',
        column: col('userLowId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.setNotNull({ schema: 'public', table: 'Conversation', column: 'userLowId' }),
      this.addUnique({
        schema: 'public',
        table: 'Conversation',
        constraint: 'Conversation_userLowId_userHighId_key',
        columns: ['userLowId', 'userHighId'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
