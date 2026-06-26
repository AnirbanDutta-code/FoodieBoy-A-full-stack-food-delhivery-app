import './Footer.css'
import { Heart } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-section">
          <h3>🥘 FoodieBoy</h3>
          <p>Food delivery to your doorstep</p>
        </div>
        <div className="footer-section">
          <h4>Follow Us</h4>
          <div className="social-links">
            <a href="#" title="Facebook">f</a>
            <a href="#" title="Twitter">𝕏</a>
            <a href="#" title="Instagram">📷</a>
            <a href="#" title="LinkedIn">in</a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© 2026 FoodieBoy All rights reserved</p>
      </div>
    </footer>
  )
}
