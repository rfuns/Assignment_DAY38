import { asc, eq, or } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/netlify-db'
import { products, signingKeys, users } from './schema.ts'

const db = drizzle()

export const store = {
  listProducts: () => db.select().from(products).orderBy(asc(products.id)),
  getProduct: async (id: number) =>
    (await db.select().from(products).where(eq(products.id, id)))[0],
  createProduct: async (product: typeof products.$inferInsert) =>
    (await db.insert(products).values(product).returning())[0],
  updateProduct: async (id: number, patch: Partial<typeof products.$inferInsert>) =>
    (await db.update(products).set(patch).where(eq(products.id, id)).returning())[0],
  deleteProduct: async (id: number) =>
    (await db.delete(products).where(eq(products.id, id)).returning())[0],
  listUsers: () => db.select().from(users).orderBy(asc(users.id)),
  getUser: async (id: number) =>
    (await db.select().from(users).where(eq(users.id, id)))[0],
  findUser: async (identity: string) =>
    (await db.select().from(users).where(or(eq(users.email, identity), eq(users.username, identity))).limit(1))[0],
  createUser: async (user: typeof users.$inferInsert) =>
    (await db.insert(users).values(user).onConflictDoNothing().returning())[0],
}

export async function getSigningKey() {
  const [key] = await db.select().from(signingKeys).where(eq(signingKeys.id, 1))
  if (!key) throw new Error('Database migrations are not applied')
  return key.value
}
