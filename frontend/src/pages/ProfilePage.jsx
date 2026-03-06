import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../store/AuthContext';
import './ProfilePage.css';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [savedCars, setSavedCars] = useState([]);
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [pwMsg, setPwMsg] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/profile'),
      api.get('/profile/saved')
    ]).then(([profileRes, savedRes]) => {
      setProfile(profileRes.data.data);
      setSavedCars(savedRes.data.data);
    }).finally(() => setLoading(false));
  }, []);

  const changePassword = async (e) => {
    e.preventDefault();
    setPwMsg('');
    try {
      await api.put('/auth/change-password', pwForm);
      setPwMsg('✅ Parol muvaffaqiyatli o\'zgartirildi');
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setPwMsg('❌ ' + (err.response?.data?.message || 'Xatolik'));
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (loading) return <div className="page"><div className="loading-spinner" /></div>;

  return (
    <div className="page">
      <div className="profile-layout">
        <div className="profile-sidebar">
          <div className="profile-card">
            <div className="profile-avatar">{user?.name?.[0]?.toUpperCase()}</div>
            <h2 className="profile-name">{user?.name}</h2>
            <p className="profile-email">{user?.email}</p>
            <span className={`profile-role ${user?.role}`}>{user?.role === 'admin' ? '👑 Admin' : '👤 Foydalanuvchi'}</span>
          </div>

          {user?.role === 'admin' && (
            <button onClick={() => navigate('/admin/panel')} className="btn btn-primary btn-full mt-16">
              Admin Panel
            </button>
          )}
          <button onClick={handleLogout} className="btn btn-outline-danger btn-full mt-8">Chiqish</button>
        </div>

        <div className="profile-content">
          {/* Change Password */}
          <div className="profile-section">
            <h3 className="section-title">Parolni o'zgartirish</h3>
            {pwMsg && <div className={`alert ${pwMsg.startsWith('✅') ? 'alert-info' : 'alert-error'}`}>{pwMsg}</div>}
            <form onSubmit={changePassword} className="pw-form">
              <div className="form-group">
                <label>Joriy parol</label>
                <input type="password" value={pwForm.currentPassword} onChange={e => setPwForm({...pwForm, currentPassword: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Yangi parol</label>
                <input type="password" value={pwForm.newPassword} onChange={e => setPwForm({...pwForm, newPassword: e.target.value})} required />
              </div>
              <button type="submit" className="btn btn-primary">Saqlash</button>
            </form>
          </div>

          {/* Admin info */}
          {user?.role === 'admin' && profile && (
            <div className="profile-section">
              <h3 className="section-title">Mening qo'shganlarim</h3>
              <div className="admin-stats">
                <div className="stat-card">
                  <span className="stat-num">{profile.categories?.length || 0}</span>
                  <span className="stat-label">Kategoriyalar</span>
                </div>
                <div className="stat-card">
                  <span className="stat-num">{profile.cars?.length || 0}</span>
                  <span className="stat-label">Mashinalar</span>
                </div>
              </div>
            </div>
          )}

          {/* Saved Cars */}
          <div className="profile-section">
            <h3 className="section-title">Saqlangan mashinalar ({savedCars.length})</h3>
            {savedCars.length === 0 ? (
              <p className="empty-text">Hali saqlangan mashinalar yo'q</p>
            ) : (
              <div className="saved-grid">
                {savedCars.map(car => (
                  <div key={car._id} className="saved-car" onClick={() => navigate(`/car/${car._id}`)}>
                    <img src={`http://localhost:5000/${car.imageSide}`} alt={car.name} />
                    <div>
                      <p className="saved-car-name">{car.name}</p>
                      <p className="saved-car-price">{car.price.toLocaleString()} so'm</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}