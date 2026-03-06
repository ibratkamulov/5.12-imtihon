import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import './Auth.css';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ email: '', code: '', newPassword: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const sendCode = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email: form.email });
      setMessage(data.message);
      setStep(2);
    } catch (err) { setError(err.response?.data?.message || 'Xatolik'); }
    finally { setLoading(false); }
  };

  const resetPassword = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await api.post('/auth/reset-password', form);
      setStep(3);
    } catch (err) { setError(err.response?.data?.message || 'Xatolik'); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">🔑</div>
        <h1 className="auth-title">Parolni tiklash</h1>
        {error && <div className="alert alert-error">{error}</div>}
        {message && <div className="alert alert-info">{message}</div>}
        {step === 1 && (
          <form onSubmit={sendCode} className="auth-form">
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
            </div>
            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? '...' : 'Kod yuborish'}
            </button>
          </form>
        )}
        {step === 2 && (
          <form onSubmit={resetPassword} className="auth-form">
            <div className="form-group"><label>Kod</label>
              <input value={form.code} onChange={e => setForm({...form, code: e.target.value})} maxLength="6" required />
            </div>
            <div className="form-group"><label>Yangi parol</label>
              <input type="password" value={form.newPassword} onChange={e => setForm({...form, newPassword: e.target.value})} required />
            </div>
            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? '...' : 'Parolni o\'zgartirish'}
            </button>
          </form>
        )}
        {step === 3 && (
          <div className="auth-success">
            <p>✅ Parol muvaffaqiyatli o'zgartirildi!</p>
            <Link to="/login" className="btn btn-primary btn-full">Kirish</Link>
          </div>
        )}
        <p className="auth-footer"><Link to="/login">Kirish sahifasiga qaytish</Link></p>
      </div>
    </div>
  );
}