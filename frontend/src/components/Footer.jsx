import { Link } from 'react-router-dom'
import { SITE } from '../siteInfo'

export default function Footer() {
  return (
    <footer className="footer">
      <nav className="footer-links">
        <Link to="/about">About</Link>
        <Link to="/contact">Contact</Link>
        <Link to="/custom-orders">Custom orders</Link>
        <Link to="/faq">FAQ</Link>
        <Link to="/returns">Returns and cancellation</Link>
        <Link to="/policy">Store policy</Link>
        <Link to="/terms">Terms and conditions</Link>
      </nav>
      <p>
        &copy; {new Date().getFullYear()} {SITE.name}
      </p>
    </footer>
  )
}