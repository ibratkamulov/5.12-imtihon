import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import './ModelsPage.css';

export default function ModelsPage() {
  const { categoryId } = useParams();
  const [cars, setCars] = useState([]);
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      api.get(`/cars/category/${categoryId}`),
      api.get(`/categories/${categoryId}`)
    ]).then(([carsRes, catRes]) => {
      setCars(carsRes.data.data);
      setCategory(catRes.data.data);
    }).finally(() => setLoading(false));
  }, [categoryId]);

  return (
    <div className="page">
      <nav className="breadcrumb">
        <Link to="/">Bosh sahifa</Link>
        <span className="sep">›</span>
        <span>Modellari</span>
        {category && <><span className="sep">›</span><span className="active">{category.name} turlari</span></>}
      </nav>
      <h1 className="page-title">Modellar turlari</h1>

      {loading ? (
        <div className="cars-grid">{[...Array(8)].map((_, i) => <div key={i} className="skeleton-card tall" />)}</div>
      ) : cars.length === 0 ? (
        <div className="empty-state">
          <span>🚗</span>
          <p>Bu kategoriyada hali mashinalar yo'q</p>
        </div>
      ) : (
        <div className="cars-grid">
          {cars.map((car) => (
            <div key={car._id} className="car-card" onClick={() => navigate(`/car/${car._id}`)}>
              <div className="car-img-wrap">
                <img src={`http://localhost:5000/${car.imageSide}`} alt={car.name} />
              </div>
              <div className="car-info">
                <p className="car-name">{car.name}</p>
                <p className="car-price">
                  <strong>Narxi:</strong> {car.price.toLocaleString()} {(car.currency || 'uzs') === 'usd' ? '$' : "so'm"}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}