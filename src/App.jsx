import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Ranjang from './pages/Ranjang'
import Home from './pages/Home'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import ProductDetail from './pages/ProductDetail'
import Register from './pages/Register'
import Seller from './pages/Seller'
import UserDetail from './pages/UserDetail'
import Users from './pages/Users'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
      
        <Route index element={<Home />} />
        <Route path="products/:id" element={<ProductDetail />} />
        <Route path="ranjang" element={<Ranjang />} />
        <Route path="cart" element={<Navigate to="/ranjang" replace />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />

     
        <Route element={<ProtectedRoute />}>
          <Route path="users" element={<Users />} />
          <Route path="users/:id" element={<UserDetail />} />
        </Route>

       
        <Route element={<ProtectedRoute role="seller" />}>
          <Route path="seller" element={<Seller />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )   
} 
