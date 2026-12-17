import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const file = join(dirname(fileURLToPath(import.meta.url)), 'db.json')

export function load() {
  if (!existsSync(file)) {
    throw new Error('server/db.json belum ada. Jalankan "npm run seed" terlebih dahulu.')
  }
  return JSON.parse(readFileSync(file, 'utf8'))
}

export function save(db) {
  writeFileSync(file, JSON.stringify(db, null, 2))
}

export const nextId = (list) => list.reduce((max, x) => Math.max(max, x.id), 0) + 1

export const store = {
  listProducts: () => load().products,
  getProduct: (id) => load().products.find((product) => product.id === id),
  createProduct(product) {
    const db = load()
    const record = { ...product, id: nextId(db.products) }
    db.products.push(record)
    save(db)
    return record
  },
  updateProduct(id, patch) {
    const db = load()
    const record = db.products.find((product) => product.id === id)
    if (!record) return undefined
    Object.assign(record, patch)
    save(db)
    return record
  },
  deleteProduct(id) {
    const db = load()
    const index = db.products.findIndex((product) => product.id === id)
    if (index < 0) return undefined
    const [record] = db.products.splice(index, 1)
    save(db)
    return record
  },
  listUsers: () => load().users,
  getUser: (id) => load().users.find((user) => user.id === id),
  findUser: (identity) => load().users.find((user) => user.email === identity || user.username === identity),
  createUser(user) {
    const db = load()
    if (db.users.some((record) => record.email === user.email || record.username === user.username)) return undefined
    const record = { ...user, id: nextId(db.users) }
    db.users.push(record)
    save(db)
    return record
  },
}
