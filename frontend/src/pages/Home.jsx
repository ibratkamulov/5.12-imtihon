import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import './Home.css';

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/categories')
      .then(({ data }) => setCategories(data.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page">
      <div className="page-header">
        <nav className="breadcrumb">
          <span>Bosh sahifa</span>
          <span className="sep">›</span>
          <span className="active">Modellari</span>
        </nav>
        <h1 className="page-title">Modellari</h1>
      </div>

      {loading ? (
        <div className="grid-skeleton">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton-card" />)}
        </div>
      ) : (
        <div className="brand-grid">
          {categories.map((cat) => (
            <div key={cat._id} className="brand-card" onClick={() => navigate(`/models/${cat._id}`)}>
              <div className="brand-img-wrap">
                <img src={`http://localhost:5000/${cat.image}`} alt={cat.name} />
              </div>
              <p className="brand-name">{cat.name}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}