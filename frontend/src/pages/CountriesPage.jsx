import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function CountriesPage() {
  const [countries, setCountries] = useState([]);
  const [search, setSearch] = useState('');
  const [ordering, setOrdering] = useState('-average_rating');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCountries = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get('countries/', {
          params: {
            search: search.trim() || undefined,
            ordering,
          },
        });
        setCountries(data);
      } catch {
        setError('Не удалось загрузить список стран.');
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchCountries, 250);
    return () => clearTimeout(timer);
  }, [search, ordering]);

  return (
    <div className="container">
      <h1>Каталог стран</h1>

      <div className="toolbar">
        <input
          className="input"
          type="text"
          placeholder="Поиск по названию..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="select"
          value={ordering}
          onChange={(e) => setOrdering(e.target.value)}
        >
          <option value="-average_rating">Сначала высокий рейтинг</option>
          <option value="average_rating">Сначала низкий рейтинг</option>
          <option value="name">По названию (А–Я)</option>
          <option value="-name">По названию (Я–А)</option>
        </select>
      </div>

      {loading && <p>Загрузка стран...</p>}
      {error && <p className="error-text">{error}</p>}

      {!loading && !error && countries.length === 0 && (
        <p>Страны по вашему запросу не найдены.</p>
      )}

      <div className="countries-grid">
        {countries.map((country) => (
          <article key={country.id} className="country-card">
            <div>
              {country.flag_url && (
                <img
                  src={country.flag_url}
                  alt={country.name}
                  className="country-card-flag"
                />
              )}
              <h3 className="country-card-title">{country.name}</h3>
              <p className="muted-text">
                {country.description?.slice(0, 110)}
                {country.description?.length > 110 ? '...' : ''}
              </p>
            </div>

            <div className="country-card-footer">
              <span className="rating-badge">★ {Number(country.average_rating).toFixed(1)}</span>
              <Link to={`/countries/${country.id}`}>Подробнее</Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}