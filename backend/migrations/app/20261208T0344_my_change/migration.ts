#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/95a3395630a57a2d02a0565be2484952f05f95fcf3ac97a34c24a80688a71bea/contract';
import endContract from '../../snapshots/95a3395630a57a2d02a0565be2484952f05f95fcf3ac97a34c24a80688a71bea/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/a08811b65621df06e7cd5dbee2ad5342835c6e0a0b40755e98836e9ad4480538/contract';
import startContract from '../../snapshots/a08811b65621df06e7cd5dbee2ad5342835c6e0a0b40755e98836e9ad4480538/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'ProviderPortfolioPhoto',
        columns: [
          col('createdAt', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('imageUrl', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('providerId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addColumn({
        schema: 'public',
        table: 'ProviderProfile',
        column: col('coverUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'ProviderProfile',
        column: col('logoUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'ProviderService',
        column: col('imageUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('googleId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.dropNotNull({ schema: 'public', table: 'User', column: 'password' }),
      this.addUnique({
        schema: 'public',
        table: 'User',
        constraint: 'User_googleId_key',
        columns: ['googleId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProviderPortfolioPhoto',
        index: 'ProviderPortfolioPhoto_providerId_idx_d1904c54',
        columns: ['providerId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ProviderPortfolioPhoto',
        foreignKey: {
          name: 'ProviderPortfolioPhoto_providerId_fkey',
          columns: ['providerId'],
          references: { schema: 'public', table: 'ProviderProfile', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
