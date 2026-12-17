import { useNavigate } from 'react-router-dom'
import Card from './Card'
import Badge from './Badge'
import Button from './Button'
import { formatPrice } from '../utils/format'
import { useRanjang } from '../context/RanjangContext'
import { useAuth } from '../context/AuthContext'
import styles from './ProductCard.module.css'

export default function ProductCard({ product, priority = false }) {
  const { add } = useRanjang()
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const rate = product.rating?.rate ?? 0


  const handleCardClick = (e) => {
    if (!isAuthenticated) {
      e.preventDefault()
      navigate('/login', { state: { from: `/products/${product.id}` } })
    }
  }


  const handleAddToCart = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/products/${product.id}` } })
      return
    }
    add(product)
  }

  return (
    <Card padding="none" hoverable className={styles.card}>
      <a
        href={`/products/${product.id}`}
        className={styles.link}
        onClick={handleCardClick}
        aria-label={product.title}
      >
        <div className={styles.imageWrap}>
          <img
            src={product.image}
            alt={product.title}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            className={styles.image}
          />
          {!isAuthenticated && (
            <div className={styles.lockOverlay}>
              <span className={styles.lockIcon}>🔒</span>
            </div>
          )}

        </div>
        <div className={styles.body}>
          <Badge tone="primary">{product.category}</Badge>
          <h3 className={styles.title}>{product.title}</h3>
          <div className={styles.meta}>
            <strong className={styles.price}>{formatPrice(product.price)}</strong>
            <span className={styles.rating} style={{ '--fill': `${(rate / 5) * 100}%` }} title={`${rate} / 5`}>
              ★ {rate.toFixed(1)}
            </span>
          </div>
        </div>
      </a>
      
      <div className={styles.footer}>
        <Button fullWidth size="sm" onClick={handleAddToCart}>
          {isAuthenticated ? '+ Keranjang' : '🔒 Login untuk Beli'}
        </Button>
      </div>
    </Card>
  )
}
