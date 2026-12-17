import { useState } from 'react'
import styles from './ThemeToggle.module.css'

const KEY = 'marketplace_theme'

const current = () => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'

const apply = (next) => {
  document.documentElement.dataset.theme = next
  try { localStorage.setItem(KEY, next) } catch { /* private browsing */ }
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState(current)

  const select = (next) => {
    apply(next)
    setTheme(next)
  }

  return (
    <div className={styles.wrap} role="group" aria-label="Pilih tema tampilan">

      
      <button
        type="button"
        className={styles.option}
        aria-pressed={theme === 'light'}
        onClick={() => select('light')}
        title="Mode terang"
      >

        <span className={styles.tick} data-active={theme === 'light'}>
          {theme === 'light' ? '☑' : '☐'}
        </span>
        <span className={styles.icon}>🌞</span>
        <span className={styles.label}>Light</span>
      </button>

   
      <button
        type="button"
        className={styles.option}
        aria-pressed={theme === 'dark'}
        onClick={() => select('dark')}
        title="Mode gelap"
      >
        
        <span className={styles.tick} data-active={theme === 'dark'}>
          {theme === 'dark' ? '☑' : '☐'}
        </span>
        <span className={styles.icon}>🌙</span>
        <span className={styles.label}>Dark</span>
      </button>
    </div>
  )

}
