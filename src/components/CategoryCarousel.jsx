import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { formatPrice } from '../utils/format'
import { useAuth } from '../context/AuthContext'
import styles from './CategoryCarousel.module.css'

/**
 * CategoryCarousel — strip produk yang berjalan otomatis dari kanan ke kiri (marquee infinite).
 * Berhenti saat di-hover. Berubah isi saat `category` berganti.
 *
 * Props:
 *   category — string kategori aktif, '' = semua produk
 */
export default function CategoryCarousel({ category }) {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const trackRef = useRef(null)
  const animRef = useRef(null)
  const posRef = useRef(0)
  const pausedRef = useRef(false)

  const handleCardClick = (e, productId) => {
    if (!isAuthenticated) {
      e.preventDefault()
      navigate('/login', { state: { from: `/products/${productId}` } })
    }
  }

  /* ── Fetch produk saat kategori berubah ── */
  useEffect(() => {
    let active = true
    setLoading(true)
    posRef.current = 0

    const req = category
      ? api.getProductsByCategory(category)
      : api.getProducts()

    req
      .then((data) => {
        if (!active) return
        setItems(Array.isArray(data) ? data : [])
      })
      .catch(() => active && setItems([]))
      .finally(() => active && setLoading(false))

    return () => { active = false }
  }, [category])

  /* ── Auto-scroll: marquee kanan → kiri ── */
  useEffect(() => {
    const el = trackRef.current
    if (!el || items.length === 0) return

    const SPEED = 0.6 // px per frame

    const tick = () => {
      if (!pausedRef.current) {
        posRef.current += SPEED
        // Reset ke 0 saat sudah scroll setengah (duplikat kedua mulai tampil = loop seamless)
        const half = el.scrollWidth / 2
        if (posRef.current >= half) posRef.current = 0
        el.style.transform = `translateX(-${posRef.current}px)`
      }
      animRef.current = requestAnimationFrame(tick)
    }

    animRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(animRef.current)
  }, [items])

  /* ── Pause on hover ── */
  const pause = () => { pausedRef.current = true }
  const resume = () => { pausedRef.current = false }

  if (loading) {
    return (
      <div className={styles.root}>
        <div className={styles.skeletonStrip}>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className={styles.skeletonCard} />
          ))}
        </div>
      </div>
    )
  }

  if (items.length === 0) return null

  // Duplikat item untuk loop seamless
  const doubled = [...items, ...items]

  return (
    <div
      className={styles.root}
      onMouseEnter={pause}
      onMouseLeave={resume}
      onTouchStart={pause}
      onTouchEnd={resume}
    >
      {/* Fade kiri & kanan */}
      <div className={styles.fadeLeft} />
      <div className={styles.fadeRight} />

      {/* Track — tidak pakai scroll, pakai transform */}
      <div className={styles.viewport}>
        <div ref={trackRef} className={styles.track}>
          {doubled.map((p, i) => {
            const rate = p.rating?.rate ?? 0
            return (
              <a
                key={`${p.id}-${i}`}
                href={`/products/${p.id}`}
                className={styles.card}
                tabIndex={i >= items.length ? -1 : 0}
                aria-hidden={i >= items.length}
                onClick={(e) => handleCardClick(e, p.id)}
              >
                <div className={styles.imageWrap}>
                  <img
                    src={p.image}
                    alt={p.title}
                    loading="lazy"
                    className={styles.image}
                  />
                </div>
                <div className={styles.info}>
                  <p className={styles.title}>{p.title}</p>
                  <div className={styles.meta}>
                    <span className={styles.price}>{formatPrice(p.price)}</span>
                    <span className={styles.rating}>★ {rate.toFixed(1)}</span>
                  </div>
                </div>
              </a>
            )
          })}
        </div>
      </div>
    </div>
  )
}
