#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/3c3e247aa237f84c41ab1dd20381167212cb4a12c31a0b294636d8171cd5f888/contract';
import startContract from '../../snapshots/3c3e247aa237f84c41ab1dd20381167212cb4a12c31a0b294636d8171cd5f888/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/46ffcead4e9971b7d2fc0156ade672471858a9c9846bfbd87e2310f0fae68ec0/contract';
import endContract from '../../snapshots/46ffcead4e9971b7d2fc0156ade672471858a9c9846bfbd87e2310f0fae68ec0/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, lit, primaryKey } from '@prisma/orm-postgres/migration';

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
        table: 'Booking',
        column: col('initiatedBy', 'text', {
          notNull: true,
          default: lit('PROVIDER'),
          codecRef: { codecId: 'pg/text@1' },
        }),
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
      this.addCheckConstraint({
        schema: 'public',
        table: 'Booking',
        constraint: 'Booking_initiatedBy_check_9a881d16',
        expression: "\"initiatedBy\" IN ('ORGANIZER', 'PROVIDER')",
      }),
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
