import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import './Admin.css';

export default function AdminPanel() {
  const navigate = useNavigate();
  const [cars, setCars] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCatModal, setShowCatModal] = useState(false);
  const [catForm, setCatForm] = useState({ name: '', image: null });
  const [catError, setCatError] = useState('');
  const [catLoading, setCatLoading] = useState(false);

  const fetchData = () => {
    Promise.all([
      api.get('/cars'),
      api.get('/categories')
    ]).then(([carsRes, catRes]) => {
      setCars(carsRes.data.data);
      setCategories(catRes.data.data);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const deleteCar = async (id) => {
    if (!confirm('O\'chirishni tasdiqlaysizmi?')) return;
    await api.delete(`/cars/${id}`);
    fetchData();
  };

  const deleteCategory = async (id) => {
    if (!confirm('Kategoriyani o\'chirishni tasdiqlaysizmi?')) return;
    await api.delete(`/categories/${id}`);
    fetchData();
  };

  const submitCategory = async (e) => {
    e.preventDefault();
    setCatError(''); setCatLoading(true);
    try {
      const fd = new FormData();
      fd.append('name', catForm.name);
      fd.append('image', catForm.image);
      await api.post('/categories', fd);
      setShowCatModal(false);
      setCatForm({ name: '', image: null });
      fetchData();
    } catch (err) {
      setCatError(err.response?.data?.message || 'Xatolik');
    } finally { setCatLoading(false); }
  };

  return (
    <div className="admin-page">
      <aside className="admin-sidebar">
        <button onClick={() => navigate('/')} className="btn btn-outline admin-back">← Asosiyga qaytish</button>
        <nav className="admin-nav">
          <a href="/admin/panel" className="nav-item active">🏠 Asosiy</a>
          <a href="#" className="nav-item">📋 E'lonlar</a>
          <a href="#" className="nav-item">❓ Savollar</a>
        </nav>
        <div className="admin-theme-toggle">
          <button>☀️</button>
          <button>🌙</button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <h1 className="admin-title">🏠 Asosiy</h1>
          <div className="admin-header-actions">
            <button onClick={() => setShowCatModal(true)} className="btn btn-primary">+ Kategoriya qo'shish</button>
            <button onClick={() => navigate('/admin/panel/cars')} className="btn btn-primary">+ Mashina qo'shish</button>
          </div>
        </header>

        {/* Cars Table */}
        <div className="admin-table-card">
          <div className="table-header">
            <span className="table-title">🚗 Mashinalar</span>
          </div>
          {loading ? <p className="table-loading">Yuklanmoqda...</p> : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>#</th><th>Markasi</th><th>Gearbox</th><th>Tanirovkasi</th>
                  <th>Motor</th><th>Year</th><th>Color</th><th>Distance</th><th></th>
                </tr>
              </thead>
              <tbody>
                {cars.map((car, i) => (
                  <tr key={car._id}>
                    <td>{i + 1}.</td>
                    <td><strong>{car.category?.name}</strong></td>
                    <td>{car.gearbox === 'avtomat' ? 'Avtomat karobka' : 'Mexanik'}</td>
                    <td>{car.tanirovka}</td>
                    <td>{car.motor}</td>
                    <td>{car.year}</td>
                    <td>{car.color}</td>
                    <td>{car.distance.toLocaleString()}km</td>
                    <td>
                      <div className="table-actions">
                        <button onClick={() => navigate(`/admin/panel/cars?edit=${car._id}`)} className="btn-icon">✏️</button>
                        <button onClick={() => deleteCar(car._id)} className="btn-icon danger">🗑️</button>
                        <span className="btn-icon">→</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Categories */}
        <div className="admin-table-card mt-16">
          <div className="table-header">
            <span className="table-title">📂 Kategoriyalar</span>
          </div>
          <div className="categories-list">
            {categories.map(cat => (
              <div key={cat._id} className="cat-item">
                <img src={`http://localhost:5000/${cat.image}`} alt={cat.name} />
                <span>{cat.name}</span>
                <button onClick={() => deleteCategory(cat._id)} className="btn-icon danger">🗑️</button>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Category Modal */}
      {showCatModal && (
        <div className="modal-overlay" onClick={() => setShowCatModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Mashina qo'shish</h3>
              <button onClick={() => setShowCatModal(false)} className="modal-close">✕</button>
            </div>
            {catError && <div className="alert alert-error">{catError}</div>}
            <form onSubmit={submitCategory} className="modal-form">
              <div className="modal-grid-2">
                <div className="form-group">
                  <label>Markasi</label>
                  <input value={catForm.name} onChange={e => setCatForm({...catForm, name: e.target.value})} placeholder="Kiriting" required />
                </div>
                <div className="form-group">
                  <label>Rasm 360 ichki makon</label>
                  <label className="file-upload">
                    📷 Yuklash
                    <input type="file" accept="image/*" onChange={e => setCatForm({...catForm, image: e.target.files[0]})} required />
                  </label>
                  {catForm.image && <p className="file-name">{catForm.image.name}</p>}
                </div>
              </div>
              <div className="modal-footer">
                <button type="submit" className="btn btn-primary" disabled={catLoading}>
                  {catLoading ? '...' : 'Saqlash'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}