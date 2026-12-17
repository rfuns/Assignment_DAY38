import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const RanjangContext = createContext(null)
const KEY = 'marketplace_ranjang'
const OLD_KEY = 'marketplace_cart' // kunci lama, dipindahkan sekali agar isi keranjang tidak hilang

const read = () => {
  try {
    const old = localStorage.getItem(OLD_KEY)
    if (old !== null) {
      if (localStorage.getItem(KEY) === null) localStorage.setItem(KEY, old)
      localStorage.removeItem(OLD_KEY)
    }
    return JSON.parse(localStorage.getItem(KEY)) || []
  } catch {
    return []
  }
}

export function RanjangProvider({ children }) {
  const [items, setItems] = useState(read) // [{ product, qty }]

  useEffect(() => localStorage.setItem(KEY, JSON.stringify(items)), [items])

  const add = useCallback((product, qty = 1) => {
    setItems((prev) => {
      const found = prev.find((i) => i.product.id === product.id)
      return found
        ? prev.map((i) => (i.product.id === product.id ? { ...i, qty: i.qty + qty } : i))
        : [...prev, { product, qty }]
    })
  }, [])

  const setQty = useCallback((id, qty) => {
    setItems((prev) =>
      qty < 1 ? prev.filter((i) => i.product.id !== id) : prev.map((i) => (i.product.id === id ? { ...i, qty } : i)),
    )
  }, [])

  const remove = useCallback((id) => setItems((prev) => prev.filter((i) => i.product.id !== id)), [])
  const clear = useCallback(() => setItems([]), [])

  const value = useMemo(
    () => ({
      items,
      add,
      setQty,
      remove,
      clear,
      count: items.reduce((n, i) => n + i.qty, 0),
      total: items.reduce((n, i) => n + i.qty * i.product.price, 0),
    }),
    [items, add, setQty, remove, clear],
  )
  return <RanjangContext.Provider value={value}>{children}</RanjangContext.Provider>
}

export const useRanjang = () => useContext(RanjangContext)
