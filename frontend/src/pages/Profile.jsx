import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { User, Mail, Phone, MapPin, Lock, LogOut } from 'lucide-react'
import RestaurantControl from '../components/RestaurantControl'
import './Profile.css'

export default function Profile({ user, onLogout }) {
  const navigate = useNavigate()
  const [changePassword, setChangePassword] = useState(false)
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const handleLogout = () => {
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    localStorage.removeItem('cart')
    window.location.href = '/'
  }


  useEffect(() => {
    if (!user) {
      navigate('/login')
    }
  }, [user, navigate])

  if (!user) return null

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (passwords.newPassword !== passwords.confirmPassword) {
      alert('Passwords do not match')
      return
    }
    // Call API to change password
    setChangePassword(false)
    setPasswords({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    })
  }



  return (
    <div className="profile-container">
      <div className="profile-card">
        {/* profile header */}
        <div className="profile-header">
          <div className="profile-avatar">
            {user.avatar ? (
              <img src={user.avatar} alt="Avatar" />
            ) : (
              <User size={80} />
            )}
          </div>
          <h1>{user.fullName}</h1>
          <p>@{user.username}</p>
        </div>

        {/* account information */}
        <div className="profile-details">
          <h3>Account Information</h3>

          <div className="detail-item">
            <Mail size={20} />
            <div>
              <label>Email</label>
              <p>{user.email}</p>
            </div>
          </div>

          {user.address && (
            <div className="detail-item">
              <MapPin size={20} />
              <div>
                <label>Address</label>
                <p>{user.address}</p>
              </div>
            </div>
          )}

          <div className="detail-item">
            <User size={20} />
            <div>
              <label>Account Type</label>
              <p>{user.isRestaurent ? 'Restaurant' : 'Customer'}</p>
            </div>
          </div>
          <li className="nav-item">
            <button className="nav-link logout-btn" onClick={() => {
              handleLogout()
            }}>
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </li>
        </div>

        {/* password management */}
        {!changePassword ? (
          <div className="profile-actions">
            <button
              className="btn btn-secondary"
              onClick={() => setChangePassword(true)}
            >
              <Lock size={18} />
              Change Password
            </button>

          </div>
        ) : (
          <form onSubmit={handlePasswordChange} className="password-form">
            <h3>Change Password</h3>

            <div className="form-group">
              <label htmlFor="currentPassword">Current Password</label>
              <input
                type="password"
                id="currentPassword"
                value={passwords.currentPassword}
                onChange={(e) => setPasswords({
                  ...passwords,
                  currentPassword: e.target.value
                })}
                required
                placeholder="Enter current password"
              />
            </div>

            <div className="form-group">
              <label htmlFor="newPassword">New Password</label>
              <input
                type="password"
                id="newPassword"
                value={passwords.newPassword}
                onChange={(e) => setPasswords({
                  ...passwords,
                  newPassword: e.target.value
                })}
                required
                placeholder="Enter new password"
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                value={passwords.confirmPassword}
                onChange={(e) => setPasswords({
                  ...passwords,
                  confirmPassword: e.target.value
                })}
                required
                placeholder="Confirm new password"
              />
            </div>

            <div className="form-buttons">
              <button type="submit" className="btn btn-primary">
                Update Password
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setChangePassword(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      {/* restaurant controls */}
      {user.isRestaurent ? <RestaurantControl user={user} /> : <p ><Link className="btn btn-danger" to="/restaurentregister"> Resgister as Restaurent</Link></p>}
    </div>
  )
}
