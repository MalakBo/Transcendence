#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/6778313ff560cd389654db39664004cd961f785e4a2960d2848c164296aa298d/contract';
import startContract from '../../snapshots/6778313ff560cd389654db39664004cd961f785e4a2960d2848c164296aa298d/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/cb0ad8d410edfd9e82e22dc33d1b7552b34b7e0144171dc3125a802c85168259/contract';
import endContract from '../../snapshots/cb0ad8d410edfd9e82e22dc33d1b7552b34b7e0144171dc3125a802c85168259/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, rawSql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropConstraint({
        schema: 'public',
        table: 'Friendship',
        constraint: 'Friendship_senderId_receiverId_key',
      }),
      this.addColumn({
        schema: 'public',
        table: 'Friendship',
        column: col('userLowId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Friendship',
        column: col('userHighId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      rawSql({
        id: 'data.friendship_unique_pair',
        label: 'Backfill user pairs and remove duplicate friendships',
        operationClass: 'data',
        target: { id: 'postgres' },
        precheck: [],
        execute: [
          {
            description: 'Fill userLowId and userHighId',
            sql: `
              UPDATE public."Friendship"
              SET "userLowId"  = LEAST("senderId" COLLATE "C", "receiverId" COLLATE "C"),
                  "userHighId" = GREATEST("senderId" COLLATE "C", "receiverId" COLLATE "C");
            `,
          },
          {
            description: 'Keep one row per pair: ACCEPTED first, then the oldest',
            sql: `
              DELETE FROM public."Friendship" f
              USING (
                SELECT "id", ROW_NUMBER() OVER (
                  PARTITION BY "userLowId", "userHighId"
                  ORDER BY ("status" = 'ACCEPTED') DESC, "createdAt" ASC, "id" ASC
                ) AS rn
                FROM public."Friendship"
              ) ranked
              WHERE f."id" = ranked."id" AND ranked.rn > 1;
            `,
          },
        ],
        postcheck: [],
      }),
      this.setNotNull({ schema: 'public', table: 'Friendship', column: 'userLowId' }),
      this.setNotNull({ schema: 'public', table: 'Friendship', column: 'userHighId' }),
      this.addUnique({
        schema: 'public',
        table: 'Friendship',
        constraint: 'Friendship_userLowId_userHighId_key',
        columns: ['userLowId', 'userHighId'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
