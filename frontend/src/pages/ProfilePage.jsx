import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, loading: authLoading } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    api
      .get('favorites/')
      .then((res) => setFavorites(res.data))
      .finally(() => setLoading(false));
  }, [user]);

  const handleRemove = async (countryId) => {
    await api.delete(`favorites/${countryId}/`);
    setFavorites((prev) => prev.filter((item) => item.country.id !== countryId));
  };

  if (authLoading) return <div className="container-narrow">Проверка сессии...</div>;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="container-narrow">
      <h1>Личный кабинет</h1>
      <p><strong>Пользователь:</strong> {user.username}</p>
      <p><strong>Email:</strong> {user.email}</p>

      <hr className="divider" />

      <h2>Избранные страны ({favorites.length})</h2>
      {loading ? (
        <p>Загрузка избранного...</p>
      ) : favorites.length === 0 ? (
        <p>Вы ещё не добавили ни одной страны в избранное.</p>
      ) : (
        <div className="stack-list">
          {favorites.map(({ id, country }) => (
            <div key={id} className="favorite-item">
              <div>
                <Link to={`/countries/${country.id}`}>
                  <strong>{country.name}</strong>
                </Link>{' '}
                <span className="rating-badge">(★ {Number(country.average_rating).toFixed(1)})</span>
              </div>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => handleRemove(country.id)}
              >
                Убрать
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}