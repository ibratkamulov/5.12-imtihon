import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import './Auth.css';

export default function VerifyPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await api.post('/auth/verify', { email: state?.email, code });
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Noto\'g\'ri kod');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">📧</div>
        <h1 className="auth-title">Email tasdiqlash</h1>
        <p className="auth-subtitle">{state?.email} manziliga kod yuborildi</p>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Tasdiqlash kodi</label>
            <input type="text" value={code} onChange={e => setCode(e.target.value)} placeholder="123456" maxLength="6" required />
          </div>
          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Tekshirilmoqda...' : 'Tasdiqlash'}
          </button>
        </form>
      </div>
    </div>
  );
}