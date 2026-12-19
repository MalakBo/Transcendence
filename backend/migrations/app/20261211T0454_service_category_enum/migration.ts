#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/33192917920e56c29774e82c78b3254dbd62cb7d0eedc05abf471daeb48a4141/contract';
import endContract from '../../snapshots/33192917920e56c29774e82c78b3254dbd62cb7d0eedc05abf471daeb48a4141/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/46ffcead4e9971b7d2fc0156ade672471858a9c9846bfbd87e2310f0fae68ec0/contract';
import startContract from '../../snapshots/46ffcead4e9971b7d2fc0156ade672471858a9c9846bfbd87e2310f0fae68ec0/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  rawSql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'Notification',
        columns: [
          col('action', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('actorId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('entityId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('entityType', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('isRead', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('message', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('recipientId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'Notification_action_check_8b03a5b8',
            "\"action\" IN ('CREATED', 'UPDATED', 'DELETED')",
          ),
        ],
      }),
      rawSql({
          id: 'data.service_categories',
          label: 'Insert default service categories',
          operationClass: 'data',
          target: { id: 'postgres' },

          precheck: [],

          execute: [
              {
                  description: 'Rename old Music category',
                  sql: `
                      UPDATE public."ServiceCategory"
                      SET
                          "name" = 'Music & DJ',
                          "updatedAt" = NOW()
                      WHERE "name" = 'Music'
                      AND NOT EXISTS (
                          SELECT 1
                          FROM public."ServiceCategory"
                          WHERE "name" = 'Music & DJ'
                      );
                  `,
              },
              {
                  description: 'Insert missing categories',
                  sql: `
                      INSERT INTO public."ServiceCategory"
                          ("id", "name", "description", "updatedAt")
                      VALUES
                          (gen_random_uuid()::text, 'Photography',
                              'Professional event photography', NOW()),
              
                          (gen_random_uuid()::text, 'Videography',
                              'Video recording and production', NOW()),
              
                          (gen_random_uuid()::text, 'Catering',
                              'Food and catering services', NOW()),
              
                          (gen_random_uuid()::text, 'Decoration',
                              'Event decoration and styling', NOW()),
              
                          (gen_random_uuid()::text, 'Music & DJ',
                              'DJs, musicians and live music', NOW()),
              
                          (gen_random_uuid()::text, 'Venue',
                              'Event venues and reception spaces', NOW()),
              
                          (gen_random_uuid()::text, 'Beauty & Makeup',
                              'Makeup, hairstyling and beauty services', NOW()),
              
                          (gen_random_uuid()::text, 'Event planning',
                              'Event organization and coordination', NOW()),
              
                          (gen_random_uuid()::text, 'Transportation',
                              'Event transportation services', NOW()),
              
                          (gen_random_uuid()::text, 'Cake & Pastry',
                              'Custom cakes, desserts and pastries', NOW()),
              
                          (gen_random_uuid()::text, 'Entertainment',
                              'Performers, shows and event activities', NOW()),
              
                          (gen_random_uuid()::text, 'Other',
                              'Other event-related services', NOW())
              
                      ON CONFLICT ("name") DO NOTHING;
                  `,
              },
          ],
        
          postcheck: [],
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'ServiceCategory',
        constraint: 'ServiceCategory_name_check_a7c52071',
        expression:
          "\"name\" IN ('Photography', 'Videography', 'Catering', 'Decoration', 'Music & DJ', 'Venue', 'Beauty & Makeup', 'Event planning', 'Transportation', 'Cake & Pastry', 'Entertainment', 'Other')",
      }),
      this.createIndex({
        schema: 'public',
        table: 'Notification',
        index: 'Notification_recipientId_createdAt_idx_4cb575bd',
        columns: ['recipientId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Notification',
        index: 'Notification_recipientId_idx_c9527cf8',
        columns: ['recipientId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Notification',
        index: 'Notification_recipientId_isRead_idx_5f19de55',
        columns: ['recipientId', 'isRead'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Notification',
        foreignKey: {
          name: 'Notification_recipientId_fkey',
          columns: ['recipientId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
