import { Link } from 'react-router-dom'
import { ArrowRight, Zap, Users, Clock, MapPin } from 'lucide-react'
import './Home.css'
import '@google/model-viewer';

export default function Home({ user }) {
  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1>Your Favorite Food, Delivered Fast</h1>
          <p>Order from thousands of restaurants and get food delivered to your door in minutes</p>
          <div className="hero-buttons">
            <Link to="/restaurants" className="btn btn-primary">
              Order Now <ArrowRight size={20} />
            </Link>
            <button className="btn btn-secondary">Learn More</button>
          </div>
        </div>
        <div className="hero-image">
          <model-viewer
            src="/models/pizza.glb"
            camera-controls
            auto-rotate
            ar
            environment-image="neutral"
            shadow-intensity="1"
            style={{ width: '100%', height: '100%' }}
          >
          </model-viewer>
        </div>
      </section>

      {/* Call to Action */}
      <section className="cta">
        <h2>Ready to Order?</h2>
        <p>Join thousands of satisfied customers and enjoy delicious food delivered to your door</p>
        <Link to="/restaurants" className="btn btn-primary btn-large">
          Start Ordering Now
        </Link>
      </section>
    </div>
  )
}
