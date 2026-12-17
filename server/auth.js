import crypto from 'node:crypto'
import jwt from 'jsonwebtoken'

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = crypto.scryptSync(String(password), salt, 32).toString('hex')
  return `${salt}:${hash}`
}

export function verifyPassword(password, stored) {
  const [salt, hash] = String(stored).split(':')
  if (!salt || !hash) return false
  const test = crypto.scryptSync(String(password), salt, 32)
  const expected = Buffer.from(hash, 'hex')
  return expected.length === test.length && crypto.timingSafeEqual(test, expected)
}

export function createAuth(getSigningKey) {
  let signingKey
  const getKey = async () => (signingKey ??= await getSigningKey())

  return {
    signToken: async (user) =>
      jwt.sign({ sub: user.id, role: user.role }, await getKey(), { expiresIn: '12h' }),
    async requireAuth(req, res, next) {
      const header = req.headers.authorization || ''
      const token = header.startsWith('Bearer ') ? header.slice(7) : null
      if (!token) return res.status(401).json({ error: 'Token tidak ditemukan' })
      const key = await getKey()
      try {
        req.auth = jwt.verify(token, key, { algorithms: ['HS256'] })
        next()
      } catch {
        res.status(401).json({ error: 'Token tidak valid atau kedaluwarsa' })
      }
    },
  }
}

export function requireSeller(req, res, next) {
  if (req.auth?.role !== 'seller') {
    return res.status(403).json({ error: 'Hanya seller yang boleh melakukan aksi ini' })
  }
  next()
}
