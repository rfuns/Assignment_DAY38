import { sql } from 'drizzle-orm'
import { doublePrecision, integer, jsonb, pgTable, serial, text } from 'drizzle-orm/pg-core'

export const products = pgTable('products', {
  id: serial().primaryKey(),
  title: text().notNull(),
  price: doublePrecision().notNull(),
  description: text().notNull(),
  category: text().notNull(),
  image: text().notNull(),
  rating: jsonb().$type<{ rate: number; count: number }>().notNull(),
  sellerId: integer('seller_id'),
})

export const users = pgTable('users', {
  id: serial().primaryKey(),
  email: text().notNull().unique(),
  username: text().notNull().unique(),
  password: text().notNull(),
  first_name: text().notNull(),
  last_name: text().notNull(),
  phone: text().notNull(),
  avatar: text().notNull(),
  role: text().notNull(),
})

export const signingKeys = pgTable('signing_keys', {
  id: integer().primaryKey(),
  value: text().notNull().default(sql`(gen_random_uuid()::text || gen_random_uuid()::text)`),
})
