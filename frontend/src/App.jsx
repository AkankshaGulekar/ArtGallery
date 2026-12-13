import { Route, Routes } from 'react-router-dom'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import CustomOrdersPage from './pages/CustomOrdersPage'
import HomePage from './pages/HomePage'
import InfoPage from './pages/InfoPage'
import LoginPage from './pages/LoginPage'
import MyOrdersPage from './pages/MyOrdersPage'
import PaintingDetailsPage from './pages/PaintingDetailsPage'
import RegisterPage from './pages/RegisterPage'
import ShopPage from './pages/ShopPage'
import AdminPage from './pages/admin/AdminPage'


export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/paintings/:id" element={<PaintingDetailsPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/orders" element={<MyOrdersPage />} />
        
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/custom-orders" element={<CustomOrdersPage />} />
        <Route path="/about" element={<InfoPage slug="about" />} />
        <Route path="/contact" element={<InfoPage slug="contact" />} />
        <Route path="/faq" element={<InfoPage slug="faq" />} />
        <Route path="/returns" element={<InfoPage slug="returns" />} />
        <Route path="/policy" element={<InfoPage slug="policy" />} />
        <Route path="/terms" element={<InfoPage slug="terms" />} />
        <Route path="*" element={<p>Page not found.</p>} />
                <Route path="/admin" element={<AdminPage />} />
      </Routes>
      <Footer />
    </>
  )
}