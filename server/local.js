import { randomBytes } from 'node:crypto'
import { store } from './db.js'
import { createApp } from './index.js'

const port = process.env.PORT || 4000
const signingKey = process.env.JWT_SECRET || randomBytes(32)

createApp(store, () => signingKey).listen(port, () => console.log(`API berjalan di http://localhost:${port}/api`))
