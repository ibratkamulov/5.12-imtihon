import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../store/AuthContext';
import './CarDetailPage.css';

export default function CarDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [car, setCar] = useState(null);
  const [view, setView] = useState('side'); // side | exterior | interior
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/cars/${id}`).then(({ data }) => {
      setCar(data.data);
      if (user) {
        api.get('/profile/saved').then(({ data: savedData }) => {
          setSaved(savedData.data.some(c => c._id === id));
        });
      }
    }).finally(() => setLoading(false));
  }, [id]);

  const toggleSave = async () => {
    if (!user) return alert('Saqlash uchun tizimga kiring');
    await api.post(`/cars/${id}/save`);
    setSaved(!saved);
  };

  const getImage = () => {
    if (!car) return '';
    const map = { side: car.imageSide, exterior: car.imageExterior, interior: car.imageInterior };
    return `http://localhost:5000/${map[view]}`;
  };

  if (loading) return <div className="page"><div className="loading-spinner" /></div>;
  if (!car) return <div className="page"><p>Mashina topilmadi</p></div>;

  return (
    <div className="page">
      <nav className="breadcrumb">
        <Link to="/">Bosh sahifa</Link>
        <span className="sep">›</span>
        <Link to={`/models/${car.category._id}`}>Modellari</Link>
        <span className="sep">›</span>
        <span className="active">{car.category.name} turlari</span>
      </nav>
      <h1 className="page-title">Modellari</h1>

      <div className="detail-layout">
        <div className="detail-sidebar">
          <div className="detail-card">
            <div className="detail-header">
              <h2 className="detail-name">{car.name}</h2>
              <p className="detail-price">
                {car.price.toLocaleString()} {(car.currency || 'uzs') === 'usd' ? '$' : "so'm"} dan
              </p>
            </div>
            <div className="detail-thumb">
              <img src={`http://localhost:5000/${car.imageSide}`} alt={car.name} />
            </div>
            <div className="detail-specs">
              <div className="spec-row"><span>Marka:</span><strong>{car.category.name}</strong></div>
              <div className="spec-row"><span>Tanirovkasi:</span><strong>{car.tanirovka === 'ha' ? 'Ha' : "Yo'q"}</strong></div>
              <div className="spec-row"><span>Motor:</span><strong>{car.motor}</strong></div>
              <div className="spec-row"><span>Year:</span><strong>{car.year}</strong></div>
              <div className="spec-row"><span>Narxi:</span><strong>{car.price.toLocaleString()} {(car.currency || 'uzs') === 'usd' ? '$' : "so'm"}</strong></div>
              <div className="spec-row"><span>Color:</span><strong>{car.color}</strong></div>
              <div className="spec-row"><span>Distance:</span><strong>{car.distance.toLocaleString()} km</strong></div>
              <div className="spec-row"><span>Gearbox:</span><strong>{car.gearbox === 'avtomat' ? 'Avtomat karobka' : 'Mexanik'}</strong></div>
              {car.description && (
                <div className="spec-desc">
                  <span>Description:</span>
                  <p>{car.description}</p>
                </div>
              )}
            </div>
            <div className="detail-total">
              <span>Umumiy xarajat:</span>
              <strong>{car.price.toLocaleString()} {(car.currency || 'uzs') === 'usd' ? '$' : "so'm"} dan</strong>
            </div>
          </div>
        </div>

        <div className="detail-main">
          <div className="main-image-header">
            <h3>{car.name}</h3>
            <button onClick={toggleSave} className={`save-btn ${saved ? 'saved' : ''}`} title={saved ? 'Saqlanganlarden olish' : 'Saqlash'}>
              {saved ? '🏠' : '🔔'}
            </button>
          </div>

          <div className="main-image">
            <img src={getImage()} alt={`${car.name} - ${view}`} />
          </div>
          <p className="image-note">Tasvir tanlangan konfiguratsiyaga mos kelmasligi mumkin.</p>

          <div className="view-tabs">
            <label className={view === 'side' ? 'active' : ''}>
              <input type="radio" name="view" value="side" checked={view === 'side'} onChange={() => setView('side')} />
              Tashqi
            </label>
            <label className={view === 'interior' ? 'active' : ''}>
              <input type="radio" name="view" value="interior" checked={view === 'interior'} onChange={() => setView('interior')} />
              Ichki makon
            </label>
            <label className={view === 'exterior' ? 'active' : ''}>
              <input type="radio" name="view" value="exterior" checked={view === 'exterior'} onChange={() => setView('exterior')} />
              Old ko'rinish
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}