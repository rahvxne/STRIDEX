import { sqliteTable, text, integer, primaryKey } from 'drizzle-orm/sqlite-core';

export const runners = sqliteTable('runners', {
  owner:text('owner').notNull(),
  email:text('email').notNull(),
  salt:text('salt').notNull(),
  verifier:text('verifier').notNull(),
  recovery:text('recovery').notNull(),
  token:text('token'),
  expires:integer('expires'),
  failures:integer('failures').default(0).notNull(),
  blocked:integer('blocked').default(0).notNull(),
  content:text('content').notNull(),
  version:integer('version').notNull().default(1)
},t=>[primaryKey({columns:[t.owner,t.email]})]);
