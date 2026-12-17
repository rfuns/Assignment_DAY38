import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext'
import { RanjangProvider } from './context/RanjangContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <RanjangProvider>
          <App />
        </RanjangProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
