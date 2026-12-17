import { createApp } from '../../server/index.js'
import { getSigningKey, store } from '../../db/store.ts'

export const config = { path: ['/api', '/api/*'] }

export default createApp(store, getSigningKey)
