import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <span className="brand-icon">🚗</span>
        <span>AutoKatalog</span>
      </Link>
      <div className="navbar-actions">
        {user ? (
          <>
            {user.role === 'admin' && (
              <Link to="/admin/panel" className="btn btn-outline">Admin Panel</Link>
            )}
            <Link to="/profile" className="btn btn-ghost">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              {user.name}
            </Link>
            <button onClick={handleLogout} className="btn btn-ghost text-danger">Chiqish</button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-outline">Kirish</Link>
            <Link to="/register" className="btn btn-primary">Ro'yxatdan o'tish</Link>
          </>
        )}
      </div>
    </nav>
  );
}