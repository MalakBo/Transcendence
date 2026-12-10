#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/46ffcead4e9971b7d2fc0156ade672471858a9c9846bfbd87e2310f0fae68ec0/contract';
import endContract from '../../snapshots/46ffcead4e9971b7d2fc0156ade672471858a9c9846bfbd87e2310f0fae68ec0/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/a08811b65621df06e7cd5dbee2ad5342835c6e0a0b40755e98836e9ad4480538/contract';
import startContract from '../../snapshots/a08811b65621df06e7cd5dbee2ad5342835c6e0a0b40755e98836e9ad4480538/contract.json' with { type: 'json' };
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
        column: col('googleId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('location', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.dropNotNull({ schema: 'public', table: 'User', column: 'password' }),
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
