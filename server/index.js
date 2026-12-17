import express from 'express'
import cors from 'cors'
import { createAuth, hashPassword, verifyPassword, requireSeller } from './auth.js'

const publicUser = ({ password: _password, ...rest }) => rest
const clean = (v) => (typeof v === 'string' ? v.trim() : v)
const validId = (id) => Number.isInteger(id) && id > 0 && id <= 2147483647

export function createApp(store, getSigningKey) {
  const app = express()
  const api = express.Router()
  const { signToken, requireAuth } = createAuth(getSigningKey)

  app.use(cors())
  app.use(express.json())

  /* ---------------------------- PRODUCTS ---------------------------- */

  api.get('/products', async (req, res) => {
    let products = await store.listProducts()
    if (req.query.sort === 'desc') products = [...products].sort((a, b) => b.id - a.id)
    const limit = Number(req.query.limit)
    if (limit > 0) products = products.slice(0, limit)
    res.json(products)
  })

  api.get('/products/categories', async (_req, res) => {
    const products = await store.listProducts()
    res.json([...new Set(products.map((p) => p.category))])
  })

  // Filter + sort + pagination di server.
  // Query: category, q, sort (price-asc | price-desc | rating), page, limit
  api.get('/products/search', async (req, res) => {
    const { category = '', q = '', sort = '' } = req.query
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 8))
    let products = await store.listProducts()

    if (category) products = products.filter((p) => p.category.toLowerCase() === String(category).toLowerCase())
    const term = String(q).trim().toLowerCase()
    if (term) products = products.filter((p) => p.title.toLowerCase().includes(term))

    if (sort === 'price-asc') products = [...products].sort((a, b) => a.price - b.price)
    else if (sort === 'price-desc') products = [...products].sort((a, b) => b.price - a.price)
    else if (sort === 'rating-asc') products = [...products].sort((a, b) => (a.rating?.rate ?? 0) - (b.rating?.rate ?? 0))
    else if (sort === 'rating') products = [...products].sort((a, b) => (b.rating?.rate ?? 0) - (a.rating?.rate ?? 0))

    const total = products.length
    const totalPages = Math.max(1, Math.ceil(total / limit))
    const page = Math.min(Math.max(1, Number(req.query.page) || 1), totalPages)
    res.json({ items: products.slice((page - 1) * limit, page * limit), total, page, totalPages })
  })

  api.get('/products/category/:name', async (req, res) => {
    const products = await store.listProducts()
    res.json(products.filter((p) => p.category.toLowerCase() === req.params.name.toLowerCase()))
  })

  api.get('/products/:id', async (req, res) => {
    const id = Number(req.params.id)
    const product = validId(id) ? await store.getProduct(id) : null
    if (!product) return res.status(404).json({ error: 'Produk tidak ditemukan' })
    res.json(product)
  })

  function validateProduct(body, partial = false) {
    const errors = []
    const { title, price, description, category, image } = body
    const has = (v) => v !== undefined
    if ((!partial || has(title)) && !clean(title)) errors.push('title wajib diisi')
    if ((!partial || has(price)) && !(Number(price) > 0)) errors.push('price harus lebih dari 0')
    if ((!partial || has(category)) && !clean(category)) errors.push('category wajib diisi')
    if ((!partial || has(description)) && !clean(description)) errors.push('description wajib diisi')
    if ((!partial || has(image)) && !clean(image)) errors.push('image (URL) wajib diisi')
    return errors
  }

  api.post('/products', requireAuth, requireSeller, async (req, res) => {
    const errors = validateProduct(req.body ?? {})
    if (errors.length) return res.status(400).json({ error: errors.join(', ') })
    const { title, price, description, category, image } = req.body
    const product = await store.createProduct({
      title: clean(title),
      price: Number(price),
      description: clean(description),
      category: clean(category),
      image: clean(image),
      rating: { rate: 0, count: 0 },
      sellerId: Number(req.auth.sub),
    })
    res.status(201).json(product)
  })

  api.put('/products/:id', requireAuth, requireSeller, async (req, res) => {
    const body = req.body ?? {}
    const errors = validateProduct(body, true)
    if (errors.length) return res.status(400).json({ error: errors.join(', ') })
    const id = Number(req.params.id)
    if (!validId(id)) return res.status(404).json({ error: 'Produk tidak ditemukan' })
    const { title, price, description, category, image } = body
    const patch = Object.fromEntries(Object.entries({ title, price, description, category, image })
      .filter(([, value]) => value !== undefined)
      .map(([key, value]) => [key, key === 'price' ? Number(value) : clean(value)]))
    const product = Object.keys(patch).length ? await store.updateProduct(id, patch) : await store.getProduct(id)
    if (!product) return res.status(404).json({ error: 'Produk tidak ditemukan' })
    res.json(product)
  })

  api.delete('/products/:id', requireAuth, requireSeller, async (req, res) => {
    const id = Number(req.params.id)
    const removed = validId(id) ? await store.deleteProduct(id) : null
    if (!removed) return res.status(404).json({ error: 'Produk tidak ditemukan' })
    res.json(removed)
  })

  /* ------------------------------ AUTH ------------------------------ */

  // LOGIN - SUCCESSFUL / UNSUCCESSFUL (email atau username + password)
  async function login(req, res) {
    const { email, username, password } = req.body ?? {}
    const identity = clean(email ?? username)
    if (typeof identity !== 'string' || !identity) return res.status(400).json({ error: 'Missing email or username' })
    if (!password) return res.status(400).json({ error: 'Missing password' })
    const user = await store.findUser(identity)
    if (!user || !verifyPassword(password, user.password)) {
      return res.status(400).json({ error: 'user not found or wrong password' })
    }
    res.json({ token: await signToken(user), user: publicUser(user) })
  }
  api.post('/auth/login', login)
  api.post('/login', login)

  // REGISTER - SUCCESSFUL / UNSUCCESSFUL
  async function register(req, res) {
    const body = req.body ?? {}
    const email = clean(body.email)
    const { password } = body
    if (typeof email !== 'string' || !email) return res.status(400).json({ error: 'Missing email or username' })
    if (!password) return res.status(400).json({ error: 'Missing password' })
    if (String(password).length < 4) {
      return res.status(400).json({ error: 'Password minimal 4 karakter' })
    }
    const username = clean(body.username) || email.split('@')[0]
    const user = await store.createUser({
      email,
      username,
      password: hashPassword(password),
      first_name: clean(body.first_name) || '',
      last_name: clean(body.last_name) || '',
      phone: '',
      avatar: `https://i.pravatar.cc/150?u=${encodeURIComponent(email)}`,
      role: body.role === 'seller' ? 'seller' : 'buyer',
    })
    if (!user) {
      return res.status(400).json({ error: 'Email atau username sudah terdaftar' })
    }
    res.status(201).json({ id: user.id, token: await signToken(user), user: publicUser(user) })
  }
  api.post('/register', register)
  api.post('/auth/register', register)

  /* ------------------------------ USERS ----------------------------- */

  // LIST USERS (protected). Mendukung ?page=1&per_page=6
  api.get('/users', requireAuth, async (req, res) => {
    const users = await store.listUsers()
    const per_page = Math.max(1, Number(req.query.per_page) || 6)
    const total = users.length
    const total_pages = Math.max(1, Math.ceil(total / per_page))
    const page = Math.min(Math.max(1, Number(req.query.page) || 1), total_pages)
    const data = users.slice((page - 1) * per_page, page * per_page).map(publicUser)
    res.json({ page, per_page, total, total_pages, data })
  })

  // SINGLE USER (protected)
  api.get('/users/:id', requireAuth, async (req, res) => {
    const id = Number(req.params.id)
    const user = validId(id) ? await store.getUser(id) : null
    if (!user) return res.status(404).json({ error: 'User tidak ditemukan' })
    res.json({ data: publicUser(user) })
  })

  app.use('/api', api)
  app.use((_req, res) => res.status(404).json({ error: 'Endpoint tidak ditemukan' }))
  app.use((err, _req, res, _next) => {
    if (err.status === 400) return res.status(400).json({ error: 'Request tidak valid' })
    console.error('Marketplace API error:', err.name, err.cause?.code ?? '')
    res.status(500).json({ error: 'Terjadi kesalahan pada server' })
  })

  return app
}
