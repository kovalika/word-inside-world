import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function CountryDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [country, setCountry] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [isFavorite, setIsFavorite] = useState(false);

  const [text, setText] = useState('');
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [countryRes, reviewsRes] = await Promise.all([
        api.get(`countries/${id}/`),
        api.get(`countries/${id}/reviews/`),
      ]);
      setCountry(countryRes.data);
      setReviews(reviewsRes.data);

      if (user) {
        const favRes = await api.get('favorites/');
        const found = favRes.data.some((item) => item.country.id === Number(id));
        setIsFavorite(found);
      } else {
        setIsFavorite(false);
      }
    } catch {
      setError('Не удалось загрузить информацию о стране.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id, user]);

  const handleToggleFavorite = async () => {
    try {
      if (isFavorite) {
        await api.delete(`favorites/${id}/`);
        setIsFavorite(false);
      } else {
        await api.post(`favorites/${id}/`);
        setIsFavorite(true);
      }
    } catch (err) {
      alert(err.response?.data?.detail || 'Ошибка при обновлении избранного.');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await api.post(`countries/${id}/reviews/`, {
        text,
        rating: Number(rating),
      });
      setText('');
      setRating(5);
      await loadData();
    } catch (err) {
      const data = err.response?.data;
      setError(data?.detail || 'Не удалось отправить отзыв.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="container-narrow">Загрузка...</div>;
  if (!country) return <div className="container-narrow">Страна не найдена.</div>;

  return (
    <div className="container-narrow">
      <Link to="/">← Назад к списку стран</Link>

      <section className="detail-hero">
        {country.flag_url && (
          <img src={country.flag_url} alt={country.name} className="detail-flag" />
        )}
        <div className="detail-header">
          <h1>{country.name}</h1>
          {user && (
            <button
              type="button"
              className={isFavorite ? 'btn btn-outline' : 'btn'}
              onClick={handleToggleFavorite}
            >
              {isFavorite ? '★ В избранном (убрать)' : '☆ В избранное'}
            </button>
          )}
        </div>
        <p>
          <strong>Средний рейтинг:</strong>{' '}
          <span className="rating-badge">★ {Number(country.average_rating).toFixed(1)}</span>
        </p>
        <p>{country.description}</p>
      </section>

      <hr className="divider" />

      <h2>Отзывы ({reviews.length})</h2>

      {user ? (
        <form onSubmit={handleReviewSubmit} className="form-stack review-form-box">
          <div className="rating-row">
            <label htmlFor="rating-select">Оценка:</label>
            <select
              id="rating-select"
              className="select"
              value={rating}
              onChange={(e) => setRating(e.target.value)}
            >
              {[5, 4, 3, 2, 1].map((num) => (
                <option key={num} value={num}>
                  {num}
                </option>
              ))}
            </select>
          </div>
          <textarea
            className="textarea"
            rows="3"
            placeholder="Поделитесь впечатлениями о стране..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            required
          />
          {error && <p className="error-text">{error}</p>}
          <button type="submit" className="btn btn-start" disabled={submitting}>
            {submitting ? 'Отправляем...' : 'Оставить отзыв'}
          </button>
        </form>
      ) : (
        <p>
          <Link to="/login">Войдите</Link>, чтобы оставить отзыв или добавить страну в избранное.
        </p>
      )}

      {reviews.length === 0 ? (
        <p>Пока нет ни одного отзыва. Будьте первым!</p>
      ) : (
        <div className="stack-list">
          {reviews.map((rev) => (
            <article key={rev.id} className="review-card">
              <div className="review-card-header">
                <strong>{rev.author_username}</strong>
                <span className="rating-badge">★ {rev.rating} / 5</span>
              </div>
              <p className="review-text">{rev.text}</p>
              <small className="muted-text">
                {new Date(rev.created_at).toLocaleString()}
              </small>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}