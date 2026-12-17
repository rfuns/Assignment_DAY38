import styles from './SortSlider.module.css'


const PRICE_VALUES = ['', 'price-asc', 'price-desc']   // 0, 1, 2
const RATING_VALUES = ['', 'rating-asc', 'rating']      // 0, 1, 2

function sliderIndexPrice(sort) {
  if (sort === 'price-asc') return 1
  if (sort === 'price-desc') return 2
  return 0
}

function sliderIndexRating(sort) {
  if (sort === 'rating-asc') return 1
  if (sort === 'rating') return 2
  return 0
}

function Track({ value, max = 2, color }) {
  const pct = (value / max) * 100
  return (
    <div className={styles.trackWrap}>
      <div className={styles.trackBg} />
      <div
        className={styles.trackFill}
        style={{ width: `${pct}%`, background: color }}
      />
    </div>
  )
}

export default function SortSlider({ sort, onChange }) {
  const priceIdx = sliderIndexPrice(sort)
  const ratingIdx = sliderIndexRating(sort)

  const handlePrice = (e) => {
    const idx = Number(e.target.value)
    onChange(PRICE_VALUES[idx])
  }

  const handleRating = (e) => {
    const idx = Number(e.target.value)
    onChange(RATING_VALUES[idx])
  }

  const priceLabel = ['Default', 'Termurah', 'Termahal'][priceIdx]
  const ratingLabel = ['Default', 'Terendah', 'Tertinggi'][ratingIdx]

  return (
    <div className={styles.wrap}>
      {/* ── Harga ── */}
      <div className={styles.row}>
        <span className={styles.icon}>💰</span>
        <div className={styles.sliderBlock}>
          <div className={styles.labelRow}>
            <span className={styles.name}>Harga</span>
            <span className={styles.badge} data-active={priceIdx > 0}>
              {priceLabel}
            </span>
          </div>
          <div className={styles.sliderWrap}>
            <Track value={priceIdx} color="var(--color-price)" />
            <input
              type="range"
              min={0}
              max={2}
              step={1}
              value={priceIdx}
              onChange={handlePrice}
              className={styles.range}
              aria-label="Urutan harga"
            />
          </div>
          <div className={styles.ticks}>
            <span>Default</span>
            <span>Termurah</span>
            <span>Termahal</span>
          </div>
        </div>
      </div>

      {/* ── Rating ── */}
      <div className={styles.row}>
        <span className={styles.icon}>⭐</span>
        <div className={styles.sliderBlock}>
          <div className={styles.labelRow}>
            <span className={styles.name}>Rating</span>
            <span className={styles.badge} data-active={ratingIdx > 0}>
              {ratingLabel}
            </span>
          </div>
          <div className={styles.sliderWrap}>
            <Track value={ratingIdx} color="var(--color-accent)" />
            <input
              type="range"
              min={0}
              max={2}
              step={1}
              value={ratingIdx}
              onChange={handleRating}
              className={styles.range}
              aria-label="Urutan rating"
            />
          </div>
          <div className={styles.ticks}>
            <span>Default</span>
            <span>Terendah</span>
            <span>Tertinggi</span>
          </div>
        </div>
      </div>
    </div>
  )
}
