import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { restaurantAPI } from '../services/api'
import './Auth.css'
import { LocateIcon, LocateFixed } from 'lucide-react'

export default function RegisterRestaurent() {
  const [formData, setFormData] = useState({
    name: '',
    openingTime: '',
    closingTime: '',
    image: "",
    //  name, openingTime, closingTime 
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const navigate = useNavigate()
  const [coords, setCoords] = useState(null);

  //  ======== handel form change
  const handleChange = (e) => {
    const { name, value, type, files } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'file' ? files[0] : value
    }))
  }


  //============ get geolocator from frontend ========

  const getLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        });
      },
      (error) => {
        alert(`Error: ${error.message}`);
      }
    );
  };

  //================ handel form submit =========  
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const formDataObj = new FormData()
      formDataObj.append('name', formData.name)
      formDataObj.append('email', formData.email)
      formDataObj.append('openingTime', formData.openingTime)
      formDataObj.append('closingTime', formData.closingTime)
      formDataObj.append('lng', coords ? coords.longitude : '')
      formDataObj.append('lat', coords ? coords.latitude : '')
      if (formData.image) formDataObj.append('image', formData.image)
      // if (formData.coverImage) formDataObj.append('coverImage', formData.coverImage)

      const response = await restaurantAPI.register(formDataObj)
      // const userData = response.data.data
      setIsSuccess(true)

    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (isSuccess) {
    const handleLogout = () => {
      localStorage.removeItem('user')
      localStorage.removeItem('token')
      localStorage.removeItem('cart')
      window.location.href = '/login'
    }

    return (
      <div className="auth-container">
        <div className="auth-card success-card" style={{ textAlign: 'center', padding: '40px 30px' }}>
          <div className="success-icon" style={{ fontSize: '3.5rem', marginBottom: '20px', display: 'inline-block' }}>🎉</div>
          <h1 style={{ fontSize: '1.8rem', color: 'var(--primary-color)', marginBottom: '15px' }}>Registration Successful!</h1>
          <p style={{ color: 'var(--text-muted)', lineHeight: '1.6', marginBottom: '25px', fontSize: '0.95rem' }}>
            Your restaurant registration request has been submitted successfully.
            Please <strong>log out</strong> and <strong>log back in</strong> to apply the changes to your account.
          </p>
          <button
            onClick={handleLogout}
            className="btn btn-primary"
            style={{ width: '100%', padding: '12px', fontSize: '1rem', cursor: 'pointer' }}
          >
            Log Out Now
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Convert Restaurent Account</h1>
        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Username</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="Choose a name for you Restaurent"
            />
          </div>

          <div className="form-group">
            <label htmlFor="openingTime">Opening Time</label>
            <input
              type="time"
              id="openingTime"
              name="openingTime"
              value={formData.openingTime}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="closingTime">Closing Time</label>
            <input
              type="time"
              id="closingTime"
              name="closingTime"
              value={formData.closingTime}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <div className="navbar-location">
              <button
                type="button"
                onClick={getLocation}>
                {coords ? <LocateFixed size={18} /> : <LocateIcon size={20} />}
                {coords ? 'Location Added Successfully' : 'Tap to add Restaurent Location'}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="image">restaurant image</label>
            <input
              type="file"
              id="image"
              name="image"
              onChange={handleChange}
              required
              accept="image/*"
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  )
}
