import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../api/axios';
import './Admin.css';

const INITIAL = {
  category: '', name: '', tanirovka: 'yoq', motor: '', year: '',
  color: '', distance: '', gearbox: 'avtomat', price: '', currency: 'uzs', description: '',
  imageSide: null, imageExterior: null, imageInterior: null
};

export default function AdminCarsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(INITIAL);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.data));
    if (editId) {
      api.get(`/cars/${editId}`).then(({ data }) => {
        const car = data.data;
        setForm({ ...car, category: car.category._id, currency: car.currency || 'uzs',  imageSide: null, imageExterior: null, imageInterior: null });
      });
    }
  }, [editId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v !== null && v !== '') fd.append(k, v); });
      if (editId) {
        await api.put(`/cars/${editId}`, fd);
        setSuccess('✅ Mashina yangilandi!');
      } else {
        await api.post('/cars', fd);
        setSuccess('✅ Mashina qo\'shildi!');
        setForm(INITIAL);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Xatolik yuz berdi');
    } finally { setLoading(false); }
  };

  return (
    <div className="admin-page">
      <aside className="admin-sidebar">
        <button onClick={() => navigate('/admin/panel')} className="btn btn-outline admin-back">← Orqaga</button>
        <nav className="admin-nav">
          <a href="/admin/panel" className="nav-item">🏠 Asosiy</a>
          <a href="#" className="nav-item">📋 E'lonlar</a>
          <a href="#" className="nav-item">❓ Savollar</a>
        </nav>
      </aside>

      <main className="admin-main">
        <div className="modal wide">
          <div className="modal-header">
            <h3>Mashina qo'shish</h3>
            <button onClick={() => navigate('/admin/panel')} className="modal-close">✕</button>
          </div>
          {error && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-info">{success}</div>}
          <form onSubmit={handleSubmit} className="modal-form">
            <div className="modal-grid-2">
              <div className="form-group">
                <label>Markasi</label>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} required>
                  <option value="">Tanlang</option>
                  {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Tanirovkasi</label>
                <select value={form.tanirovka} onChange={e => setForm({ ...form, tanirovka: e.target.value })}>
                  <option value="yoq">Yo'q</option>
                  <option value="ha">Ha</option>
                </select>
              </div>
              <div className="form-group">
                <label>Motor</label>
                <input type="number" step="0.1" value={form.motor} onChange={e => setForm({ ...form, motor: e.target.value })} placeholder="Kiriting" required />
              </div>
              <div className="form-group">
                <label>Year</label>
                <input type="number" value={form.year} onChange={e => setForm({ ...form, year: e.target.value })} placeholder="Kiriting" required />
              </div>
              <div className="form-group">
                <label>Color</label>
                <input value={form.color} onChange={e => setForm({ ...form, color: e.target.value })} placeholder="Kiriting" required />
              </div>
              <div className="form-group">
                <label>Distance</label>
                <input type="number" value={form.distance} onChange={e => setForm({ ...form, distance: e.target.value })} placeholder="Kiriting" required />
              </div>
              <div className="form-group">
                <label>Gearbox</label>
                <select value={form.gearbox} onChange={e => setForm({ ...form, gearbox: e.target.value })}>
                  <option value="avtomat">Avtomat</option>
                  <option value="mexanik">Mexanik</option>
                </select>
              </div>
              <div className="form-group">
                <label>Narxi</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="number"
                    value={form.price}
                    onChange={e => setForm({ ...form, price: e.target.value })}
                    placeholder="Kiriting"
                    required
                  />
                  <select
                    value={form.currency}
                    onChange={e => setForm({ ...form, currency: e.target.value })}
                    style={{ width: '100px' }}
                  >
                    <option value="uzs">So'm</option>
                    <option value="usd">Dollar</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Rasm 360 ichki makon</label>
                <label className="file-upload">
                  📷 Yuklash
                  <input type="file" accept="image/*" onChange={e => setForm({ ...form, imageInterior: e.target.files[0] })} />
                </label>
                {form.imageInterior && <p className="file-name">{form.imageInterior.name}</p>}
              </div>
              <div className="form-group">
                <label>Rasm 360 tashqi tomon</label>
                <label className="file-upload">
                  📷 Yuklash
                  <input type="file" accept="image/*" onChange={e => setForm({ ...form, imageExterior: e.target.files[0] })} />
                </label>
                {form.imageExterior && <p className="file-name">{form.imageExterior.name}</p>}
              </div>
              <div className="form-group">
                <label>Mashina nomi</label>
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Kiriting" required />
              </div>
              <div className="form-group">
                <label>Modelli turi uchun rasm (yondan)</label>
                <label className="file-upload">
                  📷 Yuklash
                  <input type="file" accept="image/*" onChange={e => setForm({ ...form, imageSide: e.target.files[0] })} />
                </label>
                {form.imageSide && <p className="file-name">{form.imageSide.name}</p>}
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Mazmunni kiriting" rows="3" />
            </div>
            <div className="modal-footer">
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Yuklanmoqda...' : 'Saqlash'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}